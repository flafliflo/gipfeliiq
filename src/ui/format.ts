// Zahlen im Schweizer Format (4’478). Jahreszahlen ohne Tausendertrennzeichen.
export function formatValue(value: number, unit: string): string {
  if (!unit) return value < 0 ? `${-value} v. Chr.` : String(value)
  return `${value.toLocaleString('de-CH')} ${unit}`
}
