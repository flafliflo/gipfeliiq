import {
  Award, Binoculars, CalendarCheck, CalendarDays, Check, CircleCheck, Compass, Crown,
  Flag, Flame, Gem, Medal, Mountain, MountainSnow, Sparkles, Users, Zap, type LucideIcon,
} from 'lucide-react'
import {
  BADGES, BADGE_IDS, STATIONS, altitude, metresClimbed, type BadgeId, type Gains, type Profile,
} from '../domain/profile'

const icons: Record<BadgeId, LucideIcon> = {
  first: Flag,
  seilschaft: Users,
  perfect: Gem,
  run: Flame,
  steady: CalendarCheck,
  week: CalendarDays,
  month: Medal,
  climber: Mountain,
  expert: MountainSnow,
  fast: Zap,
  thunder: Sparkles,
  curious: Binoculars,
  allrounder: Compass,
  caughtUp: CircleCheck,
  summit: Crown,
}

function formatNumber(value: number) {
  return value.toLocaleString('de-CH').replaceAll('’', "'")
}

function position(profile: Profile) {
  const height = altitude(profile.points)
  const index = STATIONS.findLastIndex((station) => station.height <= height)
  const last = STATIONS[index]
  const next = STATIONS[index + 1]
  const fraction = next ? (height - last.height) / (next.height - last.height) : 1
  const hint = next ? `Noch ${formatNumber(next.height - height)} m bis ${next.name}` : 'Dufourspitze erreicht!'
  return { height, index, fraction, hint }
}

function badgeCount(profile: Profile) {
  return `${Object.keys(profile.badges).length} von ${BADGE_IDS.length} Abzeichen`
}

export function ProfileStrip({ profile, onOpen }: { profile: Profile; onOpen: () => void }) {
  const { height, fraction, hint } = position(profile)
  return (
    <button type="button" className="journey-strip" onClick={onOpen}>
      <strong><MountainSnow aria-hidden size={21} /> Dein Weg</strong>
      <b>{formatNumber(height)} m</b>
      <span>{hint}</span>
      <span>{badgeCount(profile)}</span>
      <span className="journey-track" aria-hidden>
        <span style={{ width: `${fraction * 100}%` }} />
      </span>
    </button>
  )
}

// Die Abstände sind schematisch, damit auch nahe Stationen Platz haben.
const route = [42, 121, 93, 179, 140, 221, 172, 236, 199, 247, 211, 231]
  .map((x, index) => ({ x, y: 375 - index * 31 }))

function MountainRoute({ profile }: { profile: Profile }) {
  const { height, index, fraction } = position(profile)
  const from = route[index]
  const to = route[index + 1] ?? from
  const x = from.x + fraction * (to.x - from.x)
  const y = from.y + fraction * (to.y - from.y)
  const points = route.map((point) => `${point.x},${point.y}`)
  return (
    <svg className="journey-map" viewBox="0 0 400 410" role="img" aria-label={`Deine Position auf ${formatNumber(height)} m`}>
      <defs>
        <linearGradient id="ridge" x2="0" y2="1">
          <stop stopColor="#557da5" />
          <stop offset="1" stopColor="var(--night-2)" />
        </linearGradient>
      </defs>
      <rect width="400" height="410" fill="var(--night)" />
      <circle cx="78" cy="69" r="26" fill="var(--snow)" />
      <path d="M0 193 87 115 143 178 327 102 400 176V410H0Z" fill="var(--raised)" />
      <path d="M0 363 63 259 126 214 152 141 191 88 231 22 292 94 327 183 400 257V410H0Z" fill="url(#ridge)" />
      <path d="M231 22 292 94 327 183 400 257V410H320L264 234 278 180 240 118Z" fill="var(--surface-strong)" />
      <path d="M163 126 191 88 231 22 292 94 307 132 263 97 270 121 231 78 202 119 211 87Z" fill="var(--snow)" />
      <polyline points={points.join(' ')} stroke="var(--snow)" strokeWidth="3" fill="none" strokeDasharray="5 5" />
      <polyline points={[...points.slice(0, index + 1), `${x},${y}`].join(' ')}
        stroke="var(--glacier)" strokeWidth="5" strokeLinejoin="round" fill="none" />
      {route.map((point, step) => (
        <g key={step} transform={`translate(${point.x} ${point.y})`}>
          <circle r="12" fill="var(--night)" stroke={step <= index ? 'var(--glacier)' : 'var(--mist)'} strokeWidth="2" />
          <text textAnchor="middle" y="5" fontSize="14" fill="var(--snow)">{step + 1}</text>
        </g>
      ))}
      <circle cx={x} cy={y} r="16" fill="none" stroke="var(--glacier)" strokeWidth="4" />
      <path d={`M${x - 18} ${y} l-14 -8 v16Z`} fill="var(--glacier)" stroke="var(--night)" />
    </svg>
  )
}

export function ProfilePage({ profile, onBack }: { profile: Profile; onBack: () => void }) {
  const { height, index, hint } = position(profile)
  return (
    <main className="journey">
      <button type="button" className="btn btn-ghost" onClick={onBack}>Zur Übersicht</button>
      <h1>Dein Weg</h1>
      <h2>{formatNumber(height)} m</h2>
      <p>{hint}</p>
      <p>Insgesamt {formatNumber(metresClimbed(profile.points))} Höhenmeter</p>
      <div className="journey-route">
        <MountainRoute profile={profile} />
        <ol aria-label="Stationen">
          {STATIONS.map((station, step) => (
            <li key={station.name} className={step <= index ? 'reached' : undefined}>
              <span>{step + 1}. {station.name}</span>
              {step <= index && <Check role="img" aria-label="Erreicht" size={17} />}
              <span>{formatNumber(station.height)} m</span>
            </li>
          ))}
        </ol>
      </div>
      <h2>{badgeCount(profile)}</h2>
      <div className="badge-grid">
        {BADGE_IDS.map((id) => {
          const Icon = icons[id]
          const [name, condition] = BADGES[id]
          const date = profile.badges[id]
          return (
            <article key={id} aria-labelledby={id} className={date ? 'earned' : undefined}>
              <Icon aria-hidden size={26} />
              <h3 id={id}>{name}</h3>
              <p>{condition}</p>
              {date ? <time dateTime={date}>{date.split('-').reverse().join('.')}</time> : <span>Noch offen</span>}
            </article>
          )
        })}
      </div>
    </main>
  )
}

export function RoundGains({ gains }: { gains: Gains }) {
  const { metres, stations, badges } = gains
  return (
    <section className="round-gains" aria-label="Dein Fortschritt">
      <strong>+{formatNumber(metres)} Höhenmeter</strong>
      {stations.map((station) => <span key={station.name}>{station.name} erreicht</span>)}
      {badges.map((id) => <span className="earned" key={id}><Award aria-hidden size={18} />{BADGES[id][0]}</span>)}
    </section>
  )
}
