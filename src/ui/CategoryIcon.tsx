import { icons, type LucideProps } from 'lucide-react'

/** Zeigt das Icon einer Kategorie anhand seines Namens (Fallback: Fragezeichen). */
export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = icons[name as keyof typeof icons] ?? icons.CircleQuestionMark
  return <Icon aria-hidden {...props} />
}
