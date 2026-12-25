import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

const exportGcode = vi.fn()

vi.mock("../../hooks/useSongFile", () => ({
  useSongFile: () => ({
    createNewSong: vi.fn(),
    openSong: vi.fn(),
    saveSong: vi.fn(),
    saveAsSong: vi.fn(),
    downloadSong: vi.fn(),
  }),
}))
vi.mock("../../hooks/useSong", () => ({
  useSong: () => ({ fileHandle: null }),
}))
vi.mock("../../features/gcode-export/hooks/useExportGcode", () => ({
  useExportGcode: () => ({ exportGcode }),
}))
vi.mock("../../localize/useLocalization", () => ({
  Localized: () => null,
}))
vi.mock("../../localize/envString", () => ({
  envString: { cmdOrCtrl: "Ctrl", altOrOption: "Alt" },
}))

import { FileMenu } from "./FileMenu"

import { LegacyFileMenu } from "./LegacyFileMenu"

describe.each([FileMenu, LegacyFileMenu])("%s", (SongMenu) => {
  it("offers 3MF directly below G-code and routes each action separately", () => {
    const open3mf = vi.fn()
    exportGcode.mockClear()
    render(<SongMenu onExport3mf={open3mf} />)
    const gcode = screen.getByText("Save as G-code")
    const threeMf = screen.getByText("Save as 3MF")
    expect(gcode.nextElementSibling).toBe(threeMf)
    fireEvent.click(threeMf)
    expect(open3mf).toHaveBeenCalledTimes(1)
    expect(exportGcode).not.toHaveBeenCalled()
    fireEvent.click(gcode)
    expect(exportGcode).toHaveBeenCalledTimes(1)
  })
})
