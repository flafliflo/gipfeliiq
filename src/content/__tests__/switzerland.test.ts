import { describe, it, expect } from 'vitest';
import { switzerlandOutline, swissLakes } from '../switzerland';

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
