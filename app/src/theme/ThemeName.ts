import type { FC } from "react"
import { useLocalization } from "../localize/useLocalization"
import type { ThemeType } from "./Theme"

export const ThemeName: FC<{ themeType: ThemeType }> = ({ themeType }) => {
  const t = useLocalization()
  switch (themeType) {
    case "dark":
      return t.darkTheme
    case "light":
      return t.lightTheme
    default:
      return themeType
  }
}
