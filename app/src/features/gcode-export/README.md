# gcode-export

Exports the current song as an A1 mini music G-code file (M1006), the format the
official `midi-to-gcode.bambulab.com` tool used to produce.

## How the printer sings

An A1 mini has three steppers that can be driven as speakers. Each motor plays
one monophonic voice, so the exporter renders at most three voices at once:

| voice | motor | gcode letters |
|---|---|---|
| Melody | X | A (note), B (duration), L (volume) |
| Chord | Y | C, D, M |
| Bass | Z | E, F, N |

Assign tracks to voices with the small dropdown on each track card (a track may
drive several motors at once, which is what makes the official sample play the
same line on X and Z).

## Encoding (verified against an official export)

- `note = MIDI note - 23`; 0 means silence, 1..72 is MIDI 24..95.
- `duration` is in 10 ms units.
- `volume = floor(70 / 100 * CURVE[motor][note - 1])`, omitted when it is 0.
  `CURVE` are the three motor frequency-response tables in `volumeCurves.ts`.
- A note longer than 2.00 s is re-struck in 2.00 s chunks.
- The timeline is sliced at every note boundary of every used motor; one
  `M1006` line is written per slice.
- `;Tick N, Time S sec` and `M73 P.. R..` are written before the slice that
  starts in a new whole second. The second is taken from time rounded to whole
  milliseconds, so a slice starting at 1.999999 s already reports `Time 2 sec`
  while one at 0.51 s reports nothing. `music_long` is the start time of the
  last note.

## Deliberate difference from the official tool

The official converter downloads an empty file when no track is assigned to a
voice, and the printer then plays nothing. This exporter refuses to export in
that case and reports the problem instead.

## Measured against the reference file

`Constant Moderato Piano Arrange.mid` (715 notes, two piano tracks) exported
with both tracks assigned to Melody and Bass, compared to the file the official
tool produced:

| | |
|---|---|
| total lines | 1070 / 1070 |
| timeline slices | 717 / 717 |
| `;Tick` + `Time` comments | 172 / 172 identical |
| `M73 P.. R..` lines | 172 / 172 identical |
| identical `M1006` lines | 539 / 717 (75.2 %) |
| same duration | 675 / 717 (94.1 %) |
| same note | 577 / 717 (80.5 %) |
| same volume whenever the note matches | 577 / 577 |

## Known deviations

- When several notes attack at the same instant, the official tool picks one by
  an internal ordering that cannot be recovered from a single exported file.
  `songToGcode(input, selection)` defaults to `last-onset` and also accepts
  `highest` / `lowest`; every other difference is a consequence of this choice.
- Roughly 6% of slices are 10 ms shorter or longer. They sit at the 2 second
  re-strike boundaries, where the official converter rounds the boundary tick
  differently.
