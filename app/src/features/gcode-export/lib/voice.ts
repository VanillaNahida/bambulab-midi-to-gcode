export const VOICES = ["melody", "chord", "bass"] as const

export type Voice = (typeof VOICES)[number]

export type Motor = "X" | "Y" | "Z"

export const MOTORS: readonly Motor[] = ["X", "Y", "Z"]

// The A1 mini can only "sing" with its stepper motors: one monophonic voice per axis.
export const VOICE_TO_MOTOR: Record<Voice, Motor> = {
  melody: "X",
  chord: "Y",
  bass: "Z",
}

export const MOTOR_TO_VOICE: Record<Motor, Voice> = {
  X: "melody",
  Y: "chord",
  Z: "bass",
}

export const VOICE_LABEL: Record<Voice, string> = {
  melody: "Melody (X)",
  chord: "Chord (Y)",
  bass: "Bass (Z)",
}

export const toMotor = (voice: Voice): Motor => VOICE_TO_MOTOR[voice]

export const emptyVoices = (): Set<Voice> => new Set<Voice>()
