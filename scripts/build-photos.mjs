// Erzeugt src/content/photos.ts und die Foto-Kategorien aus freien Bildern von Wikimedia Commons.
// Pro Thema wird das Hauptbild des deutschen Wikipedia-Artikels genommen (zeigt zuverlässig das Thema)
// und nur behalten, wenn die Lizenz frei ist. Die Bilder selbst werden nicht heruntergeladen:
// Die App zeigt sie direkt von upload.wikimedia.org, mit Urheber und Lizenz.
// Ausführen: node scripts/build-photos.mjs
import { writeFileSync } from 'node:fs'

const UA = 'gipfeliIQ-content-script/1.0'
const API = 'https://de.wikipedia.org/w/api.php'

// [Anzeigename, Wikipedia-Artikel]. Nach dem Lauf alle Fotos ansehen: Hauptbilder sind manchmal
// Zeichnungen oder Pläne (darum fehlen z. B. Kolosseum und Alhambra; Big Ben zeigt die Glocke).
const SETS = {
  'wahrzeichen-fotos': {
    name: 'Wahrzeichen in Fotos', group: 'Welt', scope: 'welt', icon: 'Camera',
    prompt: 'Welches Wahrzeichen ist das?',
    subjects: [
      ['Eiffelturm', 'Eiffelturm'], ['Freiheitsstatue', 'Freiheitsstatue'],
      ['Taj Mahal', 'Taj Mahal'], ['Chinesische Mauer', 'Chinesische Mauer'],
      ['Sagrada Família', 'Sagrada Família'], ['Opernhaus Sydney', 'Sydney Opera House'],
      ['Cristo Redentor', 'Cristo Redentor'], ['Machu Picchu', 'Machu Picchu'],
      ['Pyramiden von Gizeh', 'Pyramiden von Gizeh'], ['Petra', 'Petra (Jordanien)'],
      ['Akropolis', 'Akropolis (Athen)'], ['Brandenburger Tor', 'Brandenburger Tor'],
      ['Schiefer Turm von Pisa', 'Schiefer Turm von Pisa'], ['Golden Gate Bridge', 'Golden Gate Bridge'],
      ['Burj Khalifa', 'Burj Khalifa'], ['Tower Bridge', 'Tower Bridge'],
      ['Schloss Neuschwanstein', 'Schloss Neuschwanstein'], ['Angkor Wat', 'Angkor Wat'],
      ['Petersdom', 'Petersdom'], ['Atomium', 'Atomium'], ['Stonehenge', 'Stonehenge'],
      ['Chichén Itzá', 'Chichén Itzá'], ['Mont-Saint-Michel', 'Mont-Saint-Michel'],
      ['Hagia Sophia', 'Hagia Sophia'], ['Basilius-Kathedrale', 'Basilius-Kathedrale'],
    ],
  },
  'schweiz-fotos': {
    name: 'Schweiz in Fotos', group: 'Schweiz', scope: 'schweiz', icon: 'Camera',
    prompt: 'Was ist auf dem Foto?',
    subjects: [
      ['Matterhorn', 'Matterhorn'], ['Kapellbrücke', 'Kapellbrücke'], ['Schloss Chillon', 'Schloss Chillon'],
      ['Rheinfall', 'Rheinfall'], ['Zytglogge', 'Zytglogge'], ['Jet d’eau', 'Jet d’eau'],
      ['Bundeshaus', 'Bundeshaus (Bern)'], ['Grossmünster', 'Grossmünster'],
      ['Aletschgletscher', 'Grosser Aletschgletscher'], ['Landwasserviadukt', 'Landwasserviadukt'],
      ['Eiger', 'Eiger'], ['Oeschinensee', 'Oeschinensee'], ['Lavaux', 'Lavaux'],
      ['Säntis', 'Säntis'], ['Pilatus', 'Pilatus (Berg)'], ['Creux du Van', 'Creux du Van'],
      ['Rigi', 'Rigi'], ['Jungfraujoch', 'Jungfraujoch'], ['Berner Münster', 'Berner Münster'],
      ['Fraumünster', 'Fraumünster'], ['Castelgrande', 'Castelgrande'], ['Munot', 'Munot'],
      ['Spreuerbrücke', 'Spreuerbrücke'], ['Lötschental', 'Lötschental'],
    ],
  },
  'tiere-fotos': {
    name: 'Tiere in Fotos', group: 'Wissen', scope: 'welt', icon: 'PawPrint',
    prompt: 'Welches Tier ist das?',
    subjects: [
      ['Steinbock', 'Alpensteinbock'], ['Murmeltier', 'Alpenmurmeltier'], ['Gämse', 'Gämse'],
      ['Rothirsch', 'Rothirsch'], ['Bartgeier', 'Bartgeier'], ['Steinadler', 'Steinadler'],
      ['Braunbär', 'Braunbär'], ['Wolf', 'Wolf'], ['Luchs', 'Eurasischer Luchs'], ['Rotfuchs', 'Rotfuchs'],
      ['Dachs', 'Europäischer Dachs'], ['Feldhase', 'Feldhase'], ['Eichhörnchen', 'Eurasisches Eichhörnchen'],
      ['Uhu', 'Uhu'], ['Biber', 'Eurasischer Biber'], ['Feuersalamander', 'Feuersalamander'],
      ['Steppenzebra', 'Steppenzebra'], ['Koala', 'Koala'], ['Kaiserpinguin', 'Kaiserpinguin'],
      ['Afrikanischer Elefant', 'Afrikanischer Elefant'], ['Grosser Panda', 'Großer Panda'], ['Tiger', 'Tiger'],
      ['Eisbär', 'Eisbär'], ['Rosaflamingo', 'Rosaflamingo'], ['Igel', 'Braunbrustigel'], ['Schneeeule', 'Schnee-Eule'],
    ],
  },
}

const FREE = /^(CC0|Public domain|PD|CC BY(-SA)? \d(\.\d)?)/i

async function api(params) {
  const url = API + '?' + new URLSearchParams({ format: 'json', formatversion: '2', ...params })
  const res = await fetch(url, { headers: { 'User-Agent': UA } })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res.json()
}

const strip = (html = '') =>
  html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim()

async function leadImages(titles) {
  const out = {}
  for (let i = 0; i < titles.length; i += 40) {
    const chunk = titles.slice(i, i + 40)
    const d = await api({ action: 'query', prop: 'pageimages', piprop: 'name', redirects: '1', titles: chunk.join('|') })
    const back = {}
    for (const n of [...(d.query.normalized ?? []), ...(d.query.redirects ?? [])]) back[n.to] = back[n.from] ?? n.from
    for (const p of d.query.pages) {
      let t = p.title
      while (back[t] && !chunk.includes(t)) t = back[t]
      out[chunk.includes(t) ? t : p.title] = p.pageimage
    }
  }
  return out
}

async function imageInfo(files) {
  const out = {}
  for (let i = 0; i < files.length; i += 40) {
    const chunk = files.slice(i, i + 40)
    const d = await api({
      action: 'query', prop: 'imageinfo', iiprop: 'url|mime|extmetadata', iiurlwidth: '480',
      titles: chunk.map((f) => 'File:' + f).join('|'),
    })
    for (const p of d.query.pages) {
      const info = p.imageinfo?.[0]
      if (info) out[p.title.replace(/^(File|Datei):/, '').replace(/ /g, '_')] = info
    }
  }
  return out
}

const photos = {}
const problems = []
for (const set of Object.values(SETS)) {
  const leads = await leadImages(set.subjects.map(([, t]) => t))
  const infos = await imageInfo(Object.values(leads).filter(Boolean))
  set.ok = []
  for (const [name, title] of set.subjects) {
    const file = leads[title]
    const info = file && infos[file.replace(/ /g, '_')]
    const meta = info?.extmetadata ?? {}
    const license = meta.LicenseShortName?.value ?? ''
    const author = strip(meta.Artist?.value)
    if (!info) problems.push(`${name}: kein Bild (${file ?? '–'})`)
    else if (!/^image\/(jpeg|png)$/.test(info.mime)) problems.push(`${name}: kein Foto (${info.mime})`)
    else if (!FREE.test(license)) problems.push(`${name}: Lizenz «${license}»`)
    else if (!author) problems.push(`${name}: kein Urheber`)
    else {
      photos[name] = { src: info.thumburl.split('?')[0], page: info.descriptionurl, author: author.slice(0, 80), license }
      set.ok.push(name)
    }
  }
}

// Fragen: je 4 Fotos + 1 Köder, feste Mischung (gleiche Datei bei jedem Lauf)
function rng(seed) {
  return () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648)
}
function sample(list, n, r) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, n)
}
const q = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`

for (const [id, set] of Object.entries(SETS)) {
  const r = rng(id.length * 7919)
  const seen = new Set()
  const questions = []
  for (let tries = 0; questions.length < 30 && tries < 5000; tries++) {
    const five = sample(set.ok, 5, r)
    const key = five.slice(0, 4).sort().join('|')
    if (seen.has(key)) continue
    seen.add(key)
    const n = questions.length + 1
    questions.push(`    {
      id: '${id}-m${n}',
      prompt: ${q(set.prompt)},
      pictures: 'photo',
      pairs: [
${five.slice(0, 4).map((s) => `        { target: ${q(s)}, answer: ${q(s)} },`).join('\n')}
      ],
      decoy: ${q(five[4])},
    }`)
  }
  writeFileSync(
    new URL(`../src/content/categories/${id}.ts`, import.meta.url),
    `import type { Category } from '../types'

// Generiert von scripts/build-photos.mjs (Fotos: Wikimedia Commons, freie Lizenzen). Nicht von Hand ändern.
const category: Category = {
  id: '${id}',
  name: ${q(set.name)},
  group: ${q(set.group)},
  scope: '${set.scope}',
  icon: '${set.icon}',
  match: [
${questions.join(',\n')},
  ],
  order: [],
  place: [],
}

export default category
`,
  )
  console.log(`${id}: ${set.ok.length} Fotos, ${questions.length} Fragen`)
}

writeFileSync(
  new URL('../src/content/photos.ts', import.meta.url),
  `// Generiert von scripts/build-photos.mjs. Nicht von Hand ändern.
// Fotos von Wikimedia Commons (freie Lizenzen), direkt von dort angezeigt, mit Urheber und Lizenz.
export interface Photo {
  /** Vorschaubild auf Wikimedia (thumb.wikimedia.org oder upload.wikimedia.org) */
  src: string
  /** Dateiseite auf Commons (Quelle, ganze Lizenzangabe) */
  page: string
  author: string
  license: string
}

export const photos: Record<string, Photo> = ${JSON.stringify(photos, null, 2)}
`,
)
console.log(problems.length ? 'Weggelassen:\n  ' + problems.join('\n  ') : 'Alle Themen haben ein freies Foto.')
