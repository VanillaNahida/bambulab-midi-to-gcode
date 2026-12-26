import {
  defaultSoundFontId,
  type Metadata,
  type SoundFontFile,
  type SoundFontItem,
} from "@signal-app/core"
import { SoundFont } from "@signal-app/player"
import { atom, useAtomValue } from "jotai"
import { atomWithStorage, useAtomCallback } from "jotai/utils"
import { focusAtom } from "jotai-optics"
import { useCallback } from "react"
import { fetchArrayBuffer } from "../../../helpers/fetchArrayBuffer"
import { basename } from "../../../helpers/path"
import { isRunningInElectron } from "../../../helpers/platform"
import { useStores } from "../../../hooks/useStores"
import { useLocalization } from "../../../localize/useLocalization"
import { soundFontRepository } from "../../../services/soundFontRepository"

export function useSoundFont() {
  const t = useLocalization()
  const { synth } = useStores()

  /**
   * Loads a SoundFont into the synth and stores the choice, so the same
   * SoundFont is restored on the next launch. Throws on failure.
   */
  const loadById = useAtomCallback(
    useCallback(
      async (_get, set, id: number) => {
        set(isLoadingAtom, true)
        try {
          const soundFontItem = await soundFontRepository.getItem(id)
          if (soundFontItem === null) {
            throw new Error("SoundFont not found")
          }
          const soundFont = await loadSoundFont(soundFontItem)
          await synth.loadSoundFont(soundFont)
          set(selectedSoundFontIdAtom, id)
        } finally {
          set(isLoadingAtom, false)
        }
      },
      [synth],
    ),
  )

  /** Selection from the settings list: report failures in place. */
  const _loadSoundFont = useCallback(
    async (id: number) => {
      try {
        await loadById(id)
        return true
      } catch (e) {
        console.error(e)
        alert(t.fontError)
        return false
      }
    },
    [loadById, t.fontError],
  )

  const updateFileList = useAtomCallback(
    useCallback(async (_get, set) => {
      const files = await soundFontRepository.list()
      set(filesAtom, files)
    }, []),
  )

  const _scanSoundFonts = useAtomCallback(
    useCallback(
      async (get, _set) => {
        if (!isRunningInElectron()) {
          return
        }
        const scanPaths = get(scanPathsAtom)
        await soundFontRepository.removeScanned(scanPaths)
        const items = await scanSoundFonts(scanPaths)
        await soundFontRepository.saveMany(items)
        await updateFileList()
      },
      [updateFileList],
    ),
  )

  return {
    get files() {
      return useAtomValue(filesAtom)
    },
    get selectedSoundFontId() {
      return useAtomValue(selectedSoundFontIdAtom)
    },
    get scanPaths() {
      return useAtomValue(scanPathsAtom)
    },
    get isLoading() {
      return useAtomValue(isLoadingAtom)
    },
    /**
     * Restores the SoundFont selected on the previous run. Falls back to the
     * built-in default when the remembered one is gone (cleared IndexedDB,
     * moved file, ...).
     */
    initSoundFont: useAtomCallback(
      useCallback(
        async (get, set) => {
          await soundFontRepository.init()
          const savedId = get(selectedSoundFontIdAtom) ?? defaultSoundFontId
          try {
            await loadById(savedId)
          } catch (e) {
            console.warn("Failed to restore the selected SoundFont", e)
            set(selectedSoundFontIdAtom, defaultSoundFontId)
            await loadById(defaultSoundFontId)
          }
          await updateFileList()
        },
        [loadById, updateFileList],
      ),
    ),
    load: _loadSoundFont,
    addSoundFont: useCallback(
      async (item: SoundFontItem, metadata: Metadata) => {
        const id = await soundFontRepository.save(item, metadata)
        await updateFileList()
        return id
      },
      [updateFileList],
    ),
    removeSoundFont: useAtomCallback(
      useCallback(
        async (get, set, id: number) => {
          await soundFontRepository.remove(id)
          if (get(selectedSoundFontIdAtom) === id) {
            set(selectedSoundFontIdAtom, defaultSoundFontId)
            await _loadSoundFont(defaultSoundFontId)
          }
          await updateFileList()
        },
        [_loadSoundFont, updateFileList],
      ),
    ),
    scanSoundFonts: _scanSoundFonts,
    removeScanPath: useAtomCallback(
      useCallback(
        async (get, _set, path: string) => {
          const scanPaths = get(scanPathsAtom)
          await soundFontRepository.removeScanned(scanPaths)
          const newScanPaths = scanPaths.filter((p) => p !== path)
          _set(scanPathsAtom, newScanPaths)
          await _scanSoundFonts()
        },
        [_scanSoundFonts],
      ),
    ),
    addScanPath: useAtomCallback(
      useCallback(
        async (get, _set, path: string) => {
          const scanPaths = get(scanPathsAtom)
          if (scanPaths.includes(path)) {
            return
          }
          const newScanPaths = [...scanPaths, path]
          _set(scanPathsAtom, newScanPaths)
          await _scanSoundFonts()
        },
        [_scanSoundFonts],
      ),
    ),
  }
}

async function loadSoundFont(soundfont: SoundFontItem) {
  switch (soundfont.type) {
    case "local":
      return SoundFont.load(soundfont.data)
    case "remote":
      return SoundFont.load(await fetchArrayBuffer(soundfont.url))
    case "file": {
      const data = await window.electronAPI.readFile(soundfont.path)
      return await SoundFont.load(data)
    }
  }
}

async function scanSoundFonts(
  scanPaths: readonly string[],
): Promise<{ data: SoundFontItem; metadata: Metadata }[]> {
  if (!isRunningInElectron()) {
    return []
  }

  const items: { data: SoundFontItem; metadata: Metadata }[] = []

  for (const scanPath of scanPaths) {
    const files = await window.electronAPI.searchSoundFonts(scanPath)

    const newItems = files.map((file) => ({
      data: <SoundFontItem>{ type: "file", path: file },
      metadata: <Metadata>{ name: basename(file), scanPath },
    }))

    items.push(...newItems)
  }

  return items
}

// atoms
const isLoadingAtom = atom(false)
const filesAtom = atom<readonly SoundFontFile[]>([])
const storageAtom = atomWithStorage<{
  selectedSoundFontId: number | null
  scanPaths: readonly string[]
}>(
  "soundFontStore",
  {
    selectedSoundFontId: defaultSoundFontId,
    scanPaths: [],
  },
  undefined,
  {
    getOnInit: true,
  },
)
const selectedSoundFontIdAtom = focusAtom(storageAtom, (optic) =>
  optic.prop("selectedSoundFontId"),
)
const scanPathsAtom = focusAtom(storageAtom, (optic) => optic.prop("scanPaths"))
