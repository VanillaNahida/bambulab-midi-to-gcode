import { createHash } from "node:crypto"
import { strFromU8, unzipSync } from "fflate"
import { expect, it } from "vitest"
import { pack3mf } from "./pack3mf"

it("packages a single A1 plate with UTF-8 G-code and separate thumbnails", () => {
  const text = "; 测试\nM1006 W\n"
  const cover = new Uint8Array([1, 2])
  const small = new Uint8Array([3])
  const files = unzipSync(
    pack3mf(text, 12.4, cover, small, new Uint8Array([0])),
  )
  expect(Object.keys(files)).toHaveLength(17)
  expect(strFromU8(files["Metadata/plate_1.gcode"])).toBe(text)
  expect(strFromU8(files["Metadata/plate_1.gcode.md5"])).toBe(
    createHash("md5").update(text).digest("hex").toUpperCase(),
  )
  expect(files["Metadata/plate_1.png"]).toEqual(cover)
  expect(files["Metadata/plate_1_small.png"]).toEqual(small)
  expect(strFromU8(files["Metadata/slice_info.config"])).toContain(
    'key="prediction" value="13"',
  )
  expect(
    strFromU8(files["Metadata/_rels/model_settings.config.rels"]),
  ).toContain("/Metadata/plate_1.gcode")
})
