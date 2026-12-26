import { type Song, songFromMidi, songToMidi } from "@signal-app/core"
import { rememberImportedFileName } from "../features/gcode-export/lib/songFileName"
import { basename } from "../helpers/path"
import { useLocalization } from "../localize/useLocalization"
import { writeFile } from "../services/fs-helper"
import { useSetSong } from "./song"

// URL parameter for automation purposes used in scripts/perf/index.js
// /edit?disableFileSystem=true
export const disableFileSystem =
  new URL(window.location.href).searchParams.get("disableFileSystem") === "true"

export const hasFSAccess =
  ("chooseFileSystemEntries" in window || "showOpenFilePicker" in window) &&
  !disableFileSystem

export const useOpenFile = () => {
  const t = useLocalization()
  const setSong = useSetSong()

  return async () => {
    let fileHandle: FileSystemFileHandle
    try {
      fileHandle = (
        await window.showOpenFilePicker({
          types: [
            {
              description: t.midiFile,
              accept: { "audio/midi": [".mid", ".midi"] },
            },
          ],
        })
      )[0]
    } catch (ex) {
      if ((ex as Error).name === "AbortError") {
        return
      }
      const msg = t.fileOpenError
      console.error(msg, ex)
      alert(msg)
      return
    }
    const file = await fileHandle.getFile()
    const song = await songFromFile(file)
    song.fileHandle = fileHandle
    setSong(song)
  }
}

export const songFromFile = async (file: File) =>
  songFromArrayBuffer(
    await file.arrayBuffer(),
    "path" in file ? (file.path as string) : undefined,
    file.name,
  )

// Use the file name without extension as the song title
const getNameFromPathOrName = (pathOrName: string) => {
  return basename(pathOrName)?.replace(/\.[^/.]+$/, "") ?? ""
}

export const songFromArrayBuffer = (
  content: ArrayBuffer,
  filePath?: string,
  name?: string,
) => {
  const song = songFromMidi(new Uint8Array(content))
  const pathOrName = filePath ?? name
  if (pathOrName) {
    // The gcode exporter writes the imported file name on its first line
    rememberImportedFileName(song, pathOrName)
  }
  if (song.name.length === 0 && pathOrName) {
    // Use the file name without extension as the song title
    song.name = getNameFromPathOrName(pathOrName)
  }
  if (filePath) {
    song.filepath = filePath
  }
  song.isSaved = true
  return song
}

export const saveFile = async (
  song: Song,
  t: ReturnType<typeof useLocalization>,
) => {
  const fileHandle = song.fileHandle
  if (fileHandle === null) {
    await saveFileAs(song, t)
    return
  }

  const data = songToMidi(song).buffer as ArrayBuffer
  try {
    await writeFile(fileHandle, data)
    song.isSaved = true
  } catch (e) {
    console.error(e)
    alert(t.fileSaveError)
  }
}

export const saveFileAs = async (
  song: Song,
  t: ReturnType<typeof useLocalization>,
) => {
  let fileHandle: FileSystemFileHandle | null = null
  try {
    fileHandle = await window.showSaveFilePicker({
      types: [
        {
          description: t.midiFile,
          accept: { "audio/midi": [".mid"] },
        },
      ],
    })
  } catch (ex) {
    if ((ex as Error).name === "AbortError") {
      return
    }
    const msg = t.fileSaveError
    console.error(msg, ex)
    alert(msg)
    return
  }
  try {
    if (fileHandle === null) {
      return
    }
    const data = songToMidi(song).buffer as ArrayBuffer
    await writeFile(fileHandle, data)
    song.fileHandle = fileHandle
    song.name = getNameFromPathOrName(fileHandle.name)
    song.isSaved = true
  } catch (ex) {
    const msg = t.fileSaveError
    console.error(msg, ex)
    alert(msg)
    return
  }
}
