import styled from "@emotion/styled"
import {
  defaultSoundFontId,
  isBuiltinSoundFontId,
  midiSoundFontId,
  type SoundFontFile,
} from "@signal-app/core"
import { Button, CircularProgress, RadioButton } from "@signal-app/ui"
import Color from "color"
import { useToast } from "dialog-hooks"
import RemoveIcon from "mdi-react/RemoveIcon"
import { type FC, useState } from "react"
import { useLocalization } from "../../../localize/useLocalization"
import { useSoundFont } from "../hooks/useSoundFont"

const List = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 1rem;
  overflow-y: auto;
`

const Overlay = styled.div`
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  top: 0;
  left: 0;
  background-color: ${({ theme }) =>
    Color(theme.backgroundColor).alpha(0.5).toString()};
  color: var(--color-text);
  width: 100%;
  height: 100%;
  z-index: 1;
`

export const SoundFontList: FC = () => {
  const { files, selectedSoundFontId, load, removeSoundFont } = useSoundFont()
  const [isLoading, setIsLoading] = useState(false)
  const toast = useToast()
  const localized = useLocalization()

  /**
   * Built-in SoundFonts ship with the app, so they are labelled with where
   * they come from instead of a file path.
   */
  const descriptionOf = (id: number) => {
    switch (id) {
      case defaultSoundFontId:
        return localized["soundfont-builtin-default"]
      case midiSoundFontId:
        return localized["soundfont-builtin-midisound"]
      default:
        return undefined
    }
  }

  return (
    <List>
      {files.map((file) => (
        <SoundFontRow
          key={file.id}
          isSelected={file.id === selectedSoundFontId}
          item={file}
          description={descriptionOf(file.id)}
          onClick={async () => {
            setIsLoading(true)
            try {
              await load(file.id)
            } catch (e) {
              console.error(e)
              toast.error(localized.operationError)
            } finally {
              setIsLoading(false)
            }
          }}
          onClickDelete={async () => {
            await removeSoundFont(file.id)
          }}
        />
      ))}
      {isLoading && (
        <Overlay>
          <CircularProgress />
        </Overlay>
      )}
    </List>
  )
}

interface SoundFontRowProps {
  item: SoundFontFile
  isSelected: boolean
  description?: string | undefined
  onClick: () => void
  onClickDelete: () => void
}

const Remove = styled(RemoveIcon)`
  width: 1rem;
  color: var(--color-text-secondary);
`

const RowWrapper = styled.div`
  display: flex;
  align-items: center;
`

const SoundFontRow: FC<SoundFontRowProps> = ({
  item,
  isSelected,
  description,
  onClick,
  onClickDelete,
}) => {
  return (
    <RowWrapper>
      <RadioButton
        label={item.name}
        description={description}
        isSelected={isSelected}
        onClick={onClick}
      />
      {!isBuiltinSoundFontId(item.id) && (
        <Button
          style={{ marginLeft: "auto", display: "flex", alignItems: "center" }}
          onClick={onClickDelete}
        >
          <Remove />
        </Button>
      )}
    </RowWrapper>
  )
}
