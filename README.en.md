# MIDI to G-code

[简体中文](README.md) · English

Turn a MIDI score into music played by a 3D printer. This project is a fork of [Signal](https://github.com/ryohey/signal), an open-source MIDI editor. It adds music G-code and 3MF export to Signal’s piano roll, track editor, and playback tools.

The converter encodes pitch, duration, and voice assignments as `M1006` commands. On compatible Bambu Lab printers, the firmware drives the stepper motors to vibrate at different pitches. Separate motors can play the melody, accompaniment, and bass together.

[How music playback and cover images work](docs/how-it-works.en.md) · [Project architecture](ARCHITECTURE.md)

Open **How it works** next to **Help** in the web editor for a quick explanation of playback and cover images.

> **Before playback**　Check that your printer and firmware support M1006. Temperature rise and reliability during extended playback have not been fully tested. Avoid long loops, stay nearby and stop if the printer reports an error or vibrates abnormally. The browser remembers your confirmation for both G-code and 3MF in this site's local storage.

## From MIDI to printer

1. Open a `.mid` or `.midi` file in the web editor. Listen to the arrangement and edit the notes.
2. Use the dropdown on each track card to assign voices. For a first test, assign the main tune to **Melody (X)** alone, then add **Chord (Y)** and **Bass (Z)**.
3. Open **File → Export** and choose a format below. You can also select **Save as G-code** or **Save as 3MF** directly from the File menu. At least one assigned voice must contain a playable note.
4. Check that your printer model and firmware support these commands. Transfer the file using a method your printer supports and start playback.

| Format | Output |
| --- | --- |
| G-code | A plain-text `.gcode` file you can inspect command by command. |
| 3MF | A `.gcode.3mf` package containing the same G-code, its checksum, and previews. Select or drop a PNG, JPEG, or WebP cover image. Drag to reposition it and zoom with the mouse wheel, a pinch gesture, or the slider. The square frame shows the final cover. |

Each motor plays one note at a time, for a maximum of three simultaneous notes. To keep several notes of a chord, split them across tracks and assign each track to a different motor.

## 3MF verification on a printer

**Verified on a physical Bambu Lab printer.** The printer recognized the exported `.gcode.3mf` file and displayed the custom square cover on its print confirmation screen.

<div align=center>
  <img src="docs/printer-theme-208.jpg" alt="Theme 208 · Custom cover on the print confirmation screen" width="32%">
  <img src="docs/printer-constant-moderato.jpg" alt="Constant Moderato · Custom cover on the print confirmation screen" width="32%">
<div>

The music encoder follows the Bambu Lab A1 mini format. The 3MF package uses the single-plate layout of a sliced Bambu Lab A1 file and contains no solid model to reslice. Compatibility may vary across models and firmware versions.

## Run locally

Use Node.js 24 and run these commands from the repository root. Build the workspace dependencies before the first launch.

```sh
corepack enable
pnpm install
pnpm build
pnpm dev
```

Open the URL printed in the terminal, usually [http://localhost:3000](http://localhost:3000).

## Credits and license

Thanks to [ryohey](https://github.com/ryohey) and the Signal community for the open-source MIDI editor. This fork retains the [MIT license](LICENSE).
