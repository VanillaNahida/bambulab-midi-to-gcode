import styled from "@emotion/styled"
import type { TrackId } from "@signal-app/core"
import { Menu } from "@signal-app/ui"
import { type FC, type MouseEvent, useCallback } from "react"
import { useLocalization } from "../../../localize/useLocalization"
import { useTrackVoices } from "../hooks/useTrackVoices"
import { VOICE_TO_MOTOR, VOICES, type Voice } from "../lib/voice"

export type TrackVoiceSelectProps = {
  trackId: TrackId
}

const Wrapper = styled.div`
  display: flex;
  align-items: center;
`

const TriggerButton = styled.div`
  flex-shrink: 0;
  color: var(--color-text-secondary);
  font-size: 0.625rem;
  display: flex;
  align-items: center;
  border: 1px solid var(--color-divider);
  padding: 0 0.25rem;
  cursor: pointer;
  height: 1.25rem;
  margin-left: 0.25rem;
  white-space: nowrap;

  &:hover {
    background: var(--color-highlight);
  }

  &[data-active="true"] {
    color: var(--color-text);
    border-color: var(--color-text-secondary);
  }
`

const Item = styled.li`
  font-size: 0.8rem;
  color: var(--color-text);
  display: flex;
  align-items: center;
  padding: 0.5rem 1rem;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    background: var(--color-highlight);
  }
`

const Check = styled.span`
  display: inline-block;
  width: 1.1em;
`

const voiceLabel = (voices: ReadonlySet<Voice>): string =>
  VOICES.filter((voice) => voices.has(voice))
    .map((voice) => VOICE_TO_MOTOR[voice])
    .join("+")

/**
 * Assigns a track to one or more stepper motor voices.
 * The A1 mini can play at most three voices at once: X, Y and Z.
 */
export const TrackVoiceSelect: FC<TrackVoiceSelectProps> = ({ trackId }) => {
  const { voicesOf, toggleVoice, clearVoices } = useTrackVoices()
  const t = useLocalization()
  const selected = voicesOf(trackId)
  const label = voiceLabel(selected)

  const stopPropagation = useCallback((e: MouseEvent) => {
    e.stopPropagation()
  }, [])

  const onClickVoice = useCallback(
    (voice: Voice) => (e: MouseEvent) => {
      e.stopPropagation()
      toggleVoice(trackId, voice)
    },
    [toggleVoice, trackId],
  )

  const onClickClear = useCallback(
    (e: MouseEvent) => {
      e.stopPropagation()
      clearVoices(trackId)
    },
    [clearVoices, trackId],
  )

  return (
    <Wrapper onMouseDown={stopPropagation} onClick={stopPropagation}>
      <Menu
        trigger={
          <TriggerButton data-active={selected.size > 0} title={t.motorVoice}>
            {label.length > 0 ? label : "—"}
          </TriggerButton>
        }
      >
        {VOICES.map((voice) => (
          <Item key={voice} onClick={onClickVoice(voice)}>
            <Check>{selected.has(voice) ? "✓" : ""}</Check>
            {t[voice]} ({VOICE_TO_MOTOR[voice]})
          </Item>
        ))}
        <Item onClick={onClickClear}>
          <Check />
          {t.clearVoices}
        </Item>
      </Menu>
    </Wrapper>
  )
}
