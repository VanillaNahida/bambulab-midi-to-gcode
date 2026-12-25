import { useToast } from "dialog-hooks"
import { useCallback } from "react"
import { downloadBlob } from "../../../helpers/Downloader"
import { useSong } from "../../../hooks/useSong"
import { gcodeFileName, toExportInput } from "../lib/songAdapter"
import { songToGcode } from "../lib/songToGcode"
import type { Voice } from "../lib/voice"
import { useTrackVoices } from "./useTrackVoices"

export type GcodeFile = {
  seconds: number
  text: string
  fileName: string
}

export const useExportGcode = () => {
  const toast = useToast()
  const { getSong } = useSong()
  const { assignment, assignmentCount } = useTrackVoices()

  /**
   * Validates the assignment and converts the song.
   * Returns null (after reporting the problem) when there is nothing to write.
   */
  const buildGcode = useCallback((): GcodeFile | null => {
    const song = getSong()

    // The official converter silently writes an empty file when no track is
    // assigned to a voice, so the printer plays nothing. Never do that.
    if (assignmentCount === 0) {
      toast.error(
        "Assign at least one track to a voice (Melody / Chord / Bass) before exporting G-code.",
      )
      return null
    }

    const input = toExportInput(
      song,
      assignment as ReadonlyMap<number, ReadonlySet<Voice>>,
    )
    const result = songToGcode(input)

    if (result.sliceCount === 0 || result.soundingSliceCount === 0) {
      toast.error("The assigned tracks contain no notes.")
      return null
    }

    return {
      seconds: result.musicLong,
      text: result.text,
      fileName: gcodeFileName(song),
    }
  }, [assignment, assignmentCount, getSong, toast])

  /** Web export: downloads the file. */
  const exportGcode = useCallback(() => {
    const file = buildGcode()
    if (file === null) {
      return
    }
    downloadBlob(new Blob([file.text], { type: "text/plain" }), file.fileName)
    toast.success("G-code exported")
  }, [buildGcode, toast])

  return { buildGcode, exportGcode }
}
