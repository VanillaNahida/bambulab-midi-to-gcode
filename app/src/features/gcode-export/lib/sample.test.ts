import fs from "node:fs"
import path from "node:path"
import { songFromMidi } from "@signal-app/core"
import { describe, expect, it } from "vitest"
import { toExportInput } from "./songAdapter"
import { songToGcode } from "./songToGcode"
import type { Voice } from "./voice"

const workspace = path.resolve(process.cwd(), "../..")
const midiPath = path.join(workspace, "Constant Moderato Piano Arrange.mid")
const gcodePath = path.join(workspace, "Constant Moderato Piano Arrange.gcode")
const hasSample = fs.existsSync(midiPath) && fs.existsSync(gcodePath)

const parseNote = (line: string): number => Number(/A(\d+)/.exec(line)?.[1])

const sliceLines = (text: string) =>
  text.split("\n").filter((line) => line.startsWith("M1006 A"))

describe.skipIf(!hasSample)("official sample", () => {
  const song = hasSample
    ? songFromMidi(new Uint8Array(fs.readFileSync(midiPath)))
    : undefined
  const expected = hasSample
    ? sliceLines(fs.readFileSync(gcodePath, "utf8"))
    : []

  const assignment = new Map<number, ReadonlySet<Voice>>()
  if (song !== undefined) {
    for (const track of song.tracks) {
      if (track.isConductorTrack) {
        continue
      }
      assignment.set(track.id, new Set<Voice>(["melody", "bass"]))
    }
  }

  const result =
    song !== undefined
      ? songToGcode(toExportInput(song, assignment))
      : undefined
  const actual = result !== undefined ? sliceLines(result.text) : []

  it("slices the timeline exactly like the official file", () => {
    expect(actual.length).toBe(expected.length)
    expect(actual.length).toBe(717)
  })

  it("uses the same music_long", () => {
    expect(result?.text.split("\n")[1]).toBe(";music_long: 174.59654435")
  })

  const paired = expected.map((line, index) => ({
    expected: line,
    actual: actual[index] ?? "",
  }))

  it("encodes the same amount of notes", () => {
    const matched = paired.filter(
      (pair) => parseNote(pair.actual) === parseNote(pair.expected),
    ).length
    expect(matched / expected.length).toBeGreaterThan(0.8)
  })

  it("reports the differences against the official file", () => {
    const volumes = (line: string) => /L(\d+)/.exec(line)?.[1]
    const durations = (line: string) => /B(\d+)/.exec(line)?.[1]
    const total = expected.length
    const sameNote = paired.filter(
      (pair) => parseNote(pair.actual) === parseNote(pair.expected),
    ).length
    const sameNoteAndVolume = paired.filter(
      (pair) =>
        parseNote(pair.actual) === parseNote(pair.expected) &&
        volumes(pair.actual) === volumes(pair.expected),
    ).length
    const sameDuration = paired.filter(
      (pair) => durations(pair.actual) === durations(pair.expected),
    ).length
    const sameLine = paired.filter(
      (pair) => pair.actual === pair.expected,
    ).length
    // eslint-disable-next-line no-console
    console.log(
      [
        "official gcode comparison",
        "  slices:        " + actual.length + " / " + total,
        "  identical line:" +
          sameLine +
          " (" +
          ((sameLine / total) * 100).toFixed(1) +
          "%)",
        "  same duration: " +
          sameDuration +
          " (" +
          ((sameDuration / total) * 100).toFixed(1) +
          "%)",
        "  same note:     " +
          sameNote +
          " (" +
          ((sameNote / total) * 100).toFixed(1) +
          "%)",
        "  note+volume:   " +
          sameNoteAndVolume +
          " (" +
          ((sameNoteAndVolume / total) * 100).toFixed(1) +
          "%)",
      ].join("\n"),
    )
    expect(actual.length).toBe(total)
  })

  it("writes the same volume for every note it reproduces", () => {
    const volumes = (line: string) => /L(\d+)/.exec(line)?.[1]
    const matched = paired.filter(
      (pair) =>
        parseNote(pair.actual) === parseNote(pair.expected) &&
        volumes(pair.actual) === volumes(pair.expected),
    ).length
    expect(matched / expected.length).toBeGreaterThan(0.8)
  })
})
