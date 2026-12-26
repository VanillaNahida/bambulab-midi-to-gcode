import { MIDIControlEventNames } from "midifile-ts"
import type { LocalizationKey } from "./useLocalization"

type Labels = Record<LocalizationKey, string>
const controllers: Partial<Record<number, LocalizationKey>> = {
  0: "ccBank",
  1: "modulation",
  2: "ccBreath",
  4: "ccFoot",
  5: "ccSlideTime",
  6: "ccEntry",
  7: "volume",
  9: "ccBalance",
  10: "panpot",
  11: "expression",
  12: "ccEffect",
  13: "ccEffect",
  16: "ccSlider",
  17: "ccSlider",
  18: "ccSlider",
  19: "ccSlider",
  20: "ccKnob",
  21: "ccKnob",
  32: "ccBank",
  33: "modulation",
  34: "ccBreath",
  36: "ccFoot",
  37: "ccSlideTime",
  38: "ccEntry",
  39: "volume",
  40: "ccBalance",
  42: "panpot",
  43: "expression",
  44: "ccEffect",
  45: "ccEffect",
  64: "hold-pedal",
  65: "ccSlide",
  66: "ccSostenuto",
  67: "ccSoft",
  68: "ccLegato",
  69: "hold-pedal",
  70: "ccVariation",
  71: "ccResonance",
  72: "ccRelease",
  73: "ccAttack",
  74: "ccCutoff",
  75: "ccSound",
  76: "ccSound",
  77: "ccSound",
  78: "ccSound",
  79: "ccSound",
  80: "ccDecay",
  81: "ccHighPass",
  82: "ccButton",
  83: "ccButton",
  91: "ccReverb",
  92: "ccTremolo",
  93: "ccChorus",
  94: "ccDetune",
  95: "ccPhaser",
  96: "ccEntry",
  97: "ccEntry",
  120: "ccSilence",
  121: "ccReset",
  122: "ccLocal",
  123: "ccOff",
  124: "ccOmni",
  125: "ccOmni",
  126: "ccMono",
  127: "ccPoly",
}
const suffix: Partial<Record<number, string>> = {
  12: "1",
  13: "2",
  16: "1",
  17: "2",
  18: "3",
  19: "4",
  20: "3",
  21: "4",
  44: "1",
  45: "2",
  69: "2",
  75: "6",
  76: "7",
  77: "8",
  78: "9",
  79: "10",
  82: "3",
  83: "4",
  96: "+",
  97: "−",
  124: "−",
  125: "+",
}

export function controllerLabel(cc: number, t: Labels) {
  const key = controllers[cc]
  if (!key) {
    return cc >= 98 && cc <= 101 ? MIDIControlEventNames[cc] : `CC${cc}`
  }
  const label = suffix[cc] ? `${t[key]} ${suffix[cc]}` : t[key]
  return cc >= 32 && cc < 64 ? `${label} (LSB)` : label
}

const eventKeys = new Map<string, LocalizationKey>([
  ["Note", "noteEvent"],
  ["endOfTrack", "endOfTrack"],
  ["marker", "eventMarker"],
  ["text", "eventText"],
  ["cuePoint", "eventCue"],
  ["lyrics", "eventLyrics"],
  ["copyrightNotice", "eventCopyright"],
  ["instrumentName", "instruments"],
  ["sequenceNumber", "eventSequence"],
  ["channelAftertouch", "eventPressure"],
  ["noteAftertouch", "eventPressure"],
  ["Unknown", "eventUnknown"],
  ["Program Change", "programChange"],
  ["Pitch Bend", "pitch-bend"],
  ["Track Name", "track-name"],
  ["MIDI Channel Prefix", "channelPrefix"],
  ["Tempo", "tempo"],
  ["timeSignature", "time-signature"],
  ["keySignature", "key"],
])

export function eventLabel(name: string, t: Labels, cc?: number) {
  if (cc !== undefined) {
    return controllerLabel(cc, t)
  }
  const key = eventKeys.get(name)
  return key ? t[key] : name
}
