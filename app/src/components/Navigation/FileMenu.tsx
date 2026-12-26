import { MenuHotKey as HotKey, MenuDivider, MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { useExportGcode } from "../../features/gcode-export/hooks/useExportGcode"
import { useSong } from "../../hooks/useSong"
import { useSongFile } from "../../hooks/useSongFile"
import { envString } from "../../localize/envString"
import { Localized } from "../../localize/useLocalization"

export const FileMenu: FC<{ onExport3mf: () => void }> = ({ onExport3mf }) => {
  const { fileHandle } = useSong()
  const { createNewSong, openSong, saveSong, saveAsSong, downloadSong } =
    useSongFile()
  const { exportGcode } = useExportGcode()

  return (
    <>
      <MenuItem onClick={createNewSong}>
        <Localized name="new-song" />
        <HotKey>{envString.altOrOption}+N</HotKey>
      </MenuItem>

      <MenuDivider />

      <MenuItem onClick={openSong}>
        <Localized name="open-song" />
        <HotKey>{envString.cmdOrCtrl}+O</HotKey>
      </MenuItem>

      <MenuItem onClick={saveSong} disabled={fileHandle === null}>
        <Localized name="save-song" />
        <HotKey>{envString.cmdOrCtrl}+S</HotKey>
      </MenuItem>

      <MenuItem onClick={saveAsSong}>
        <Localized name="save-as" />
        <HotKey>{envString.cmdOrCtrl}+Shift+S</HotKey>
      </MenuItem>

      <MenuItem onClick={downloadSong}>
        <Localized name="download-midi" />
      </MenuItem>

      <MenuDivider />

      <MenuItem onClick={exportGcode}>
        <Localized name="save-as" /> G-code
      </MenuItem>
      <MenuItem onClick={onExport3mf}>
        <Localized name="save-as" /> 3MF
      </MenuItem>
    </>
  )
}
