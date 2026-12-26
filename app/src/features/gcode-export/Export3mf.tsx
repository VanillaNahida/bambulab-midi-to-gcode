import styled from "@emotion/styled"
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogDescription,
  DialogTitle,
  PrimaryButton,
  Slider,
} from "@signal-app/ui"
import ImageAdd from "mdi-react/ImageAddOutlineIcon"
import { useEffect, useRef, useState } from "react"
import Cropper, { type Area } from "react-easy-crop"
import { downloadBlob } from "../../helpers/Downloader"
import { useLocalization } from "../../localize/useLocalization"
import type { GcodeFile } from "./hooks/useExportGcode"
import { usePrinterNotice } from "./hooks/usePrinterNotice"
import { pack3mf } from "./lib/pack3mf"

const Header = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 1rem;
  color: var(--color-text-secondary);
`

const Choose = styled(Button)`
  width: 100%;
  height: clamp(9rem, 30vh, 13rem);
  flex-direction: column;
  justify-content: center;
  gap: 0.6rem;
  background: var(--color-background-dark);
  border: 1px dashed var(--color-text-tertiary);
  border-radius: 0.5rem;
  &:hover, &:focus-visible, &[data-over="true"] {
    border-color: var(--color-theme);
    background: var(--color-background-secondary);
  }
  & small {
    color: var(--color-text-secondary);
    font-size: 0.75rem;
  }
`

const Frame = styled.div`
  overflow: hidden;
  padding: 1rem;
  background: var(--color-background-dark);
  border-radius: 0.4rem;
`

// Use a square viewport for cover scaling. Show the dimmed overflow up to the frame.
const Square = styled.div`
  position: relative;
  width: min(100%, clamp(10rem, 42vh, 19rem));
  aspect-ratio: 1;
  margin: auto;
`

const Controls = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: center;
  margin-top: 0.5rem;
  color: var(--color-text-secondary);
  font-variant-numeric: tabular-nums;
  & button {
    padding: 0 0.5rem;
  }
`

const ExportButton = styled(PrimaryButton)`
  &:disabled {
    opacity: 0.45;
    cursor: default;
    background: var(--color-theme);
  }
`

const formats = ["image/png", "image/jpeg", "image/webp"]
const maxZoom = 5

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
  const confirmExport = usePrinterNotice()
  const t = useLocalization()
  const input = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState("")
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [area, setArea] = useState<Area | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  useEffect(
    () => () => {
      if (url) {
        URL.revokeObjectURL(url)
      }
    },
    [url],
  )
  function reset() {
    setCrop({ x: 0, y: 0 })
    setZoom(1)
  }

  function selectImage(selected?: File) {
    setOver(false)
    if (!selected || busy) {
      return
    }
    if (!formats.includes(selected.type)) {
      setError(t["cover-invalid"])
      return
    }
    setArea(null)
    reset()
    setError("")
    setUrl(URL.createObjectURL(selected))
  }
  async function save() {
    if (!area || busy || !(await confirmExport())) {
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
      setError(t["export-3mf-error"])
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) {
          close()
        }
      }}
      style={{ width: "min(30rem, 92vw)", boxSizing: "border-box" }}
    >
      <Header>
        <DialogTitle style={{ margin: 0 }}>{t.export} 3MF</DialogTitle>
        <span>Bambu Lab</span>
      </Header>
      <DialogContent
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          e.stopPropagation()
          selectImage(e.dataTransfer.files[0])
        }}
      >
        <input
          ref={input}
          hidden
          disabled={busy}
          type="file"
          accept={formats.join(",")}
          onChange={(e) => {
            selectImage(e.target.files?.[0])
            e.target.value = ""
          }}
        />
        {!url ? (
          <Choose
            type="button"
            data-over={over}
            onClick={() => input.current?.click()}
          >
            <ImageAdd size={36} color="var(--color-text-secondary)" />
            <DialogDescription asChild>
              <span>{t["cover-choose"]}</span>
            </DialogDescription>
            <small>PNG · JPEG · WebP</small>
          </Choose>
        ) : (
          <>
            <Frame>
              <Square>
                <Cropper
                  key={url}
                  image={url}
                  aspect={1}
                  objectFit="cover"
                  crop={crop}
                  zoom={zoom}
                  maxZoom={maxZoom}
                  zoomSpeed={0.15}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropAreaChange={(_, pixels) => setArea(pixels)}
                  style={{
                    containerStyle: { overflow: "visible" },
                    cropAreaStyle: {
                      border: "2px solid white",
                      color: "rgba(0,0,0,0.62)",
                    },
                  }}
                  cropperProps={{ "aria-label": t["cover-crop"] }}
                  mediaProps={{
                    alt: "",
                    onError: () => {
                      setArea(null)
                      setUrl("")
                      setError(t["cover-invalid"])
                    },
                  }}
                />
              </Square>
            </Frame>
            <Controls>
              <span>{t["cover-zoom"]}</span>
              <Slider
                aria-label={t["cover-zoom"]}
                min={1}
                max={maxZoom}
                step={0.01}
                value={zoom}
                onChange={setZoom}
                disabled={busy}
              />
              <span>{Math.round(zoom * 100)}%</span>
              <Button disabled={busy} onClick={reset}>
                {t.reset}
              </Button>
            </Controls>
            <DialogDescription
              style={{
                color: "var(--color-text-secondary)",
                marginTop: "0.25rem",
              }}
            >
              {t["cover-crop"]}
            </DialogDescription>
          </>
        )}
        {error && (
          <p role="alert" style={{ color: "var(--color-red)" }}>
            {error}
          </p>
        )}
      </DialogContent>
      <DialogActions>
        {url && (
          <Button
            disabled={busy}
            style={{ marginRight: "auto" }}
            onClick={() => input.current?.click()}
          >
            {t["cover-replace"]}
          </Button>
        )}
        <Button disabled={busy} onClick={close}>
          {t.cancel}
        </Button>
        <ExportButton disabled={!area || busy} onClick={save}>
          {t.export} 3MF{busy && "…"}
        </ExportButton>
      </DialogActions>
    </Dialog>
  )
}
