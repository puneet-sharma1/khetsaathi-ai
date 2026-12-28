import rawLocations from '../data/indiaLocations.json';

export interface LgdDistrict {
  code: string;
  name: string;
}

export interface LgdStateEntry {
  code: string;
  name: string;
  officialName: string;
  type: 'State' | 'UT';
  districts: LgdDistrict[];
}

export interface IndiaLocationsDataset {
  source: string;
  snapshotDate: string;
  stateCount: number;
  districtCount: number;
  states: LgdStateEntry[];
}

export const INDIA_LOCATIONS_DATA = rawLocations as IndiaLocationsDataset;

/**
 * Common alternate/legacy spellings mapped to official LGD district names
 * so farmers can find districts whether they type old or new spellings.
 */
export const DISTRICT_SEARCH_ALIASES: Record<string, string[]> = {
  'Bara Banki': ['barabanki'],
  Kheri: ['lakhimpur', 'lakhimpur kheri'],
  Mahrajganj: ['maharajganj'],
  Shrawasti: ['shravasti'],
  Prayagraj: ['allahabad'],
  Ayodhya: ['faizabad'],
  Bhadohi: ['sant ravidas nagar'],
  Amethi: ['chhatrapati sahuji maharaj nagar'],
  Amroha: ['jotiba phule nagar', 'jp nagar'],
  Hapur: ['panchsheel nagar'],
  Hathras: ['mahamaya nagar'],
  Kasganj: ['kanshiram nagar'],
  Sambhal: ['bhimnagar'],
  Shamli: ['prabuddhanagar'],
  Kushinagar: ['padrauna'],
  Budaun: ['badaun'],
  'Rae Bareli': ['raebareli'],
  Gurugram: ['gurgaon'],
  Nuh: ['mewat'],
  'Sri Potti Sriramulu Nellore': ['nellore'],
  'Y.S.R. Kadapa': ['kadapa', 'cuddapah', 'ysr kadapa'],
  'Dr. B.R. Ambedkar Konaseema': ['konaseema'],
  NTR: ['vijayawada'],
  Bengaluru: ['bangalore'],
  'Bengaluru Rural': ['bangalore rural'],
  'Bengaluru Urban': ['bangalore urban'],
  Mysuru: ['mysore'],
  Belagavi: ['belgaum'],
  Kalaburagi: ['gulbarga'],
  Vijayapura: ['bijapur'],
  Shivamogga: ['shimoga'],
  Ballari: ['bellary'],
  Mangaluru: ['mangalore'],
  Chhatrapati: ['aurangabad'],
  'Chhatrapati Sambhajinagar': ['aurangabad'],
  Dharashiv: ['osmanabad'],
  Ahilyanagar: ['ahmednagar'],
  'Sahibzada Ajit Singh Nagar': ['mohali', 'sas nagar'],
  'Shahid Bhagat Singh Nagar': ['nawanshahr', 'sbs nagar'],
  'Sri Muktsar Sahib': ['muktsar'],
  Ferozepur: ['firozpur'],
  Tiruchirappalli: ['trichy'],
  Thoothukkudi: ['tuticorin'],
  'Paschim Medinipur': ['west midnapore'],
  'Purba Medinipur': ['east midnapore'],
  'Purba Bardhaman': ['burdwan', 'east bardhaman'],
  'Paschim Bardhaman': ['west bardhaman'],
  'South 24 Parganas': ['24 parganas south'],
  'North 24 Parganas': ['24 parganas north'],
  'Purb Champaran': ['east champaran', 'motihari'],
  'Purbi Champaran': ['east champaran', 'motihari'],
  'Pashchim Champaran': ['west champaran', 'bettiah'],
  Khordha: ['khurda'],
  Baleshwar: ['balasore'],
  Jajpur: ['jajapur'],
  Narmadapuram: ['hoshangabad'],
  Khandwa: ['east nimar'],
  Khargone: ['west nimar'],
  'Gautam Buddha Nagar': ['noida', 'greater noida'],
  'Kanpur Nagar': ['kanpur'],
};

export function getAllStates(): LgdStateEntry[] {
  return INDIA_LOCATIONS_DATA.states;
}

export function findStateEntry(stateName: string): LgdStateEntry | undefined {
  const normalized = stateName.trim().toLowerCase();
  if (!normalized) return undefined;
  return INDIA_LOCATIONS_DATA.states.find(
    (s) =>
      s.name.toLowerCase() === normalized ||
      s.officialName.toLowerCase() === normalized ||
      s.code === normalized,
  );
}

export function getDistrictsForState(stateName: string): LgdDistrict[] {
  const state = findStateEntry(stateName);
  return state ? state.districts : [];
}

export function filterDistrictsByQuery(
  districts: LgdDistrict[],
  rawQuery: string,
): LgdDistrict[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return districts;

  return districts.filter((district) => {
    const nameLower = district.name.toLowerCase();
    if (nameLower.includes(q)) return true;

    // Also match common alternate/legacy names
    const aliases = DISTRICT_SEARCH_ALIASES[district.name];
    if (aliases && aliases.some((a) => a.includes(q))) return true;

    // Fuzzy check for partial alias across keys matching substring
    for (const [official, list] of Object.entries(DISTRICT_SEARCH_ALIASES)) {
      if (
        official.toLowerCase() === nameLower ||
        nameLower.includes(official.toLowerCase())
      ) {
        if (list.some((a) => a.includes(q))) return true;
      }
    }
    return false;
  });
}

export function getLgdDistrictSearchTerm(districtName: string): string {
  // OpenWeatherMap occasionally recognizes familiar names better than revenue spellings
  const mapping: Record<string, string> = {
    'Bara Banki': 'Barabanki',
    Kheri: 'Lakhimpur Kheri',
    Mahrajganj: 'Maharajganj',
    Shrawasti: 'Shravasti',
    'Chhatrapati Sambhajinagar': 'Aurangabad',
    Dharashiv: 'Osmanabad',
    Ahilyanagar: 'Ahmednagar',
    'Sahibzada Ajit Singh Nagar': 'Mohali',
    'Gautam Buddha Nagar': 'Noida',
    'Kanpur Nagar': 'Kanpur',
    'Kanpur Dehat': 'Kanpur',
    'Y.S.R. Kadapa': 'Kadapa',
    'Sri Potti Sriramulu Nellore': 'Nellore',
  };
  return mapping[districtName] || districtName;
}
