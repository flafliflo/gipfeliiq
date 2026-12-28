import { readdir, writeFile } from 'node:fs/promises'
import { questionCount } from '../src/content/types.ts'

const directory = new URL('../src/content/categories/', import.meta.url)
const files = (await readdir(directory)).filter(file => file.endsWith('.ts') && !file.endsWith('index.ts')).sort()
const categories = await Promise.all(files.map(async file => (await import(new URL(file, directory))).default))
const entries = categories.sort((a, b) => a.name.localeCompare(b.name, 'de-CH'))
  .map(category => {
    const { id, name, icon } = category
    return { id, name, icon, questions: questionCount(category) }
  })

const source = [
  '// Generiert mit npm run catalog. Nicht von Hand ändern.',
  'export interface CatalogEntry {',
  '  id: string',
  '  name: string',
  '  icon: string',
  '  questions: number',
  '}',
  '',
  'export const catalog: CatalogEntry[] = [',
  ...entries.map(entry => '  ' + JSON.stringify(entry) + ','),
  ']',
  '',
].join('\n')
await writeFile(new URL('../src/content/catalog.ts', import.meta.url), source)
