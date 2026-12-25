import { isNoteEvent, isSetTempoEvent, type Song } from "@signal-app/core"
import { getImportedFileName } from "./songFileName"
import type { ExportTrack, GcodeExportInput } from "./songToGcode"
import type { Voice } from "./voice"

const basenameOf = (path: string): string => {
  const parts = path.split(/[\\/]/).filter((part) => part.length > 0)
  return parts.length > 0 ? parts[parts.length - 1] : ""
}

/** Song title used on the first gcode line, e.g. "Constant Moderato Piano Arrange.mid" */
export const gcodeTitle = (song: Song): string => {
  const source =
    getImportedFileName(song) ??
    (song.filepath.length > 0
      ? song.filepath
      : song.name.length > 0
        ? song.name
        : "no name")
  const base = basenameOf(source)
  return (base.length > 0 ? base : "no name").replace(/\.[^/.]+$/, "") + ".mid"
}

/** Download name, e.g. "Constant Moderato Piano Arrange.gcode" */
export const gcodeFileName = (song: Song): string =>
  gcodeTitle(song).replace(/\.midi?$/i, "") + ".gcode"

/** Adapts the live song into the plain data the converter works on. */
export const toExportInput = (
  song: Song,
  assignment: ReadonlyMap<number, ReadonlySet<Voice>>,
): GcodeExportInput => {
  const conductorTrack = song.conductorTrack
  const tempoEvents =
    conductorTrack === undefined
      ? []
      : conductorTrack.events.filter(isSetTempoEvent).map((event) => ({
          tick: event.tick,
          microsecondsPerBeat: event.microsecondsPerBeat,
        }))

  const tracks: ExportTrack[] = song.tracks
    .filter((track) => !track.isConductorTrack)
    .map((track) => ({
      id: track.id,
      notes: track.events.filter(isNoteEvent).map((event) => ({
        tick: event.tick,
        duration: event.duration,
        noteNumber: event.noteNumber,
      })),
    }))

  return {
    fileName: gcodeTitle(song),
    timebase: song.timebase,
    tempoEvents,
    tracks,
    assignment,
  }
}
