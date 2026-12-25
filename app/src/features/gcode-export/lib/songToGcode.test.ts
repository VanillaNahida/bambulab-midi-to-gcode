import { describe, expect, it } from "vitest"
import type { GcodeExportInput } from "./songToGcode"
import { songToGcode } from "./songToGcode"
import type { Voice } from "./voice"

const input = (): GcodeExportInput => ({
  fileName: "song.mid",
  timebase: 120,
  tempoEvents: [{ tick: 0, microsecondsPerBeat: 500000 }],
  tracks: [
    {
      id: 1,
      notes: [
        { tick: 0, duration: 120, noteNumber: 60 },
        { tick: 120, duration: 120, noteNumber: 64 },
      ],
    },
  ],
  assignment: new Map([[1, new Set<Voice>(["melody", "bass"])]]),
})

describe("songToGcode", () => {
  it("converts a two note song", () => {
    const result = songToGcode(input())
    expect(result.sliceCount).toBe(2)
    expect(result.soundingSliceCount).toBe(2)
    expect(result.musicLong).toBeCloseTo(0.5, 10)
    expect(result.text).toBe(
      [
        ";song.mid",
        ";music_long: 0.5",
        "M17",
        "M400 S1",
        "M1006 S1",
        "M1006 L70 M70 N99",
        "M1006 A37 B50 L53 E37 F50 N31 ",
        "M1006 A41 B50 L57 E41 F50 N38 ",
        "M1006 W",
        "M18",
        "",
      ].join("\n"),
    )
  })

  it("starts a new second from whole milliseconds", () => {
    // Slice boundaries at 0.51 s and at 1.999999 s: the first one must not
    // report a second yet, the second one must already report "Time 2 sec".
    const result = songToGcode({
      fileName: "song.mid",
      timebase: 120,
      tempoEvents: [{ tick: 0, microsecondsPerBeat: 681818 }],
      tracks: [
        {
          id: 1,
          notes: [
            { tick: 0, duration: 90, noteNumber: 60 },
            { tick: 90, duration: 262, noteNumber: 62 },
            { tick: 352, duration: 352, noteNumber: 64 },
          ],
        },
      ],
      assignment: new Map([[1, new Set<Voice>(["melody"])]]),
    })
    const comments = result.text
      .split("\n")
      .filter((line) => line.startsWith(";Tick"))
    expect(comments).toEqual([";Tick 200, Time 2 sec"])
  })

  it("returns an empty timeline when nothing is assigned", () => {
    const result = songToGcode({ ...input(), assignment: new Map() })
    expect(result.sliceCount).toBe(0)
    expect(result.soundingSliceCount).toBe(0)
    expect(result.text).toBe(
      [
        ";song.mid",
        ";music_long: 0",
        "M17",
        "M400 S1",
        "M1006 S1",
        "M1006 L70 M70 N99",
        "M1006 W",
        "M18",
        "",
      ].join("\n"),
    )
  })

  it("writes silence when the note is over", () => {
    const result = songToGcode({
      ...input(),
      tracks: [
        { id: 1, notes: [{ tick: 0, duration: 120, noteNumber: 60 }] },
        { id: 2, notes: [{ tick: 240, duration: 120, noteNumber: 64 }] },
      ],
      assignment: new Map([
        [1, new Set<Voice>(["melody"])],
        [2, new Set<Voice>(["melody"])],
      ]),
    })
    const lines = result.text.split("\n").filter((l) => l.startsWith("M1006 A"))
    expect(lines[0]).toBe("M1006 A37 B50 L53 ")
    expect(lines[1]).toBe("M1006 A0 B50 ")
    expect(lines[2]).toBe("M1006 A41 B50 L57 ")
  })

  it("re-strikes notes longer than two seconds", () => {
    const result = songToGcode({
      ...input(),
      tracks: [{ id: 1, notes: [{ tick: 0, duration: 720, noteNumber: 60 }] }],
      assignment: new Map([[1, new Set<Voice>(["melody"])]]),
    })
    const lines = result.text.split("\n").filter((l) => l.startsWith("M1006 A"))
    expect(lines).toEqual(["M1006 A37 B200 L53 ", "M1006 A37 B100 L53 "])
  })
})
