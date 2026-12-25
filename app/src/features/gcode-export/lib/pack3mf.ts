import { strToU8, zipSync } from "fflate"
import { md5 } from "js-md5"

// Single-plate relationships and A1 settings shared by all music packages.
const template = {
  "[Content_Types].xml": strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
 <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
 <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>
 <Default Extension="png" ContentType="image/png"/>
 <Default Extension="gcode" ContentType="text/x.gcode"/>
</Types>`),
  "_rels/.rels": strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
 <Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>
 <Relationship Target="/Metadata/plate_1.png" Id="rel-2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/thumbnail"/>
 <Relationship Target="/Metadata/plate_1.png" Id="rel-4" Type="http://schemas.bambulab.com/package/2021/cover-thumbnail-middle"/>
<Relationship Target="/Metadata/plate_1_small.png" Id="rel-5" Type="http://schemas.bambulab.com/package/2021/cover-thumbnail-small"/>
</Relationships>`),
  "Metadata/_rels/model_settings.config.rels":
    strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
 <Relationship Target="/Metadata/plate_1.gcode" Id="rel-1" Type="http://schemas.bambulab.com/package/2021/gcode"/>
</Relationships>`),
  "Metadata/model_settings.config":
    strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<config>
  <plate>
    <metadata key="plater_id" value="1"/>
    <metadata key="plater_name" value=""/>
    <metadata key="locked" value="false"/>
    <metadata key="filament_map_mode" value="Auto For Flush"/>
    <metadata key="filament_maps" value="1"/>
    <metadata key="filament_volume_maps" value="0"/>
    <metadata key="gcode_file" value="Metadata/plate_1.gcode"/>
    <metadata key="thumbnail_file" value="Metadata/plate_1.png"/>
    <metadata key="thumbnail_no_light_file" value="Metadata/plate_no_light_1.png"/>
    <metadata key="top_file" value="Metadata/top_1.png"/>
    <metadata key="pick_file" value="Metadata/pick_1.png"/>
    <metadata key="pattern_bbox_file" value="Metadata/plate_1.json"/>
  </plate>
</config>
`),
  "Metadata/filament_sequence.json": strToU8(
    `{"plate_1":{"nozzle_sequence":[0],"optimal_assignment":[0],"sequence":[1]}}`,
  ),
  "Metadata/project_settings.config": strToU8(
    JSON.stringify({
      printer_model: "Bambu Lab A1",
      printer_variant: "0.4",
      nozzle_diameter: ["0.4"],
      printable_area: ["0x0", "256x0", "256x256", "0x256"],
      printable_height: "256",
      version: "02.09.02.62",
    }),
  ),
  "Metadata/plate_1.json": strToU8(
    JSON.stringify({
      bbox_all: [0, 0, 0, 0],
      bbox_objects: [],
      bed_type: "textured_plate",
      filament_colors: [],
      filament_ids: [],
      first_extruder: 0,
      first_layer_time: 0,
      is_seq_print: false,
      nozzle_diameter: 0.4000000059604645,
      version: 2,
    }),
  ),
  "Metadata/cut_information.xml": strToU8("<config/>"),
  "3D/3dmodel.model": strToU8(
    `<model unit="millimeter" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Application">Signal</metadata><resources/><build/></model>`,
  ),
}
export function pack3mf(
  text: string,
  seconds: number,
  cover: Uint8Array,
  small: Uint8Array,
  pick: Uint8Array,
) {
  const gcode = strToU8(text)
  return zipSync({
    ...template,
    "Metadata/plate_1.gcode": gcode,
    "Metadata/plate_1.gcode.md5": strToU8(md5(gcode).toUpperCase()),
    "Metadata/plate_1.png": cover,
    "Metadata/plate_1_small.png": small,
    "Metadata/plate_no_light_1.png": cover,
    "Metadata/top_1.png": cover,
    "Metadata/pick_1.png": pick,
    "Metadata/slice_info.config":
      strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<config>
  <header>
    <header_item key="X-BBL-Client-Type" value="slicer"/>
    <header_item key="X-BBL-Client-Version" value="02.09.02.62"/>
  </header>
  <plate>
    <metadata key="index" value="1"/>
    <metadata key="extruder_type" value="0"/>
    <metadata key="nozzle_volume_type" value="0"/>
    <metadata key="printer_model_id" value="N2S"/>
    <metadata key="nozzle_diameters" value="0.4"/>
    <metadata key="timelapse_type" value="0"/>
    <metadata key="prediction" value="${Math.ceil(seconds)}"/>
    <metadata key="weight" value="0"/>
    <metadata key="pause_count" value="0"/>
    <metadata key="first_layer_time" value="0"/>
    <metadata key="outside" value="false"/>
    <metadata key="support_used" value="false"/>
    <metadata key="label_object_enabled" value="false"/>
  </plate>
</config>`),
  })
}
