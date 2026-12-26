import { renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { controllerLabel, eventLabel } from "./controllerLabel"
import messages from "./localization"
import { useCurrentLanguage } from "./useLocalization"

describe("editor translations", () => {
  it.each(
    Object.entries(messages),
  )("%s has a complete language pack", (locale, strings) => {
    expect(Object.keys(strings).sort()).toEqual(Object.keys(messages.en).sort())
    for (const [key, text] of Object.entries(strings)) {
      expect(text.trim(), key).not.toBe("")
      if (locale.startsWith("zh") && key !== "midi") {
        expect(text, key).toMatch(/[一-鿿]/u)
      }
    }
  })
  it.each([
    ["zh-CN", "zh-Hans"],
    ["zh-Hans-CN", "zh-Hans"],
    ["zh-TW", "zh-Hant"],
    ["zh-Hant-HK", "zh-Hant"],
    ["ja-JP", "ja"],
    ["fr-CA", "fr"],
    ["sk-SK", "sk"],
    ["en-US", "en"],
  ])("detects %s", (locale, expected) => {
    const mock = vi.spyOn(navigator, "language", "get").mockReturnValue(locale)
    try {
      expect(renderHook(() => useCurrentLanguage()).result.current).toBe(
        expected,
      )
    } finally {
      mock.mockRestore()
    }
  })
  it("localizes MIDI names while retaining controller identity", () => {
    const zh = messages["zh-Hans"]
    expect(controllerLabel(1, zh)).toBe("调制")
    expect(eventLabel("Modulation", zh, 1)).toBe("调制")
    expect(eventLabel("Note", zh)).toBe("音符")
    expect(eventLabel("Undefined", zh, 85)).toBe("CC85")
    expect(controllerLabel(39, zh)).toContain("LSB")
  })
})
