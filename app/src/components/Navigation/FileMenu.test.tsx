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

vi.mock("../../localize/envString", () => ({
  envString: { cmdOrCtrl: "Ctrl", altOrOption: "Alt" },
}))

import {
  type Language,
  LocalizationContext,
} from "../../localize/useLocalization"
import { FileMenu } from "./FileMenu"

import { LegacyFileMenu } from "./LegacyFileMenu"

describe.each([FileMenu, LegacyFileMenu])("%s", (SongMenu) => {
  it("updates both download labels without remounting", () => {
    const menu = (language: Language) => (
      <LocalizationContext.Provider value={{ language }}>
        <SongMenu onExport3mf={vi.fn()} />
      </LocalizationContext.Provider>
    )
    const { rerender } = render(menu("zh-Hans"))
    screen.getByText("另存为 G-code")
    screen.getByText("另存为 3MF")
    rerender(menu("zh-Hant"))
    screen.getByText("另存為 G-code")
    screen.getByText("另存為 3MF")
    rerender(menu("en"))
    screen.getByText("Save As G-code")
  })
  it("offers 3MF directly below G-code and routes each action separately", () => {
    const open3mf = vi.fn()
    exportGcode.mockClear()
    render(<SongMenu onExport3mf={open3mf} />)
    const gcode = screen.getByText("Save As G-code")
    const threeMf = screen.getByText("Save As 3MF")
    expect(gcode.nextElementSibling).toBe(threeMf)
    fireEvent.click(threeMf)
    expect(open3mf).toHaveBeenCalledTimes(1)
    expect(exportGcode).not.toHaveBeenCalled()
    fireEvent.click(gcode)
    expect(exportGcode).toHaveBeenCalledTimes(1)
  })
})
