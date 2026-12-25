import { useEffect, useRef, useState } from "react"
import Cropper, { type Area } from "react-easy-crop"
import { downloadBlob } from "../../helpers/Downloader"
import type { GcodeFile } from "./hooks/useExportGcode"
import { pack3mf } from "./lib/pack3mf"

async function png(size: number, image?: HTMLImageElement, area?: Area) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  if (image && area) {
    const ctx = canvas.getContext("2d")
    if (!ctx) {
      throw Error()
    }
    ctx.imageSmoothingQuality = "high"
    ctx.drawImage(
      image,
      area.x,
      area.y,
      area.width,
      area.height,
      0,
      0,
      size,
      size,
    )
  }
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  )
  if (!blob) {
    throw Error()
  }
  return new Uint8Array(await blob.arrayBuffer())
}

export function Export3mf({
  file,
  close,
}: {
  file: GcodeFile
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [url, setUrl] = useState("")
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [area, setArea] = useState<Area | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  useEffect(
    () => () => {
      if (url) {
        URL.revokeObjectURL(url)
      }
    },
    [url],
  )
  async function save() {
    if (!area || busy) {
      return
    }
    setBusy(true)
    try {
      const image = new Image()
      image.src = url
      await image.decode()
      const bytes = pack3mf(
        file.text,
        file.seconds,
        await png(512, image, area),
        await png(128, image, area),
        await png(512),
      )
      downloadBlob(
        new Blob([new Uint8Array(bytes)], { type: "model/3mf" }),
        file.fileName + ".3mf",
      )
      close()
    } catch {
      setBusy(false)
      setError("导出失败，请重新选择图片后重试。")
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-label="导出 3MF"
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) {
          close()
        }
      }}
      style={{
        border: 0,
        borderRadius: 12,
        padding: 24,
        width: "min(380px, 80vw)",
        colorScheme: "light dark",
      }}
    >
      <h3 style={{ marginTop: 0 }}>导出 3MF · Bambu Lab A1</h3>
      <label>
        请选择预览图片
        <input
          style={{ display: "block", margin: "12px 0", width: "100%" }}
          disabled={busy}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const selected = e.target.files?.[0]
            if (!selected) {
              return
            }
            e.target.value = ""
            setArea(null)
            setCrop({ x: 0, y: 0 })
            setZoom(1)
            setError("")
            setUrl(URL.createObjectURL(selected))
          }}
        />
      </label>
      {url && (
        <>
          <div
            style={{
              position: "relative",
              width: "min(100%, 48vh)",
              aspectRatio: 1,
              margin: "auto",
              background: "#222",
            }}
          >
            <Cropper
              key={url}
              image={url}
              aspect={1}
              crop={crop}
              zoom={zoom}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, pixels) => setArea(pixels)}
              mediaProps={{
                onError: () => {
                  setArea(null)
                  setError("图片无法读取，请更换图片。")
                },
              }}
            />
          </div>
          <label>
            拖动图片调整位置，滑动缩放
            <input
              type="range"
              style={{ width: "100%" }}
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
          </label>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 10,
          marginTop: 18,
        }}
      >
        <button type="button" disabled={busy} onClick={close}>
          取消
        </button>
        <button type="button" disabled={!area || busy} onClick={save}>
          {busy ? "正在打包…" : "导出 3MF"}
        </button>
      </div>
    </dialog>
  )
}
