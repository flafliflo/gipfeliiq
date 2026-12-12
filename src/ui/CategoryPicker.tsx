import { questionCount, type Category } from '../content/types'
import { CategoryIcon } from './CategoryIcon'
import { GROUP_ORDER } from './groups'

interface Props {
  categories: Category[]
  selected: string[]
  onChange: (ids: string[]) => void
  disabled?: boolean
}

/** Mehrfachauswahl von Kategorien, nach Gruppen. */
export function CategoryPicker({ categories, selected, onChange, disabled }: Props) {
  function toggle(id: string) {
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])
  }

  return (
    <fieldset className="picker" disabled={disabled}>
      <legend className="field-label">Kategorien ({selected.length} gewählt)</legend>
      {GROUP_ORDER.map((group) => {
        const items = categories.filter((c) => c.group === group)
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
