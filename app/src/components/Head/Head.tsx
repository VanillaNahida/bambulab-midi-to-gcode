import type { FC } from "react"
import { Helmet } from "react-helmet-async"
import { useSong } from "../../hooks/useSong"
import {
  useCurrentLanguage,
  useLocalization,
} from "../../localize/useLocalization"

export const Head: FC = () => {
  const t = useLocalization()
  const { filepath, name, isSaved } = useSong()

  const songName = filepath || name || t["untitled-song"]

  return (
    <Helmet htmlAttributes={{ lang: useCurrentLanguage() }}>
      <title>{`${songName}${isSaved ? "" : " *"} - signal`}</title>
    </Helmet>
  )
}
