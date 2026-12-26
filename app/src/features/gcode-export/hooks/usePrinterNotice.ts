import { useDialog } from "dialog-hooks"
import { useLocalization } from "../../../localize/useLocalization"

const key = "midi-to-gcode:printer-notice:v1"
let acknowledgedWithoutStorage = false

export function usePrinterNotice() {
  const dialog = useDialog()
  const t = useLocalization()
  return async () => {
    if (acknowledgedWithoutStorage) {
      return true
    }
    try {
      if (localStorage.getItem(key) === "1") {
        return true
      }
    } catch {
      // Browser privacy settings can block storage access.
    }
    const choice = await dialog.show({
      title: t.printerNotice,
      message: t.printerWarning,
      actions: [
        { key: "cancel", title: t.cancel },
        { key: "continue", title: t.export },
      ],
    })
    if (choice !== "continue") {
      return false
    }
    try {
      localStorage.setItem(key, "1")
    } catch {
      acknowledgedWithoutStorage = true
    }
    return true
  }
}
