import { MOTORS, type Motor } from "./voice"
import { VOLUME_CURVES } from "./volumeCurves"

/** gcode note = MIDI note - 23. 0 is silence, 1..72 is MIDI 24..95 (C1..B6). */
export const NOTE_OFFSET = 23
export const NOTE_MIN = 1
export const NOTE_MAX = 72

/** A note longer than 2.00 s is re-struck in 2.00 s chunks by the converter. */
export const MAX_CHUNK_CS = 200
export const MAX_CHUNK_SECONDS = MAX_CHUNK_CS / 100

/** Printed by the master volume line, M1006 L.. M.. N.. */
export const DEFAULT_MASTER: Record<Motor, number> = { X: 70, Y: 70, Z: 99 }

/**
 * Base value for the per-note volume, unrelated to the printed master line.
 * Kept exactly as observed in files produced by the official converter, where
 * every motor's volume is computed from 70 even though the header prints 99
 * for the Z motor.
 */
export const VOLUME_BASE = 70

export type GcodeVoice = {
  motor: Motor
  /** 0 = silence, otherwise 1..72 */
  note: number
  /** duration in 10 ms units */
  durationCs: number
}

const MOTOR_LETTERS = {
  X: { note: "A", duration: "B", volume: "L" },
  Y: { note: "C", duration: "D", volume: "M" },
  Z: { note: "E", duration: "F", volume: "N" },
} as const

export const clampNote = (pitch: number): number =>
  Math.min(NOTE_MAX, Math.max(0, pitch - NOTE_OFFSET))

export function volumeFor(motor: Motor, note: number): number {
  const curve = VOLUME_CURVES[motor]
  const index = Math.min(NOTE_MAX, Math.max(NOTE_MIN, note)) - 1
  // Keep the float arithmetic as-is: 70 / 100 * 90 is 62.999... and floors to 62,
  // which is exactly what the official files contain.
  return Math.floor((VOLUME_BASE / 100) * curve[index])
}

/** One M1006 line, one time slice, up to three motors. */
export function encodeSlice(voices: readonly GcodeVoice[]): string {
  let line = "M1006"
  for (const motor of MOTORS) {
    const voice = voices.find((v) => v.motor === motor)
    if (voice === undefined) {
      continue
    }
    const letters = MOTOR_LETTERS[motor]
    line +=
      " " +
      letters.note +
      voice.note +
      " " +
      letters.duration +
      voice.durationCs
    if (voice.note > 0) {
      const volume = volumeFor(motor, voice.note)
      if (volume > 0) {
        line += " " + letters.volume + volume
      }
    }
  }
  return line + " "
}

export function encodeHeader(fileName: string, musicLong: number): string[] {
  return [
    ";" + fileName,
    ";music_long: " + musicLong,
    "M17",
    "M400 S1",
    "M1006 S1",
    "M1006 L" +
      DEFAULT_MASTER.X +
      " M" +
      DEFAULT_MASTER.Y +
      " N" +
      DEFAULT_MASTER.Z,
  ]
}

export const GCODE_FOOTER = ["M1006 W", "M18"]
