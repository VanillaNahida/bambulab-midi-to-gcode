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

describe("FileMenu", () => {
  it("exposes the gcode export", () => {
    render(<FileMenu />)
    const item = screen.getByText("Save as G-code")
    fireEvent.click(item)
    expect(exportGcode).toHaveBeenCalledTimes(1)
  })
})
