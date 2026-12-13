import { useState } from 'react'
import { questionCount, type Category } from '../content/types'
import { filterByScope, type ScopeFilter } from '../domain/selection'
import { CategoryIcon } from './CategoryIcon'
import { GROUP_ORDER, SCOPE_OPTIONS } from './groups'
import { Segmented } from './Segmented'

interface Props {
  categories: Category[]
  selected: string[]
  /** Oft gespielte Kategorien für den Knopf „Meine Favoriten“ */
  favorites: string[]
  onChange: (ids: string[]) => void
  disabled?: boolean
}

/** Mehrfachauswahl von Kategorien, nach Gruppen, mit Filter Schweiz/Welt und Schnellauswahl. */
export function CategoryPicker({ categories, selected, favorites, onChange, disabled }: Props) {
  const [scope, setScope] = useState<ScopeFilter>('alle')
  const visible = filterByScope(categories, scope)
  const visibleIds = new Set(visible.map((c) => c.id))

  function toggle(id: string) {
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])
  }

  return (
    <fieldset className="picker" disabled={disabled}>
      <legend className="field-label">Kategorien ({selected.length})</legend>
      <div className="picker-tools">
        <Segmented label="Kategorien filtern" hideLabel options={SCOPE_OPTIONS} value={scope} onChange={setScope} />
        <div className="picker-quick">
          {favorites.length > 0 && (
            <button type="button" className="btn btn-ghost btn-small" onClick={() => onChange(favorites)}>
              Meine Favoriten
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={() => onChange([...new Set([...selected, ...visible.map((c) => c.id)])])}
          >
            Alle wählen
          </button>
          <button type="button" className="btn btn-ghost btn-small" onClick={() => onChange(selected.filter((id) => !visibleIds.has(id)))}>
            Keine
          </button>
        </div>
      </div>
      {GROUP_ORDER.map((group) => {
        const items = visible.filter((c) => c.group === group)
        if (items.length === 0) return null
        return (
          <div key={group} className="picker-group">
            <p className="picker-group-title">{group}</p>
            <div className="picker-chips">
              {items.map((c) => (
                <label key={c.id} className={`pick${selected.includes(c.id) ? ' is-on' : ''}`}>
                  <input type="checkbox" checked={selected.includes(c.id)} onChange={() => toggle(c.id)} />
                  <CategoryIcon name={c.icon} size={16} />
                  <span>{c.name}</span>
                  <span className="sr-only">, {questionCount(c)} Fragen</span>
                </label>
              ))}
            </div>
          </div>
        )
      })}
    </fieldset>
  )
}
