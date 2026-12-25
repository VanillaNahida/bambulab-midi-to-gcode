import { describe, expect, it } from "vitest"
import { createTempoMap } from "./tempoMap"

describe("createTempoMap", () => {
  it("reproduces the music_long of the official sample", () => {
    const map = createTempoMap([{ tick: 0, microsecondsPerBeat: 681818 }], 120)
    expect(String(map.toSeconds(30729))).toBe("174.59654435")
  })

  it("defaults to 120 bpm without tempo events", () => {
    const map = createTempoMap([], 480)
    expect(map.toSeconds(480)).toBeCloseTo(0.5, 10)
  })

  it("uses the last tempo event on the same tick", () => {
    const map = createTempoMap(
      [
        { tick: 0, microsecondsPerBeat: 500000 },
        { tick: 0, microsecondsPerBeat: 600000 },
      ],
      100,
    )
    expect(map.toSeconds(100)).toBeCloseTo(0.6, 10)
  })

  it("accumulates tempo segments and inverts the mapping", () => {
    const map = createTempoMap(
      [
        { tick: 0, microsecondsPerBeat: 500000 },
        { tick: 480, microsecondsPerBeat: 1000000 },
      ],
      480,
    )
    expect(map.toSeconds(480)).toBeCloseTo(0.5, 10)
    expect(map.toSeconds(960)).toBeCloseTo(1.5, 10)
    expect(map.tickAtSeconds(1.5)).toBeCloseTo(960, 6)
    expect(map.tickAtSeconds(0.25)).toBeCloseTo(240, 6)
  })
})
