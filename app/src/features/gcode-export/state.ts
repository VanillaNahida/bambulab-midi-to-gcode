import type { Song, TrackId } from "@signal-app/core"
import { atom } from "jotai"
import type { Voice } from "./lib/voice"

export type TrackVoicesState = {
  /** Song the assignment belongs to. A new song starts with an empty map. */
  song: Song | null
  voices: Map<TrackId, Set<Voice>>
}

export const trackVoicesAtom = atom<TrackVoicesState>({
  song: null,
  voices: new Map(),
})
