import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildConversationTitle,
  computeMandiPriceSummary,
  formatRupeesPerQuintal,
  formatSoilPhLabel,
  getIndianFarmingSeason,
  MAX_IMAGE_BYTES,
  parseSafeHttpUrl,
  validateLeafImageFile,
} from './validation';

test('validateLeafImageFile accepts valid JPG/PNG/WebP within 5MB', () => {
  assert.deepEqual(validateLeafImageFile({ type: 'image/jpeg', size: 120000 }), { valid: true });
  assert.deepEqual(validateLeafImageFile({ type: 'image/png', size: MAX_IMAGE_BYTES }), {
    valid: true,
  });
  assert.deepEqual(validateLeafImageFile({ type: 'image/webp', size: 1024 }), { valid: true });
});

test('validateLeafImageFile rejects invalid MIME types, empty files, and oversized images', () => {
  assert.equal(validateLeafImageFile({ type: 'application/pdf', size: 1024 }).valid, false);
  assert.equal(validateLeafImageFile({ type: 'image/jpeg', size: 0 }).valid, false);
  assert.equal(
    validateLeafImageFile({ type: 'image/png', size: MAX_IMAGE_BYTES + 1 }).valid,
    false,
  );
});

test('parseSafeHttpUrl allows http/https and rejects javascript/data URLs', () => {
  assert.equal(parseSafeHttpUrl('https://pmkisan.gov.in'), 'https://pmkisan.gov.in/');
  assert.equal(parseSafeHttpUrl('http://agmarknet.gov.in'), 'http://agmarknet.gov.in/');
  assert.equal(parseSafeHttpUrl('javascript:alert(1)'), null);
  assert.equal(parseSafeHttpUrl('data:text/html,<h1>x</h1>'), null);
  assert.equal(parseSafeHttpUrl('not-a-url'), null);
});

test('formatRupeesPerQuintal formats Indian numbers safely', () => {
  assert.equal(formatRupeesPerQuintal(2450), '₹2,450');
  assert.equal(formatRupeesPerQuintal('125000'), '₹1,25,000');
  assert.equal(formatRupeesPerQuintal(null), '—');
  assert.equal(formatRupeesPerQuintal(undefined), '—');
});

test('formatSoilPhLabel classifies acidic, neutral, alkaline, and unknown values', () => {
  assert.equal(formatSoilPhLabel('').status, 'unknown');
  assert.equal(formatSoilPhLabel('5.4').status, 'acidic');
  assert.equal(formatSoilPhLabel('6.8').status, 'neutral');
  assert.equal(formatSoilPhLabel('8.2').status, 'alkaline');
  assert.equal(formatSoilPhLabel('19').status, 'unknown');
});

test('computeMandiPriceSummary calculates accurate averages and bounds', () => {
  const summary = computeMandiPriceSummary([
    { minPrice: 2100, maxPrice: 2500, modalPrice: 2300 },
    { minPrice: 2000, maxPrice: 2650, modalPrice: 2400 },
  ]);
  assert.deepEqual(summary, {
    count: 2,
    avgModal: 2350,
    minObserved: 2000,
    maxObserved: 2650,
  });
});

test('buildConversationTitle trims whitespace and truncates cleanly', () => {
  assert.equal(buildConversationTitle('  '), 'Farming Conversation');
  assert.equal(buildConversationTitle('Wheat   yellow rust'), 'Wheat yellow rust');
  const long = buildConversationTitle('A'.repeat(80));
  assert.equal(long.endsWith('…'), true);
  assert.equal(long.length <= 53, true);
});

test('getIndianFarmingSeason maps months to Kharif, Zaid, and Rabi correctly', () => {
  assert.equal(getIndianFarmingSeason(0).id, 'rabi'); // Jan
  assert.equal(getIndianFarmingSeason(3).id, 'zaid'); // Apr
  assert.equal(getIndianFarmingSeason(7).id, 'kharif'); // Aug
  assert.equal(getIndianFarmingSeason(11).id, 'rabi'); // Dec
});
