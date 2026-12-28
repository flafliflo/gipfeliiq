import { countryShapes } from '../content/country-shapes'
import { Outline } from './Outline'

interface Props {
  country: string
  label: string
  size?: number
}

export function CountryShape({ country, ...props }: Props) {
  return <Outline rings={countryShapes[country] ?? []} {...props} />
}
