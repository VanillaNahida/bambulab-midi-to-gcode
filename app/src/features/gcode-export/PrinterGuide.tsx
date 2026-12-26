import styled from "@emotion/styled"
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  PrimaryButton,
} from "@signal-app/ui"
import ImageIcon from "mdi-react/ImageOutlineIcon"
import MusicIcon from "mdi-react/MusicNoteIcon"
import { useLocalization } from "../../localize/useLocalization"

const Sections = styled(DialogContent)`
  line-height: 1.7;
  font-size: 0.9rem;
  h3 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0 0 0.35rem;
    font-size: 1rem;
  }
  svg { fill: var(--color-theme); }
  p { margin: 0; color: var(--color-text-secondary); }
  p + h3 { margin-top: 1.25rem; }
`

export function PrinterGuide({ close }: { close: () => void }) {
  const t = useLocalization()
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          close()
        }
      }}
      aria-describedby={undefined}
      style={{
        width: "min(32rem, 92vw)",
        maxWidth: "32rem",
        boxSizing: "border-box",
      }}
    >
      <DialogTitle>{t.printerGuide}</DialogTitle>
      <Sections>
        <h3>
          <MusicIcon size={20} />
          {t.printerMusic}
        </h3>
        <p>{t.printerMusicInfo}</p>
        <h3>
          <ImageIcon size={20} />
          {t.printerCover}
        </h3>
        <p>{t.printerCoverInfo}</p>
      </Sections>
      <DialogActions>
        <PrimaryButton onClick={close}>{t.close}</PrimaryButton>
      </DialogActions>
    </Dialog>
  )
}
