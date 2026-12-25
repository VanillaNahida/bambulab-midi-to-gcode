import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

const selected = new Set<string>()

vi.mock("../hooks/useTrackVoices", () => ({
  useTrackVoices: () => ({
    voicesOf: () => selected,
    toggleVoice: vi.fn(),
    clearVoices: vi.fn(),
  }),
}))

import type { TrackId } from "@signal-app/core"
import { TrackVoiceSelect } from "./TrackVoiceSelect"

describe("TrackVoiceSelect", () => {
  it("shows a placeholder when the track drives no motor", () => {
    selected.clear()
    render(<TrackVoiceSelect trackId={1 as TrackId} />)
    expect(screen.getByText("—")).toBeTruthy()
  })

  it("shows the motors a track drives", () => {
    selected.clear()
    selected.add("melody")
    selected.add("bass")
    render(<TrackVoiceSelect trackId={1 as TrackId} />)
    expect(screen.getByText("X+Z")).toBeTruthy()
  })
})
