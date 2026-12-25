import { describe, expect, it } from "vitest"
import { clampNote, encodeHeader, encodeSlice, volumeFor } from "./m1006"

describe("m1006", () => {
  it("encodes a line exactly like the official converter", () => {
    expect(
      encodeSlice([
        { motor: "X", note: 38, durationCs: 34 },
        { motor: "Z", note: 38, durationCs: 34 },
      ]),
    ).toBe("M1006 A38 B34 L51 E38 F34 N45 ")
  })

  it("omits the volume parameters for silence", () => {
    expect(
      encodeSlice([
        { motor: "X", note: 0, durationCs: 34 },
        { motor: "Z", note: 0, durationCs: 34 },
      ]),
    ).toBe("M1006 A0 B34 E0 F34 ")
  })

  it("always writes the voices in X, Y, Z order", () => {
    expect(
      encodeSlice([
        { motor: "Z", note: 37, durationCs: 10 },
        { motor: "X", note: 37, durationCs: 10 },
        { motor: "Y", note: 37, durationCs: 10 },
      ]),
    ).toBe("M1006 A37 B10 L53 C37 D10 M69 E37 F10 N31 ")
  })

  it("keeps the float behaviour of the volume formula", () => {
    // 70 / 100 * 90 is 62.99999999999999, so the official file contains 62
    expect(volumeFor("Z", 9)).toBe(62)
    expect(volumeFor("X", 9)).toBe(45)
  })

  it("clamps notes into the printable range", () => {
    expect(clampNote(20)).toBe(0)
    expect(clampNote(23)).toBe(0)
    expect(clampNote(24)).toBe(1)
    expect(clampNote(95)).toBe(72)
    expect(clampNote(120)).toBe(72)
  })

  it("writes the official header", () => {
    expect(encodeHeader("song.mid", 174.59654435)).toEqual([
      ";song.mid",
      ";music_long: 174.59654435",
      "M17",
      "M400 S1",
      "M1006 S1",
      "M1006 L70 M70 N99",
    ])
  })
})
