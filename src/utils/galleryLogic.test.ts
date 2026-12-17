import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMarqueeRows,
  buildWhatsAppUrl,
  filterArtworksByCategory,
  getCategoryCounts,
  getNextLightboxIndex,
  validateArtworkInput,
} from './galleryLogic.ts';
import { INITIAL_ARTWORKS } from '../data/initialPortfolio.ts';

test('filterArtworksByCategory filters accurately for all 4 views', () => {
  assert.equal(filterArtworksByCategory(INITIAL_ARTWORKS, 'all').length, 15);
  const famous = filterArtworksByCategory(INITIAL_ARTWORKS, 'famous');
  const feelings = filterArtworksByCategory(INITIAL_ARTWORKS, 'feelings');
  const gift = filterArtworksByCategory(INITIAL_ARTWORKS, 'gift');

  assert.equal(famous.length, 7);
  assert.equal(feelings.length, 4);
  assert.equal(gift.length, 4);
  assert.ok(famous.every((a) => a.category === 'famous'));
  assert.ok(feelings.every((a) => a.category === 'feelings'));
  assert.ok(gift.every((a) => a.category === 'gift'));
});

test('getCategoryCounts totals match artwork categories', () => {
  const counts = getCategoryCounts(INITIAL_ARTWORKS);
  assert.deepEqual(counts, {
    all: 15,
    famous: 7,
    feelings: 4,
    gift: 4,
  });
});

test('buildMarqueeRows creates 4 non-empty rows with distinct sequences', () => {
  const rows = buildMarqueeRows(INITIAL_ARTWORKS, 4);
  assert.equal(rows.length, 4);
  for (const row of rows) {
    assert.ok(row.length >= 8);
  }
  assert.notEqual(rows[0][0].id, rows[1][0].id);
  assert.notEqual(rows[0][0].id, rows[2][0].id);
});

test('getNextLightboxIndex wraps smoothly in both directions', () => {
  assert.equal(getNextLightboxIndex(0, 'prev', 5), 4);
  assert.equal(getNextLightboxIndex(4, 'next', 5), 0);
  assert.equal(getNextLightboxIndex(2, 'next', 5), 3);
  assert.equal(getNextLightboxIndex(0, 'next', 0), -1);
});

test('buildWhatsAppUrl strips formatting and encodes message', () => {
  const url = buildWhatsAppUrl(
    '+94 70 347 7550',
    'Hello Kity Creation! I saw your beautiful artwork gallery and would like to know more about your artwork.',
  );
  assert.ok(url.startsWith('https://wa.me/94703477550?text='));
  assert.ok(url.includes('Hello%20Kity%20Creation'));
});

test('validateArtworkInput rejects empty or invalid inputs', () => {
  assert.equal(
    validateArtworkInput({ title: '', description: 'Valid desc', category: 'famous' }).valid,
    false,
  );
  assert.equal(
    validateArtworkInput({ title: 'Portrait', description: 'ab', category: 'famous' }).valid,
    false,
  );
  assert.equal(
    validateArtworkInput({ title: 'Portrait', description: 'Valid desc', category: 'unknown' }).valid,
    false,
  );
  assert.equal(
    validateArtworkInput({ title: 'Portrait', description: 'Valid desc', category: 'gift' }).valid,
    true,
  );
});
