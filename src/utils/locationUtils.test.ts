import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterDistrictsByQuery,
  getAllStates,
  getDistrictsForState,
  INDIA_LOCATIONS_DATA,
} from './locationUtils';

test('dataset includes all 28 Indian States and 8 Union Territories (36 total)', () => {
  const states = getAllStates();
  assert.equal(states.length, 36);
  assert.equal(
    states.filter((s) => s.type === 'State').length,
    28,
  );
  assert.equal(
    states.filter((s) => s.type === 'UT').length,
    8,
  );
  assert.ok(INDIA_LOCATIONS_DATA.districtCount >= 750);
});

test('Uttar Pradesh includes all 75 official LGD districts with no duplicates', () => {
  const districts = getDistrictsForState('Uttar Pradesh');
  assert.equal(districts.length, 75);

  const uniqueLower = new Set(districts.map((d) => d.name.toLowerCase()));
  assert.equal(uniqueLower.size, 75);

  const requiredNames = [
    'Agra',
    'Aligarh',
    'Ambedkar Nagar',
    'Amethi',
    'Amroha',
    'Auraiya',
    'Ayodhya',
    'Azamgarh',
    'Baghpat',
    'Bahraich',
    'Ballia',
    'Balrampur',
    'Banda',
    'Bareilly',
    'Basti',
    'Bhadohi',
    'Bijnor',
    'Budaun',
    'Bulandshahr',
    'Chandauli',
    'Chitrakoot',
    'Deoria',
    'Etah',
    'Etawah',
    'Farrukhabad',
    'Fatehpur',
    'Firozabad',
    'Gautam Buddha Nagar',
    'Ghaziabad',
    'Ghazipur',
    'Gonda',
    'Gorakhpur',
    'Hamirpur',
    'Hapur',
    'Hardoi',
    'Hathras',
    'Jalaun',
    'Jaunpur',
    'Jhansi',
    'Kannauj',
    'Kanpur Dehat',
    'Kanpur Nagar',
    'Kasganj',
    'Kaushambi',
    'Kushinagar',
    'Lalitpur',
    'Lucknow',
    'Mahoba',
    'Mainpuri',
    'Mathura',
    'Mau',
    'Meerut',
    'Mirzapur',
    'Moradabad',
    'Muzaffarnagar',
    'Pilibhit',
    'Pratapgarh',
    'Prayagraj',
    'Rae Bareli',
    'Rampur',
    'Saharanpur',
    'Sambhal',
    'Sant Kabir Nagar',
    'Shahjahanpur',
    'Shamli',
    'Siddharthnagar',
    'Sitapur',
    'Sonbhadra',
    'Sultanpur',
    'Unnao',
    'Varanasi',
  ];
  for (const name of requiredNames) {
    assert.ok(
      districts.some((d) => d.name === name),
      `Missing UP district: ${name}`,
    );
  }
});

test('filterDistrictsByQuery supports direct search and common legacy aliases', () => {
  const up = getDistrictsForState('Uttar Pradesh');
  assert.ok(filterDistrictsByQuery(up, 'Agra').some((d) => d.name === 'Agra'));
  assert.ok(filterDistrictsByQuery(up, 'lucknow').some((d) => d.name === 'Lucknow'));
  assert.ok(filterDistrictsByQuery(up, 'Barabanki').some((d) => d.name === 'Bara Banki'));
  assert.ok(filterDistrictsByQuery(up, 'Lakhimpur Kheri').some((d) => d.name === 'Kheri'));
  assert.ok(filterDistrictsByQuery(up, 'Allahabad').some((d) => d.name === 'Prayagraj'));
  assert.ok(filterDistrictsByQuery(up, 'Maharajganj').some((d) => d.name === 'Mahrajganj'));
  assert.ok(filterDistrictsByQuery(up, 'Shravasti').some((d) => d.name === 'Shrawasti'));
});

test('no state has duplicate district names', () => {
  for (const state of getAllStates()) {
    const seen = new Set<string>();
    for (const d of state.districts) {
      const key = d.name.toLowerCase();
      assert.ok(!seen.has(key), `Duplicate district ${d.name} in ${state.name}`);
      seen.add(key);
    }
  }
});
