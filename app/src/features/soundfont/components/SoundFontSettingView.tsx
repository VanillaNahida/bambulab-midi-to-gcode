import styled from "@emotion/styled"
import {
  Alert,
  Button,
  DialogContent,
  DialogSectionTitle,
} from "@signal-app/ui"
import { usePrompt, useToast } from "dialog-hooks"
import type { ChangeEvent, FC } from "react"
import { FileInput } from "../../../components/Navigation/LegacyFileMenu"
import { isRunningInElectron } from "../../../helpers/platform"
import { Localized, useLocalization } from "../../../localize/useLocalization"
import { useSoundFont } from "../hooks/useSoundFont"
import { SoundFontList } from "./SoundFontList"
import { SoundFontScanPathList } from "./SoundFontScanPathList"

const soundFontInputID = "SoundFontInputFile"

const OpenFileButton = styled(Button)`
  display: inline-flex;
  align-items: center;
`

const SectionTitle = styled.div`
  font-weight: bold;
  margin: 1rem 0;
`

const stripExtension = (fileName: string) => fileName.replace(/\.[^/.]+$/, "")

export const SoundFontSettingsView: FC = () => {
  const t = useLocalization()
  const { addSoundFont, load } = useSoundFont()
  const prompt = usePrompt()
  const toast = useToast()

  /**
   * Store an uploaded .sf2 in IndexedDB under a name the user chooses, then
   * select it immediately. The selection is persisted, so the same SoundFont
   * is used on the next visit.
   */
  const onOpenSoundFont = async (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    const input = e.currentTarget
    const file = input.files?.item(0)
    if (file === null || file === undefined) {
      return
    }

    try {
      const name = await prompt.show({
        title: t.fontName,
        cancelText: t.cancel,
        initialText: stripExtension(file.name),
        okText: t.add,
      })
      if (name === null) {
        return
      }

      const trimmed = name.trim()
      const displayName = trimmed.length > 0 ? trimmed : file.name
      const arrayBuffer = await file.arrayBuffer()
      const id = await addSoundFont(
        { type: "local", data: arrayBuffer },
        { name: displayName },
      )
      if (!(await load(id))) {
        return
      }
      toast.success(t.fontReady.replace("{name}", () => displayName))
    } catch (err) {
      console.error(err)
      toast.error(t.fontError)
    } finally {
      // Allow choosing the same file again
      input.value = ""
    }
  }

  return (
    <>
      <DialogSectionTitle>
        <Localized name="soundfont" />
      </DialogSectionTitle>
      <DialogContent>
        <SoundFontList />
        <FileInput
          onChange={onOpenSoundFont}
          accept=".sf2,.sf3,.dls,.sfogg"
          id={soundFontInputID}
        >
          <OpenFileButton as="div">
            <Localized name="add" />
          </OpenFileButton>
        </FileInput>
        <Alert severity="info" style={{ marginTop: "1rem" }}>
          <Localized name="soundfont-save-notice" />
        </Alert>
        {isRunningInElectron() && (
          <>
            <SectionTitle>
              <Localized name="soundfont-location" />
            </SectionTitle>
            <SoundFontScanPathList />
          </>
        )}
      </DialogContent>
    </>
  )
}
