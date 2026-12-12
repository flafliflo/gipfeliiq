import { useState, type FormEvent } from 'react'
import type { Player } from '../domain/room'
import { COLOR_LABELS, MAX_NAME, PLAYER_COLORS, validateName } from '../multiplayer/identity'

interface Props {
  initial?: Player | null
  onLogin: (input: { name: string; color: string }) => void
  onCancel?: () => void
}

export function LoginScreen({ initial, onLogin, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? '')
  const [color, setColor] = useState(initial?.color ?? PLAYER_COLORS[0])
  const [error, setError] = useState<string | null>(null)

  function submit(e: FormEvent) {
    e.preventDefault()
    const problem = validateName(name)
    setError(problem)
    if (!problem) onLogin({ name: name.trim(), color })
  }

  return (
    <main className="login">
      <h1 className="logo">
        gipfeli<span className="logo-iq">IQ</span>
      </h1>
      <p className="login-lead">Wie sollen dich die anderen sehen?</p>
      <form className="login-card" onSubmit={submit} noValidate>
        <label className="field-label" htmlFor="name">
          Dein Name
        </label>
        <input
          id="name"
          className="input"
          value={name}
          maxLength={MAX_NAME + 5}
          autoComplete="nickname"
          autoFocus
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'name-error' : undefined}
          onChange={(e) => setName(e.target.value)}
        />
        {error && (
          <p id="name-error" role="alert" className="field-error">
            {error}
          </p>
        )}

        <fieldset className="swatches">
          <legend className="field-label">Deine Farbe</legend>
          {PLAYER_COLORS.map((c) => (
            <label key={c} className="swatch" style={{ '--swatch': `var(--player-${c})` } as React.CSSProperties}>
              <input type="radio" name="color" value={c} checked={color === c} onChange={() => setColor(c)} />
              <span className="swatch-dot" aria-hidden>
                {name.trim().charAt(0).toUpperCase() || '?'}
              </span>
              <span className="sr-only">{COLOR_LABELS[c]}</span>
            </label>
          ))}
        </fieldset>

        <div className="login-actions">
          <button type="submit" className="btn btn-gold">
            Los geht’s
          </button>
          {onCancel && (
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              Abbrechen
            </button>
          )}
        </div>
      </form>
      <p className="login-note">Kein Passwort, keine E-Mail: Dein Name bleibt nur in diesem Browser gespeichert.</p>
    </main>
  )
}
