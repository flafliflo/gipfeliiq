import { describe, it, expect } from 'vitest';
import { matchQuestions } from '../match-questions';
import { placeQuestions } from '../place-questions';
import { orderQuestions } from '../order-questions';
import { switzerlandOutline, swissLakes } from '../switzerland';

// Sammelt rekursiv alle Strings aus einem Wert.
function collectStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(collectStrings);
  return [];
}

describe('Zuordnungs-Fragen', () => {
  it('hat genügend Fragen', () => {
    expect(matchQuestions.length).toBeGreaterThanOrEqual(14);
  });

  it.each(matchQuestions.map((q) => [q.id, q] as const))('%s ist gültig', (_id, q) => {
    expect(q.pairs).toHaveLength(4);
    const targets = q.pairs.map((p) => p.target);
    const answers = q.pairs.map((p) => p.answer);
    expect(new Set(targets).size).toBe(4);
    expect(new Set(answers).size).toBe(4);
    expect(answers).not.toContain(q.decoy);
    expect(q.decoy.trim()).not.toBe('');
  });
});

describe('Karten-Fragen', () => {
  it('hat genügend Orte', () => {
    expect(placeQuestions.length).toBeGreaterThanOrEqual(25);
  });

  it.each(placeQuestions.map((q) => [q.name, q] as const))('%s liegt in der Schweiz', (_n, q) => {
    expect(q.lat).toBeGreaterThanOrEqual(45.8);
    expect(q.lat).toBeLessThanOrEqual(47.85);
    expect(q.lon).toBeGreaterThanOrEqual(5.95);
    expect(q.lon).toBeLessThanOrEqual(10.5);
  });
});

describe('Reihenfolge-Fragen', () => {
  it('hat genügend Fragen', () => {
    expect(orderQuestions.length).toBeGreaterThanOrEqual(12);
  });

  it.each(orderQuestions.map((q) => [q.id, q] as const))('%s ist gültig', (_id, q) => {
    expect(q.items).toHaveLength(5);
    expect(new Set(q.items.map((i) => i.value)).size).toBe(5);
    expect(new Set(q.items.map((i) => i.label)).size).toBe(5);
  });
});

describe('Schweizer Umriss', () => {
  it('hat 60 bis 90 Punkte innerhalb der Landesgrenzen-Box', () => {
    expect(switzerlandOutline.length).toBeGreaterThanOrEqual(60);
    expect(switzerlandOutline.length).toBeLessThanOrEqual(90);
    for (const [lat, lon] of switzerlandOutline) {
      expect(lat).toBeGreaterThanOrEqual(45.8);
      expect(lat).toBeLessThanOrEqual(47.85);
      expect(lon).toBeGreaterThanOrEqual(5.95);
      expect(lon).toBeLessThanOrEqual(10.5);
    }
  });

  it('hat Seen mit 8 bis 16 Punkten', () => {
    for (const lake of swissLakes) {
      expect(lake.outline.length).toBeGreaterThanOrEqual(8);
      expect(lake.outline.length).toBeLessThanOrEqual(16);
    }
  });
});

describe('Alle Inhalte', () => {
  it('haben eindeutige IDs', () => {
    const ids = [...matchQuestions, ...placeQuestions, ...orderQuestions].map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('enthalten kein «ß»', () => {
    const all = collectStrings([matchQuestions, placeQuestions, orderQuestions, swissLakes]);
    expect(all.filter((s) => s.includes('ß'))).toEqual([]);
  });
});
