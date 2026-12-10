import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CITIES,
  CONCERT_CATALOG,
  computeEqualShares,
  findNearestCity,
  formatCountdown,
  formatINR,
} from '../data/bookingData';

describe('bookingData catalog and financial helpers', () => {
  it('defines 6 non-metro Indian cities with unique IDs and valid shows', () => {
    expect(CITIES).toHaveLength(6);
    const cityIds = new Set(CITIES.map((c) => c.id));
    expect(cityIds.size).toBe(6);

    for (const city of CITIES) {
      const gigs = CONCERT_CATALOG.filter((ev) => ev.cityId === city.id);
      expect(gigs.length).toBeGreaterThanOrEqual(2);
      expect(gigs.some((ev) => ev.featured)).toBe(true);
      for (const gig of gigs) {
        expect(gig.city).toBe(city.name);
        expect(gig.tiers.length).toBeGreaterThanOrEqual(1);
        for (const tier of gig.tiers) {
          expect(tier.pricePerPass).toBeGreaterThan(0);
        }
      }
    }
  });

  it('references valid local image assets for every event and pass artwork', () => {
    const assetPaths = new Set([
      ...CONCERT_CATALOG.map((e) => e.heroImage),
      ...CONCERT_CATALOG.map((e) => e.passArtwork),
    ]);

    for (const assetPath of assetPaths) {
      const absPath = path.resolve(
        process.cwd(),
        assetPath.replace(/^\//, '')
      );
      expect(fs.existsSync(absPath)).toBe(true);
    }
  });

  it('maps GPS coordinates to the nearest supported circuit city', () => {
    for (const city of CITIES) {
      const matched = findNearestCity(city.lat + 0.02, city.lng - 0.02);
      expect(matched.id).toBe(city.id);
    }
  });

  it('splits totals evenly with exact integer rupee remainders', () => {
    expect(computeEqualShares(1796, 4)).toEqual([449, 449, 449, 449]);
    expect(computeEqualShares(1000, 3)).toEqual([334, 333, 333]);
    expect(computeEqualShares(449, 0)).toEqual([449]);
  });

  it('formats INR amounts and countdown timers safely', () => {
    expect(formatINR(1796)).toBe('₹1,796');
    expect(formatINR(449.4)).toBe('₹449');
    expect(formatCountdown(900)).toBe('15:00');
    expect(formatCountdown(465)).toBe('07:45');
    expect(formatCountdown(-10)).toBe('00:00');
  });
});
