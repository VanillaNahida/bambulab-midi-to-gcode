import type { TrackId } from "@signal-app/core"
import { useAtom } from "jotai"
import { useCallback } from "react"
import { useSong } from "../../../hooks/useSong"
import type { Voice } from "../lib/voice"
import { trackVoicesAtom } from "../state"

const EMPTY_VOICES: ReadonlySet<Voice> = new Set<Voice>()
const EMPTY_ASSIGNMENT: ReadonlyMap<TrackId, ReadonlySet<Voice>> = new Map()

export const useTrackVoices = () => {
  const { getSong } = useSong()
  const song = getSong()
  const [state, setState] = useAtom(trackVoicesAtom)

  // The assignment belongs to one song: switching songs starts from scratch.
  const assignment =
    state.song === song
      ? (state.voices as ReadonlyMap<TrackId, ReadonlySet<Voice>>)
      : EMPTY_ASSIGNMENT

  const voicesOf = useCallback(
    (trackId: TrackId): ReadonlySet<Voice> =>
      assignment.get(trackId) ?? EMPTY_VOICES,
    [assignment],
  )

  const setVoices = useCallback(
    (trackId: TrackId, voices: Set<Voice>) => {
      setState((prev) => {
        const next = new Map(
          prev.song === song ? prev.voices : new Map<TrackId, Set<Voice>>(),
        )
        if (voices.size === 0) {
          next.delete(trackId)
        } else {
          next.set(trackId, voices)
        }
        return { song, voices: next }
      })
    },
    [song, setState],
  )

  const toggleVoice = useCallback(
    (trackId: TrackId, voice: Voice) => {
      const next = new Set(assignment.get(trackId) ?? [])
      if (next.has(voice)) {
        next.delete(voice)
      } else {
        next.add(voice)
      }
      setVoices(trackId, next)
    },
    [assignment, setVoices],
  )

  const clearVoices = useCallback(
    (trackId: TrackId) => {
      setVoices(trackId, new Set<Voice>())
    },
    [setVoices],
  )

  return {
    assignment,
    assignmentCount: assignment.size,
    voicesOf,
    toggleVoice,
    clearVoices,
  }
}
