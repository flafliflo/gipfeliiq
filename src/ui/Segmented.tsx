import { useId } from 'react'

interface Props<T extends string | number> {
  label: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
  /** Beschriftung nur für Screenreader (z. B. bei Filtern) */
  hideLabel?: boolean
}

/** Umschalter aus Radio-Knöpfen (eine Auswahl aus wenigen Optionen). */
export function Segmented<T extends string | number>({ label, options, value, onChange, hideLabel }: Props<T>) {
  const name = useId()
  return (
    <fieldset className="segmented">
      <legend className={hideLabel ? 'sr-only' : 'field-label'}>{label}</legend>
      <div className="segmented-row">
        {options.map((o) => (
          <label key={o.value} className={`segment${o.value === value ? ' is-on' : ''}`}>
            <input type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export const SCOPE_OPTIONS = [
  { value: 'alle', label: 'Alle' },
  { value: 'schweiz', label: 'Schweiz' },
  { value: 'welt', label: 'Welt' },
] as const
