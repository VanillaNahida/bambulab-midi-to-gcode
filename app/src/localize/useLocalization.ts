import { createLocalization } from "use-l10n"
import localization from "./localization"

export const {
  LocalizationContext,
  useLocalization,
  useCurrentLanguage,
  Localized,
} = createLocalization(localization, "en", [
  [/^ja(?:-|$)/i, "ja"],
  [/^fr(?:-|$)/i, "fr"],
  [/^sk(?:-|$)/i, "sk"],
  [/^zh-Hans/i, "zh-Hans"],
  [/^zh-Hant/i, "zh-Hant"],
  [/^zh$/, "zh-Hans"],
  [/^zh-TW(?:-|$)/i, "zh-Hant"],
  [/^zh-HK(?:-|$)/i, "zh-Hant"],
  [/^zh-MO(?:-|$)/i, "zh-Hant"],
  [/^zh-CN(?:-|$)/i, "zh-Hans"],
  [/^zh-SG(?:-|$)/i, "zh-Hans"],
])

export type Language = keyof typeof localization
export type LocalizationKey = keyof (typeof localization)[Language]
