import { renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

const { toast, downloadBlob, state, song } = vi.hoisted(() => {
  const song = {
    name: "demo",
    filepath: "",
    timebase: 120,
    conductorTrack: {
      events: [
        {
          id: 0,
          tick: 0,
          type: "meta",
          subtype: "setTempo",
          microsecondsPerBeat: 500000,
        },
      ],
    },
    tracks: [
      {
        id: 1,
        isConductorTrack: false,
        events: [
          {
            id: 0,
            tick: 0,
            type: "channel",
            subtype: "note",
            duration: 120,
            noteNumber: 60,
            velocity: 90,
          },
        ],
      },
    ],
  }
  return {
    toast: { error: vi.fn(), success: vi.fn() },
    downloadBlob: vi.fn(),
    state: { assignment: new Map<number, ReadonlySet<string>>() },
    song,
  }
})

vi.mock("dialog-hooks", () => ({ useToast: () => toast }))
vi.mock("../../../helpers/Downloader", () => ({ downloadBlob }))
vi.mock("../../../hooks/useSong", () => ({
  useSong: () => ({ getSong: () => song }),
}))
vi.mock("./useTrackVoices", () => ({
  useTrackVoices: () => ({
    assignment: state.assignment,
    assignmentCount: state.assignment.size,
  }),
}))

import type { Voice } from "../lib/voice"
import { useExportGcode } from "./useExportGcode"

describe("useExportGcode", () => {
  it("refuses to export when nothing is assigned", () => {
    state.assignment = new Map()
    toast.error.mockClear()
    downloadBlob.mockClear()

    const { result } = renderHook(() => useExportGcode())
    result.current.exportGcode()

    expect(toast.error).toHaveBeenCalledTimes(1)
    expect(downloadBlob).not.toHaveBeenCalled()
  })

  it("downloads a gcode file when a track is assigned", () => {
    state.assignment = new Map([[1, new Set<Voice>(["melody"])]])
    toast.error.mockClear()
    toast.success.mockClear()
    downloadBlob.mockClear()

    const { result } = renderHook(() => useExportGcode())
    result.current.exportGcode()

    expect(toast.error).not.toHaveBeenCalled()
    expect(downloadBlob).toHaveBeenCalledTimes(1)
    const [blob, name] = downloadBlob.mock.calls[0]
    expect(name).toBe("demo.gcode")
    expect((blob as Blob).type).toBe("text/plain")
  })
})
