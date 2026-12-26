import styled from "@emotion/styled"
import {
  Checkbox,
  DialogContent,
  DialogSectionTitle,
  Label,
  Select,
} from "@signal-app/ui"
import { type FC, useCallback } from "react"
import {
  type Language,
  Localized,
  useCurrentLanguage,
} from "../../../localize/useLocalization"
import { type ThemeType, themes } from "../../../theme/Theme"
import { ThemeName } from "../../../theme/ThemeName"
import { useSettings } from "../hooks/useSettings"

interface LanguageItem {
  language: Language
}

const LanguageSelect: FC = () => {
  const { language, setLanguage } = useSettings()
  const currentLanguage = useCurrentLanguage()
  const names = new Intl.DisplayNames([currentLanguage], { type: "language" })
  const items: LanguageItem[] = [
    { language: "en" },
    { language: "fr" },
    { language: "ja" },
    { language: "sk" },
    { language: "zh-Hans" },
    { language: "zh-Hant" },
  ]
  return (
    <Label>
      <Localized name="language" />
      <Select
        value={language ?? currentLanguage}
        onChange={(e) => setLanguage(e.target.value as Language)}
        style={{ marginTop: "0.5rem" }}
      >
        {items.map((item) => (
          <option key={item.language} value={item.language}>
            {names.of(item.language)}
          </option>
        ))}
      </Select>
    </Label>
  )
}

const ThemeSelect: FC = () => {
  const { themeType, setThemeType } = useSettings()
  return (
    <Label>
      <Localized name="theme" />
      <Select
        value={themeType}
        onChange={(e) => setThemeType(e.target.value as ThemeType)}
        style={{ marginTop: "0.5rem" }}
      >
        {Object.keys(themes).map((themeType) => (
          <option key={themeType} value={themeType}>
            <ThemeName themeType={themeType as ThemeType} />
          </option>
        ))}
      </Select>
    </Label>
  )
}

const ShowNoteLabelCheckbox: FC = () => {
  const { showNoteLabels, setShowNoteLabels } = useSettings()
  const onCheckedChange = useCallback(
    (checked: boolean) => {
      setShowNoteLabels(checked)
    },
    [setShowNoteLabels],
  )

  return (
    <Checkbox
      checked={showNoteLabels}
      onCheckedChange={onCheckedChange}
      label={<Localized name="show-note-labels" />}
    />
  )
}

const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`

const SectionTitle = styled.div`
  font-weight: bold;
  margin: 1rem 0;
`

const SectionContent = styled.div`
  display: flex;
  flex-direction: column;
`

export const GeneralSettingsView: FC = () => {
  return (
    <>
      <DialogSectionTitle>
        <Localized name="general" />
      </DialogSectionTitle>
      <DialogContent>
        <Column>
          <LanguageSelect />
          <ThemeSelect />
          <SectionContent>
            <SectionTitle>
              <Localized name="appearance" />
            </SectionTitle>
            <ShowNoteLabelCheckbox />
          </SectionContent>
        </Column>
      </DialogContent>
    </>
  )
}
