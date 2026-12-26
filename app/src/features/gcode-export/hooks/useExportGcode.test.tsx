import { renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

const show = vi.fn()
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

vi.mock("dialog-hooks", () => ({
  useToast: () => toast,
  useDialog: () => ({ show }),
}))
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
  it("refuses to export when nothing is assigned", async () => {
    state.assignment = new Map()
    toast.error.mockClear()
    downloadBlob.mockClear()

    const { result } = renderHook(() => useExportGcode())
    await result.current.exportGcode()
    expect(show).not.toHaveBeenCalled()

    expect(toast.error).toHaveBeenCalledTimes(1)
    expect(downloadBlob).not.toHaveBeenCalled()
  })

  it("uses the browser language for export errors", async () => {
    state.assignment = new Map()
    const language = vi
      .spyOn(navigator, "language", "get")
      .mockReturnValue("zh-CN")
    try {
      const { result } = renderHook(() => useExportGcode())
      await result.current.exportGcode()
      expect(toast.error).toHaveBeenLastCalledWith(
        expect.stringContaining("分配声部"),
      )
    } finally {
      language.mockRestore()
    }
  })

  it("downloads a gcode file when a track is assigned", async () => {
    state.assignment = new Map([[1, new Set<Voice>(["melody"])]])
    toast.error.mockClear()
    toast.success.mockClear()
    downloadBlob.mockClear()

    const { result } = renderHook(() => useExportGcode())
    localStorage.removeItem("midi-to-gcode:printer-notice:v1")
    show.mockResolvedValueOnce(null).mockResolvedValueOnce("continue")
    await result.current.exportGcode()
    expect(downloadBlob).not.toHaveBeenCalled()
    await result.current.exportGcode()

    expect(toast.error).not.toHaveBeenCalled()
    expect(downloadBlob).toHaveBeenCalledTimes(1)
    const [blob, name] = downloadBlob.mock.calls[0]
    expect(name).toBe("demo.gcode")
    expect((blob as Blob).type).toBe("text/plain")
    const next = renderHook(() => useExportGcode())
    await next.result.current.exportGcode()
    expect(downloadBlob).toHaveBeenCalledTimes(2)
    expect(show).toHaveBeenCalledTimes(2)
    localStorage.removeItem("midi-to-gcode:printer-notice:v1")
  })
})
