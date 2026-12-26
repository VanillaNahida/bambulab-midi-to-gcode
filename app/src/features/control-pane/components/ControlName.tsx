import type { FC } from "react"
import { controllerLabel } from "../../../localize/controllerLabel"
import { Localized, useLocalization } from "../../../localize/useLocalization"
import type { ControlMode } from "../entities/ControlMode"

export const ControlName: FC<{ mode: ControlMode }> = ({ mode }) => {
  const t = useLocalization()
  switch (mode.type) {
    case "velocity":
      return <Localized name="velocity" />
    case "pitchBend":
      return <Localized name="pitch-bend" />
    case "controller":
      return controllerLabel(mode.controllerType, t)
  }
}
