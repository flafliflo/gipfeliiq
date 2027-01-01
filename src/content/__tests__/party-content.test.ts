import { describe, expect, it } from 'vitest'
import { bluffs } from '../bluffs'
import { categories } from '../categories'
import { estimates } from '../estimates'
import { whoPrompts } from '../who'

const MIN_ESTIMATE_ITEMS = 300
const MIN_ESTIMATE_CATEGORIES = 30
const MIN_BLUFF_TARGETS = 150
const MIN_BLUFF_CATEGORIES = 15
const MIN_WHO = 90
const MAX_WHO_LENGTH = 75
const MAX_ANSWER_WORDS = 4

const categoryById = new Map(categories.map((c) => [c.id, c]))

const orderQuestion = (categoryId: string, questionId: string) =>
  categoryById.get(categoryId)?.order.find((q) => q.id === questionId)

const matchQuestion = (categoryId: string, questionId: string) =>
  categoryById.get(categoryId)?.match.find((q) => q.id === questionId)

const placeholders = (ask: string) => ask.split('{x}').length - 1

const duplicates = (values: string[]) => values.filter((v, i) => values.indexOf(v) !== i)

describe('Schätzen', () => {
  const entries = estimates.flatMap((p) =>
    p.items.map((label) => ({
      prompt: p,
      label,
      value: orderQuestion(p.categoryId, p.questionId)?.items.find((i) => i.label === label)?.value,
    })),
  )

  it('verweist nur auf vorhandene Reihenfolge-Fragen und Einträge', () => {
    for (const p of estimates) {
      expect(categoryById.has(p.categoryId), p.categoryId).toBe(true)
      expect(orderQuestion(p.categoryId, p.questionId), p.questionId).toBeDefined()
      expect(p.items.length, p.questionId).toBeGreaterThan(0)
    }
    for (const e of entries) expect(e.value, `${e.prompt.questionId}: ${e.label}`).toBeDefined()
  })

  it('hat genau einen Platzhalter und endet mit einem Fragezeichen', () => {
    for (const p of estimates) {
      expect(placeholders(p.ask), p.questionId).toBe(1)
      expect(p.ask, p.questionId).toMatch(/\?$/)
    }
  })

  it('übernimmt die Einheit der Frage; nur Jahreszahlen haben dort keine', () => {
    for (const p of estimates) {
      expect(p.unit.trim(), p.questionId).not.toBe('')
      expect(p.unit, p.questionId).toBe(orderQuestion(p.categoryId, p.questionId)?.unit || 'Jahr')
    }
  })

  it('fragt keine Frage und keinen Fakt doppelt', () => {
    expect(duplicates(estimates.map((p) => p.questionId))).toEqual([])
    expect(duplicates(entries.map((e) => `${e.label}=${e.value}`))).toEqual([])
  })

  it('verrät die Antwort nicht im Text und fragt nur nach ganzen, positiven Zahlen', () => {
    for (const e of entries) {
      expect(e.label, e.prompt.questionId).not.toContain(String(e.value))
      expect(Number.isInteger(e.value), `${e.prompt.questionId}: ${e.label}`).toBe(true)
      expect(e.value, `${e.prompt.questionId}: ${e.label}`).toBeGreaterThan(0)
    }
  })

  it(`hat mindestens ${MIN_ESTIMATE_ITEMS} Einträge aus ${MIN_ESTIMATE_CATEGORIES} Kategorien`, () => {
    expect(entries.length).toBeGreaterThanOrEqual(MIN_ESTIMATE_ITEMS)
    expect(new Set(estimates.map((p) => p.categoryId)).size).toBeGreaterThanOrEqual(MIN_ESTIMATE_CATEGORIES)
  })
})

describe('Bluff', () => {
  const entries = bluffs.flatMap((p) =>
    p.targets.map((target) => ({
      prompt: p,
      target,
      answer: matchQuestion(p.categoryId, p.questionId)?.pairs.find((pair) => pair.target === target)?.answer,
    })),
  )

  it('verweist nur auf vorhandene Zuordnungs-Fragen ohne Bilder und auf vorhandene Ziele', () => {
    for (const p of bluffs) {
      expect(categoryById.has(p.categoryId), p.categoryId).toBe(true)
      const question = matchQuestion(p.categoryId, p.questionId)
      expect(question, p.questionId).toBeDefined()
      expect(question?.pictures, p.questionId).toBeUndefined()
      expect(p.targets.length, p.questionId).toBeGreaterThan(0)
    }
    for (const e of entries) expect(e.answer, `${e.prompt.questionId}: ${e.target}`).toBeDefined()
  })

  it('hat genau einen Platzhalter und endet mit einem Fragezeichen', () => {
    for (const p of bluffs) {
      expect(placeholders(p.ask), p.questionId).toBe(1)
      expect(p.ask, p.questionId).toMatch(/\?$/)
    }
  })

  it(`hat Antworten mit 1 bis ${MAX_ANSWER_WORDS} Wörtern, keine blossen Zahlen und keine verratene Lösung`, () => {
    for (const e of entries) {
      const answer = e.answer ?? ''
      const name = `${e.prompt.questionId}: ${e.target} = ${answer}`
      expect(answer.split(/\s+/).length, name).toBeLessThanOrEqual(MAX_ANSWER_WORDS)
      expect(answer, name).toMatch(/\p{L}{2}/u)
      expect(e.target.toLowerCase(), name).not.toContain(answer.toLowerCase())
      expect(answer.toLowerCase(), name).not.toContain(e.target.toLowerCase())
    }
  })

  it('fragt keine Frage und kein Paar doppelt', () => {
    expect(duplicates(bluffs.map((p) => p.questionId))).toEqual([])
    expect(duplicates(entries.map((e) => `${e.target}=${e.answer}`))).toEqual([])
  })

  it(`hat mindestens ${MIN_BLUFF_TARGETS} Ziele aus ${MIN_BLUFF_CATEGORIES} Kategorien`, () => {
    expect(entries.length).toBeGreaterThanOrEqual(MIN_BLUFF_TARGETS)
    expect(new Set(bluffs.map((p) => p.categoryId)).size).toBeGreaterThanOrEqual(MIN_BLUFF_CATEGORIES)
  })
})

describe('Wer von uns?', () => {
  it(`hat mindestens ${MIN_WHO} verschiedene Sätze`, () => {
    expect(duplicates(whoPrompts.map((s) => s.toLowerCase()))).toEqual([])
    expect(whoPrompts.length).toBeGreaterThanOrEqual(MIN_WHO)
  })

  it(`beginnt mit «Wer von uns», endet mit «?» und hat höchstens ${MAX_WHO_LENGTH} Zeichen`, () => {
    for (const s of whoPrompts) {
      expect(s).toMatch(/^Wer von uns .+[^ ]\?$/)
      expect(s.length, s).toBeLessThanOrEqual(MAX_WHO_LENGTH)
    }
  })
})

it('verwendet nirgends ein scharfes S und nur Guillemets als Anführungszeichen', () => {
  const texts = [...estimates.flatMap((p) => [p.ask, p.unit]), ...bluffs.map((p) => p.ask), ...whoPrompts]
  expect(texts.filter((t) => /[\u00df\u1e9e"„“”]/.test(t))).toEqual([])
})
