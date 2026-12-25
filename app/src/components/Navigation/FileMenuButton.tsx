import { useTheme } from "@emotion/react"
import { Menu, MenuDivider, MenuItem, SubMenu } from "@signal-app/ui"
import ChevronRight from "mdi-react/ChevronRightIcon"
import KeyboardArrowDown from "mdi-react/KeyboardArrowDownIcon"
import { type FC, useCallback, useState } from "react"
import { hasFSAccess } from "../../actions/file"
import { useExport } from "../../features/export/hooks/useExport"
import { Export3mf } from "../../features/gcode-export/Export3mf"
import type { GcodeFile } from "../../features/gcode-export/hooks/useExportGcode"
import { useExportGcode } from "../../features/gcode-export/hooks/useExportGcode"
import { Localized } from "../../localize/useLocalization"
import { FileMenu } from "./FileMenu"
import { LegacyFileMenu } from "./LegacyFileMenu"
import { Tab } from "./Navigation"

export const FileMenuButton: FC = () => {
  const { exportSong } = useExport()
  const [file, setFile] = useState<GcodeFile | null>(null)
  const { exportGcode, buildGcode } = useExportGcode()
  const theme = useTheme()
  const [isOpen, setOpen] = useState(false)

  const open3mf = () => setFile(buildGcode())
  const SongMenu = hasFSAccess ? FileMenu : LegacyFileMenu

  const onClickExportWav = useCallback(() => {
    exportSong("WAV")
  }, [exportSong])

  const onClickExportMp3 = useCallback(() => {
    exportSong("MP3")
  }, [exportSong])

  return (
    <>
      <Menu
        open={isOpen}
        onOpenChange={setOpen}
        trigger={
          <Tab id="tab-file">
            <span style={{ marginLeft: "0.25rem" }}>
              <Localized name="file" />
            </span>
            <KeyboardArrowDown
              style={{ width: "1rem", marginLeft: "0.25rem" }}
            />
          </Tab>
        }
      >
        <SongMenu onExport3mf={open3mf} />

        <MenuDivider />

        <SubMenu
          trigger={
            <MenuItem>
              <Localized name="export" />
              <ChevronRight
                style={{ marginLeft: "auto", fill: theme.tertiaryTextColor }}
              />
            </MenuItem>
          }
        >
          <MenuItem onClick={onClickExportWav}>WAV</MenuItem>
          <MenuItem onClick={onClickExportMp3}>MP3</MenuItem>
          <MenuItem onClick={exportGcode}>G-code</MenuItem>
          <MenuItem onClick={open3mf}>3MF…</MenuItem>
        </SubMenu>
      </Menu>
      {file && <Export3mf file={file} close={() => setFile(null)} />}
    </>
  )
}
