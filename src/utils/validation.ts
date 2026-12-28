export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

export function validateLeafImageFile(file: { type: string; size: number; name?: string }): ImageValidationResult {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return {
      valid: false,
      error: 'Please upload a valid JPG, PNG, or WebP crop leaf photograph.',
    };
  }
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected image file is empty. Please choose another photo.',
    };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: 'Image size must be 5 MB or smaller for fast analysis.',
    };
  }
  return { valid: true };
}

export function parseSafeHttpUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatRupeesPerQuintal(value: number | string | null | undefined): string {
  const num = typeof value === 'string' ? Number(value) : value;
  if (num === null || num === undefined || Number.isNaN(num)) {
    return '—';
  }
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

export function formatSoilPhLabel(phRaw: string): {
  status: 'unknown' | 'acidic' | 'neutral' | 'alkaline';
  labelEn: string;
  labelHi: string;
} {
  if (!phRaw || !phRaw.trim()) {
    return { status: 'unknown', labelEn: 'Not tested yet', labelHi: 'अभी परीक्षण नहीं हुआ' };
  }
  const ph = Number(phRaw);
  if (Number.isNaN(ph) || ph < 0 || ph > 14) {
    return { status: 'unknown', labelEn: 'Invalid pH (0–14)', labelHi: 'अमान्य pH (0–14)' };
  }
  if (ph < 6.0) {
    return { status: 'acidic', labelEn: 'Acidic', labelHi: 'अम्लीय' };
  }
  if (ph <= 7.5) {
    return { status: 'neutral', labelEn: 'Balanced / Neutral', labelHi: 'संतुलित / उदासीन' };
  }
  return { status: 'alkaline', labelEn: 'Alkaline', labelHi: 'क्षारीय' };
}

export function computeMandiPriceSummary(
  records: Array<{ minPrice?: number; maxPrice?: number; modalPrice?: number }>,
): { count: number; avgModal: number | null; minObserved: number | null; maxObserved: number | null } {
  const validModals = records
    .map((r) => r.modalPrice)
    .filter((v): v is number => typeof v === 'number' && !Number.isNaN(v) && v > 0);
  const validMins = records
    .map((r) => r.minPrice)
    .filter((v): v is number => typeof v === 'number' && !Number.isNaN(v) && v > 0);
  const validMaxs = records
    .map((r) => r.maxPrice)
    .filter((v): v is number => typeof v === 'number' && !Number.isNaN(v) && v > 0);

  return {
    count: records.length,
    avgModal:
      validModals.length > 0
        ? Math.round(validModals.reduce((sum, v) => sum + v, 0) / validModals.length)
        : null,
    minObserved: validMins.length > 0 ? Math.min(...validMins) : null,
    maxObserved: validMaxs.length > 0 ? Math.max(...validMaxs) : null,
  };
}

export function buildConversationTitle(message: string): string {
  const cleaned = message.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Farming Conversation';
  return cleaned.length > 52 ? `${cleaned.slice(0, 52).trim()}…` : cleaned;
}

export function getIndianFarmingSeason(monthIndex: number): {
  id: 'rabi' | 'kharif' | 'zaid';
  labelEn: string;
  labelHi: string;
  monthsEn: string;
  monthsHi: string;
} {
  // monthIndex: 0 = Jan ... 11 = Dec
  if (monthIndex >= 5 && monthIndex <= 9) {
    return {
      id: 'kharif',
      labelEn: 'Kharif Season',
      labelHi: 'खरीफ सीजन',
      monthsEn: 'June – October',
      monthsHi: 'जून – अक्टूबर',
    };
  }
  if (monthIndex >= 2 && monthIndex <= 4) {
    return {
      id: 'zaid',
      labelEn: 'Zaid Season',
      labelHi: 'जायद सीजन',
      monthsEn: 'March – May',
      monthsHi: 'मार्च – मई',
    };
  }
  return {
    id: 'rabi',
    labelEn: 'Rabi Season',
    labelHi: 'रबी सीजन',
    monthsEn: 'November – February',
    monthsHi: 'नवंबर – फरवरी',
  };
}
