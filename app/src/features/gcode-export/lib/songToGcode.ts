import {
  clampNote,
  encodeHeader,
  encodeSlice,
  GCODE_FOOTER,
  type GcodeVoice,
  MAX_CHUNK_SECONDS,
} from "./m1006"
import { createTempoMap, type TempoPoint } from "./tempoMap"
import { MOTORS, type Motor, toMotor, type Voice } from "./voice"

export type ExportNote = {
  tick: number
  duration: number
  noteNumber: number
}

export type ExportTrack = {
  id: number
  notes: readonly ExportNote[]
}

export type GcodeExportInput = {
  /** Written to the first line of the file, e.g. "song.mid" */
  fileName: string
  timebase: number
  tempoEvents: readonly TempoPoint[]
  tracks: readonly ExportTrack[]
  /** track id -> the voices that should play it */
  assignment: ReadonlyMap<number, ReadonlySet<Voice>>
}

export type NoteSelection = "last-onset" | "highest" | "lowest"

export type GcodeResult = {
  text: string
  /** number of M1006 slice lines */
  sliceCount: number
  /** number of slices where at least one motor is sounding */
  soundingSliceCount: number
  musicLong: number
}

type Chunk = {
  note: number
  start: number
  end: number
  seq: number
}

const pickNote = (
  candidates: readonly Chunk[],
  selection: NoteSelection,
): Chunk => {
  let best = candidates[0]
  for (const candidate of candidates) {
    if (selection === "highest") {
      if (
        candidate.note > best.note ||
        (candidate.note === best.note && candidate.seq > best.seq)
      ) {
        best = candidate
      }
    } else if (selection === "lowest") {
      if (
        candidate.note < best.note ||
        (candidate.note === best.note && candidate.seq > best.seq)
      ) {
        best = candidate
      }
    } else if (candidate.seq > best.seq) {
      best = candidate
    }
  }
  return best
}

const buildChunks = (
  input: GcodeExportInput,
  tempoMap: ReturnType<typeof createTempoMap>,
): { chunks: Record<Motor, Chunk[]>; musicLong: number } => {
  const chunks: Record<Motor, Chunk[]> = { X: [], Y: [], Z: [] }
  // The official music_long is the start of the last note, not the end of the
  // last slice, so it is measured before the 2 second chunking.
  let musicLong = 0
  let seq = 0

  for (const track of input.tracks) {
    const voices = input.assignment.get(track.id)
    if (voices === undefined || voices.size === 0) {
      continue
    }

    for (const note of track.notes) {
      if (note.duration <= 0) {
        continue
      }
      musicLong = Math.max(musicLong, tempoMap.toSeconds(note.tick))
      const end = note.tick + note.duration
      const gcodeNote = clampNote(note.noteNumber)
      const pieces: Chunk[] = []
      let start = note.tick

      while (
        tempoMap.toSeconds(end) - tempoMap.toSeconds(start) >
        MAX_CHUNK_SECONDS - 1e-9
      ) {
        const boundary = Math.round(
          tempoMap.tickAtSeconds(tempoMap.toSeconds(start) + MAX_CHUNK_SECONDS),
        )
        if (boundary <= start || boundary >= end) {
          break
        }
        pieces.push({ note: gcodeNote, start, end: boundary, seq: seq++ })
        start = boundary
      }
      pieces.push({ note: gcodeNote, start, end, seq: seq++ })

      for (const voice of voices) {
        for (const piece of pieces) {
          chunks[toMotor(voice)].push(piece)
        }
      }
    }
  }

  return { chunks, musicLong }
}

/**
 * Converts a song into an A1 mini (M1006) music gcode file.
 *
 * Every motor plays one monophonic voice, so several tracks assigned to the
 * same voice are merged and reduced here. The timeline is sliced at every note
 * boundary of every used motor, exactly like the official converter.
 */
export function songToGcode(
  input: GcodeExportInput,
  selection: NoteSelection = "last-onset",
): GcodeResult {
  const tempoMap = createTempoMap(input.tempoEvents, input.timebase)
  const { chunks, musicLong } = buildChunks(input, tempoMap)

  const assignedMotors = MOTORS.filter((motor) =>
    [...input.assignment.values()].some((voices) =>
      [...voices].some((voice) => toMotor(voice) === motor),
    ),
  )

  const notesByStart: Record<Motor, Map<number, Chunk[]>> = {
    X: new Map(),
    Y: new Map(),
    Z: new Map(),
  }
  const marks = new Set<number>()

  for (const motor of assignedMotors) {
    for (const chunk of chunks[motor]) {
      const bucket = notesByStart[motor].get(chunk.start)
      if (bucket === undefined) {
        notesByStart[motor].set(chunk.start, [chunk])
      } else {
        bucket.push(chunk)
      }
      marks.add(chunk.start)
      marks.add(chunk.end)
    }
  }

  const sortedMarks = [...marks].sort((a, b) => a - b)
  const current: Record<Motor, Chunk | null> = { X: null, Y: null, Z: null }

  const lines = encodeHeader(input.fileName, musicLong)
  let sliceCount = 0
  let soundingSliceCount = 0
  let lastSecond = 0

  for (let i = 0; i < sortedMarks.length - 1; i++) {
    const start = sortedMarks[i]
    const end = sortedMarks[i + 1]
    if (end <= start) {
      continue
    }

    // A new second is announced before the slice that starts in it, so the
    // final boundary of the song never gets a comment of its own.
    const seconds = tempoMap.toSeconds(start)
    const second = Math.floor(Math.round(seconds * 1000) / 1000)
    if (second > lastSecond) {
      lastSecond = second
      const progress =
        musicLong > 0
          ? Math.min(100, Math.max(0, Math.floor((second / musicLong) * 100)))
          : 0
      const remaining = Math.floor((musicLong - seconds) / 60)
      lines.push(
        ";Tick " + Math.round(seconds * 100) + ", Time " + second + " sec",
      )
      lines.push("M73 P" + progress + " R" + remaining)
    }

    const voices: GcodeVoice[] = []
    let sounding = false

    for (const motor of assignedMotors) {
      const candidates = notesByStart[motor].get(start)
      if (candidates !== undefined && candidates.length > 0) {
        current[motor] = pickNote(candidates, selection)
      } else if (current[motor] !== null && current[motor].end <= start) {
        current[motor] = null
      }

      const active = current[motor]
      const note = active === null ? 0 : active.note
      const noteEnd = active === null ? end : Math.min(active.end, end)
      const durationCs = Math.max(
        1,
        Math.round(
          (tempoMap.toSeconds(noteEnd) - tempoMap.toSeconds(start)) * 100,
        ),
      )
      voices.push({ motor, note, durationCs })
      if (note > 0) {
        sounding = true
      }
    }

    lines.push(encodeSlice(voices))
    sliceCount++
    if (sounding) {
      soundingSliceCount++
    }
  }

  lines.push(...GCODE_FOOTER)

  return {
    text: lines.join("\n") + "\n",
    sliceCount,
    soundingSliceCount,
    musicLong,
  }
}
