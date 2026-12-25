import type { Song } from "@signal-app/core"

// The song itself only keeps a title (the MIDI track name), but the official
// converter writes the imported file name on the first gcode line. Remember it
// here without touching the song schema.
const importedFileNames = new WeakMap<Song, string>()

export const rememberImportedFileName = (
  song: Song,
  fileName: string,
): void => {
  importedFileNames.set(song, fileName)
}

export const getImportedFileName = (song: Song): string | undefined =>
  importedFileNames.get(song)
