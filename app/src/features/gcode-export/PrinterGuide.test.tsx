import { ActionDialog } from "@signal-app/ui"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { DialogProvider } from "dialog-hooks"
import { expect, it, vi } from "vitest"
import { LocalizationContext } from "../../localize/useLocalization"
import { usePrinterNotice } from "./hooks/usePrinterNotice"
import { PrinterGuide } from "./PrinterGuide"

it("explains playback and preview images in Chinese and closes", () => {
  const close = vi.fn()
  render(
    <LocalizationContext.Provider value={{ language: "zh-Hans" }}>
      <PrinterGuide close={close} />
    </LocalizationContext.Provider>,
  )
  screen.getByRole("dialog", { name: "工作原理" })
  screen.getByText(/M1006/)
  screen.getByText(/缩略图/)
  fireEvent.click(screen.getByRole("button", { name: "关闭" }))
  expect(close).toHaveBeenCalledOnce()
})

it("shares the acknowledged notice across independent export buttons", async () => {
  const exported = vi.fn()
  function ExportButton({ format }: { format: string }) {
    const confirm = usePrinterNotice()
    return (
      <button
        type="button"
        onClick={async () => {
          if (await confirm()) {
            exported(format)
          }
        }}
      >
        {format}
      </button>
    )
  }
  const key = "midi-to-gcode:printer-notice:v1"
  localStorage.removeItem(key)
  render(
    <LocalizationContext.Provider value={{ language: "zh-Hans" }}>
      <DialogProvider component={ActionDialog}>
        <ExportButton format="3MF" />
        <ExportButton format="G-code" />
      </DialogProvider>
    </LocalizationContext.Provider>,
  )
  fireEvent.click(screen.getByText("3MF"))
  screen.getByRole("dialog", { name: "播放前请注意" })
  fireEvent.click(screen.getByRole("button", { name: "导出" }))
  await waitFor(() => expect(exported).toHaveBeenCalledWith("3MF"))
  expect(localStorage.getItem(key)).toBe("1")
  fireEvent.click(screen.getByText("G-code"))
  await waitFor(() => expect(exported).toHaveBeenCalledWith("G-code"))
  expect(screen.queryByRole("dialog")).toBeNull()
  localStorage.removeItem(key)
})
