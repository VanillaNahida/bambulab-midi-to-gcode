import { fireEvent, render, screen } from "@testing-library/react"
import { Provider } from "jotai"
import { expect, it } from "vitest"
import { LocalizationProvider } from "../../../components/App/LocalizationProvider"
import messages from "../../../localize/localization"
import { type Language, Localized } from "../../../localize/useLocalization"
import { GeneralSettingsView } from "./GeneralSettingsView"

it("applies the selected language to settings, menus and prompts and remembers it", () => {
  const page = () =>
    render(
      <Provider>
        <LocalizationProvider>
          <GeneralSettingsView />
          <span>
            <Localized name="edit" />
          </span>
          <span>
            <Localized name="assignVoice" />
          </span>
        </LocalizationProvider>
      </Provider>,
    )
  const view = page()
  try {
    for (const language of Object.keys(messages) as Language[]) {
      const t = messages[language]
      fireEvent.change(screen.getAllByRole("combobox")[0], {
        target: { value: language },
      })
      screen.getByText(t.general)
      screen.getByText(t.darkTheme)
      screen.getByText(t.edit)
      screen.getByText(t.assignVoice)
      expect(
        JSON.parse(localStorage.getItem("SettingStore") ?? "{}").language,
      ).toBe(language)
    }
    view.unmount()
    page()
    screen.getByText(messages.sk.assignVoice)
  } finally {
    localStorage.removeItem("SettingStore")
  }
})
