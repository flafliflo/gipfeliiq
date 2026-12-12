import { CircleQuestionMark, type LucideProps } from 'lucide-react'
import { CATEGORY_ICONS } from './category-icons'

/** Zeigt das Icon einer Kategorie anhand seines Namens (Fallback: Fragezeichen). */
export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = CATEGORY_ICONS[name] ?? CircleQuestionMark
  return <Icon aria-hidden {...props} />
}
