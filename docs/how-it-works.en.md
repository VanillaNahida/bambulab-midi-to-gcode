# How music playback and cover images work

[Back to README](../README.en.md) · [简体中文](how-it-works.zh-CN.md)

## How does the printer play music?

A stepper motor vibrates as it runs. Those vibrations travel through the printer frame and into the surrounding air. Change the vibration frequency and the pitch changes too. Compatible Bambu Lab firmware can drive the motors at specified pitches for specified lengths of time. The converter translates a MIDI score into instructions, and the firmware controls the motors.

MIDI records which notes to play and when. In the browser, a synthesizer can give those notes the sound of a piano. On a printer, the motors and frame give the same melody a different tone.

## Follow middle C through the converter

Imagine a score at 120 beats per minute with 480 ticks per quarter note. Assign a 480-tick middle C to the X motor. The corresponding line in the exported file is:

```gcode
M1006 A37 B50 L53
```

| Field | How the converter gets the value |
| --- | --- |
| `A37` | Middle C is MIDI note 60. Subtracting the offset of 23 gives pitch index 37. The index does not represent hertz. |
| `B50` | One beat lasts 60 ÷ 120 = 0.5 seconds. In units of 10 milliseconds, that gives 50. |
| `L53` | The X motor’s volume curve gives 76 at pitch index 37. Taking 70% and rounding down gives 53. |

The converter accounts for tempo changes by converting the start and end ticks to seconds separately. It rounds the difference to the nearest 10 milliseconds, with a minimum of one unit. Pitch indices 1–72 correspond to MIDI notes 24–95. Lower notes become rests and higher notes are capped at 72.

## How do three motors play together?

One `M1006` line can describe all three motors. Each motor has its own parameters and [volume curve](../app/src/features/gcode-export/lib/volumeCurves.ts) to compensate for differences in loudness across pitches.

| Voice | Motor | Pitch | Duration | Volume |
| --- | --- | --- | --- | --- |
| Melody | X | A | B | L |
| Chord | Y | C | D | M |
| Bass | Z | E | F | N |

Suppose X plays for one second and Z joins halfway through. The converter combines note starts and ends from all assigned voices on one timeline and splits it at the half-second mark.

| Time | X motor | Z motor |
| --- | --- | --- |
| 0–0.5 s | Plays the first half | Rests with `E0 F50` |
| 0.5–1 s | Continues at the same pitch | Plays the bass note |

Each interval gets one command. An unassigned Y motor contributes no fields. Notes longer than two seconds are also split and triggered again at two-second intervals, which may introduce a slight break in the sound.

**Why do some chord notes disappear?** Each motor can play only one pitch at a time. By default, a new note replaces the current note on that motor. When several notes start together, the last one processed wins. To hear two pitches together, assign them to separate motors.

## How does the cover reach the printer screen?

The printer normally shows a build plate preview when you select a job. The editor uses that preview for your cover.

1. **Crop the image.** The editor turns the square area you selected into a 512×512 PNG preview and a 128×128 thumbnail.
2. **Package the files.** The [packager](../app/src/features/gcode-export/lib/pack3mf.ts) stores the images as `Metadata/plate_1.png` and `Metadata/plate_1_small.png` and records the preview path in the plate settings. The music commands go into a separate file, `Metadata/plate_1.gcode`.
3. **Display the cover.** When you select the job, a compatible printer reads the preview from the 3MF package and shows it on the confirmation screen. Changing the cover leaves playback unchanged. Plain G-code contains no image.

<div align=center>
  <img src="docs/printer-theme-208.jpg" alt="Theme 208 · Custom cover on the print confirmation screen" width="32%">
  <img src="docs/printer-constant-moderato.jpg" alt="Constant Moderato · Custom cover on the print confirmation screen" width="32%">
<div>