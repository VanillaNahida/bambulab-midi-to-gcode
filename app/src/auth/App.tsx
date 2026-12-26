import { ThemeProvider } from "@emotion/react"
import type { FC } from "react"
import { LocalizationProvider } from "../components/App/LocalizationProvider"
import { GlobalCSS } from "../components/Theme/GlobalCSS"
import { themes } from "../theme/Theme"
import { SignInPage } from "./SignInPage"

export const App: FC = () => {
  return (
    <ThemeProvider theme={themes.dark}>
      <LocalizationProvider>
        <GlobalCSS />
        <SignInPage />
      </LocalizationProvider>
    </ThemeProvider>
  )
}
