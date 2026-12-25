import { IndexedDBStorage } from "../data/IndexedDBStorage"
import type {
  Metadata,
  SoundFontFile,
  SoundFontItem,
} from "../entities/soundFont/SoundFont"
import { isRunningInElectron } from "../helpers/platform"

// Negative numbers keep built-in SoundFonts clear of user saved ones, which
// IndexedDB numbers from 1.
const DEFAULT_SOUND_FONT_ID = -999
const MIDI_SOUND_FONT_ID = -998

interface BuiltinSoundFont {
  readonly id: number
  readonly fileName: string
  readonly name: string
}

const builtinSoundFonts: readonly BuiltinSoundFont[] = [
  {
    id: DEFAULT_SOUND_FONT_ID,
    fileName: "A320U.sf2",
    name: "A320U.sf2 (Signal Factory Sound)",
  },
  {
    id: MIDI_SOUND_FONT_ID,
    fileName: "midiSound-2025-1-14.sf2",
    name: "midiSound-2025-1-14.sf2 (midiSound SoundFont)",
  },
]

const builtinSoundFontIds: ReadonlySet<number> = new Set(
  builtinSoundFonts.map((f) => f.id),
)

export const isBuiltinSoundFontId = (id: number) =>
  builtinSoundFontIds.has(id)

// Resolved on first use rather than at module load, so importing core does
// not touch `navigator`.
const toSoundFontItem = (
  builtin: BuiltinSoundFont,
): SoundFontItem & Metadata & { id: number } =>
  isRunningInElectron()
    ? {
        id: builtin.id,
        type: "file",
        path: `./assets/soundfonts/${builtin.fileName}`,
        name: builtin.name,
      }
    : {
        id: builtin.id,
        // Shipped with the app: no CDN request during startup.
        type: "remote",
        url: `soundfonts/${builtin.fileName}`,
        name: builtin.name,
      }

export const defaultSoundFontId = DEFAULT_SOUND_FONT_ID
export const midiSoundFontId = MIDI_SOUND_FONT_ID

export class SoundFontRepository {
  private readonly storage = new IndexedDBStorage<SoundFontItem, Metadata>(
    "soundfonts",
    1,
  )

  async init() {
    await this.storage.init()
  }

  async list(): Promise<readonly SoundFontFile[]> {
    const list = await this.storage.list()
    const savedFiles = Object.keys(list).map((id) => ({
      ...list[Number(id)],
      id: Number(id),
    }))
    return [...builtinSoundFonts.map(toSoundFontItem), ...savedFiles]
  }

  async getItem(id: number): Promise<SoundFontItem | null> {
    const builtin = builtinSoundFonts.find((f) => f.id === id)
    if (builtin !== undefined) {
      return toSoundFontItem(builtin)
    }
    return await this.storage.load(id)
  }

  async save(item: SoundFontItem, metadata: Metadata): Promise<number> {
    return await this.storage.save(item, metadata)
  }

  async saveMany(
    items: { data: SoundFontItem; metadata: Metadata }[],
  ): Promise<void> {
    await this.storage.saveMany(items)
  }

  async remove(id: number): Promise<void> {
    await this.storage.delete(id)
  }

  async removeScanned(scanPaths: readonly string[]): Promise<void> {
    const list = await this.storage.list()
    const ids = Object.entries(list)
      .filter(
        ([, f]) => f.scanPath !== undefined && scanPaths.includes(f.scanPath),
      )
      .map(([id]) => Number(id))
    await this.storage.deleteMany(ids)
  }
}
