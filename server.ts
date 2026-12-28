import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { GEMINI_MODEL, getGeminiClient, mapGeminiError, withGeminiRetry } from './src/lib/gemini.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  deleteConversationByUid,
  deleteFarmingRecord,
  getConversationMessages,
  getFarmByUid,
  getOrCreateProfile,
  listConversationsByUid,
  listCropRecommendations,
  listDiseaseAnalyses,
  listFarmingRecords,
  saveChatExchange,
  saveCropRecommendation,
  saveDiseaseAnalysis,
  saveFarmingRecord,
  updateProfileByUid,
  upsertFarmByUid,
} from './src/db/queries.ts';
import { buildConversationTitle, getIndianFarmingSeason } from './src/utils/validation.ts';
import {
  filterDistrictsByQuery,
  getAllStates,
  getDistrictsForState,
  getLgdDistrictSearchTerm,
  INDIA_LOCATIONS_DATA,
} from './src/utils/locationUtils.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env['PORT'] || 3000);

app.use(express.json({ limit: '10mb' }));

// Health & integration status (booleans only, never secrets)
app.get('/api/integrations/status', (_req, res) => {
  const geminiConfigured =
    Boolean(process.env['GEMINI_API_KEY']) &&
    process.env['GEMINI_API_KEY'] !== 'MY_GEMINI_API_KEY';
  const weatherConfigured = Boolean(process.env['WEATHER_API_KEY']);
  const agmarknetConfigured = Boolean(process.env['AGMARKNET_API_KEY']);

  res.json({
    gemini: geminiConfigured,
    weather: weatherConfigured,
    agmarknet: agmarknetConfigured,
    locationsSnapshotDate: INDIA_LOCATIONS_DATA.snapshotDate,
    locationsStateCount: INDIA_LOCATIONS_DATA.stateCount,
    locationsDistrictCount: INDIA_LOCATIONS_DATA.districtCount,
  });
});

// ==========================================
// 0. OFFICIAL INDIA STATE & DISTRICT DIRECTORY (LGD)
// ==========================================
app.get('/api/locations/states', (_req, res) => {
  const states = getAllStates().map((s) => ({
    code: s.code,
    name: s.name,
    type: s.type,
    districtCount: s.districts.length,
  }));
  res.json({
    source: INDIA_LOCATIONS_DATA.source,
    snapshotDate: INDIA_LOCATIONS_DATA.snapshotDate,
    stateCount: states.length,
    districtCount: INDIA_LOCATIONS_DATA.districtCount,
    states,
  });
});

app.get('/api/locations/districts', (req, res) => {
  const stateParam = String(req.query['state'] || '').trim();
  const searchQuery = String(req.query['q'] || '').trim();
  if (!stateParam) {
    res.status(400).json({ error: 'Please select a State or Union Territory first.', districts: [] });
    return;
  }

  const allDistricts = getDistrictsForState(stateParam);
  if (allDistricts.length === 0) {
    res.status(404).json({
      error: `No official LGD districts found for "${stateParam}".`,
      districts: [],
    });
    return;
  }

  const districts = searchQuery
    ? filterDistrictsByQuery(allDistricts, searchQuery)
    : allDistricts;

  res.json({
    source: INDIA_LOCATIONS_DATA.source,
    snapshotDate: INDIA_LOCATIONS_DATA.snapshotDate,
    state: stateParam,
    totalCount: allDistricts.length,
    districts,
  });
});

// ==========================================
// 1. WEATHER INTELLIGENCE (OpenWeatherMap)
// ==========================================
app.get('/api/weather', async (req, res) => {
  const apiKey = process.env['WEATHER_API_KEY'];
  if (!apiKey) {
    res.json({
      configured: false,
      message:
        'Live weather API credentials (WEATHER_API_KEY) are not configured yet. Add a free OpenWeatherMap API key in Settings > Secrets to load real-time district forecasts.',
    });
    return;
  }

  const rawDistrict = String(req.query['district'] || req.query['city'] || '').trim();
  const rawState = String(req.query['state'] || '').trim();

  if (!rawDistrict && !rawState) {
    res.json({
      configured: true,
      needsLocation: true,
      message:
        'Select your State and District to load real-time local weather forecasts.',
    });
    return;
  }

  const mappedDistrict = rawDistrict ? getLgdDistrictSearchTerm(rawDistrict) : '';
  const candidates: string[] = [];
  if (mappedDistrict && rawState) candidates.push(`${mappedDistrict},${rawState},IN`);
  if (mappedDistrict) candidates.push(`${mappedDistrict},IN`);
  if (rawDistrict && rawDistrict !== mappedDistrict) candidates.push(`${rawDistrict},IN`);
  if (rawState && !candidates.includes(`${rawState},IN`)) candidates.push(`${rawState},IN`);

  try {
    let matchedQuery = '';
    let currentResp: Response | null = null;
    let forecastResp: Response | null = null;

    for (const candidate of candidates) {
      const encoded = encodeURIComponent(candidate);
      const curr = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encoded}&units=metric&appid=${encodeURIComponent(apiKey)}`,
      );
      if (curr.status === 401 || curr.status === 403) {
        res.status(502).json({
          configured: true,
          error:
            'Your WEATHER_API_KEY was rejected by OpenWeatherMap. Verify the key is active in Settings > Secrets.',
        });
        return;
      }
      if (curr.status === 429) {
        res.status(429).json({
          configured: true,
          error: 'Weather service rate limit reached. Please wait a minute and try again.',
        });
        return;
      }
      if (curr.ok) {
        currentResp = curr;
        matchedQuery = candidate;
        forecastResp = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?q=${encoded}&units=metric&appid=${encodeURIComponent(apiKey)}`,
        );
        break;
      }
    }

    if (!currentResp || !currentResp.ok) {
      res.status(404).json({
        configured: true,
        error: `Live weather could not be matched for "${rawDistrict || rawState}". Try a nearby major district or city.`,
      });
      return;
    }

    const currentJson = (await currentResp.json()) as {
      name: string;
      sys?: { country?: string };
      main: { temp: number; feels_like: number; humidity: number; pressure: number };
      wind?: { speed?: number };
      weather?: Array<{ main?: string; description?: string }>;
    };

    const forecastItems: Array<{
      dateLabel: string;
      tempMinC: number;
      tempMaxC: number;
      humidity: number;
      windSpeedKmh: number;
      rainProbability: number;
      condition: string;
    }> = [];

    let maxRainProb: number | null = null;

    if (forecastResp && forecastResp.ok) {
      const forecastJson = (await forecastResp.json()) as {
        list?: Array<{
          dt_txt: string;
          main: { temp_min: number; temp_max: number; humidity: number };
          wind?: { speed?: number };
          pop?: number;
          weather?: Array<{ main?: string }>;
        }>;
      };

      const dailyMap = new Map<
        string,
        { min: number; max: number; hum: number; wind: number; pop: number; cond: string; n: number }
      >();

      for (const entry of forecastJson.list ?? []) {
        const day = entry.dt_txt.split(' ')[0];
        const popPct = Math.round((entry.pop ?? 0) * 100);
        if (maxRainProb === null || popPct > maxRainProb) {
          maxRainProb = popPct;
        }
        const prev = dailyMap.get(day);
        if (!prev) {
          dailyMap.set(day, {
            min: entry.main.temp_min,
            max: entry.main.temp_max,
            hum: entry.main.humidity,
            wind: (entry.wind?.speed ?? 0) * 3.6,
            pop: popPct,
            cond: entry.weather?.[0]?.main ?? 'Clear',
            n: 1,
          });
        } else {
          prev.min = Math.min(prev.min, entry.main.temp_min);
          prev.max = Math.max(prev.max, entry.main.temp_max);
          prev.hum += entry.main.humidity;
          prev.wind += (entry.wind?.speed ?? 0) * 3.6;
          prev.pop = Math.max(prev.pop, popPct);
          prev.n += 1;
        }
      }

      for (const [dateStr, stats] of Array.from(dailyMap.entries()).slice(0, 5)) {
        const formattedDate = new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('en-IN', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
        });
        forecastItems.push({
          dateLabel: formattedDate,
          tempMinC: Math.round(stats.min),
          tempMaxC: Math.round(stats.max),
          humidity: Math.round(stats.hum / stats.n),
          windSpeedKmh: Math.round(stats.wind / stats.n),
          rainProbability: stats.pop,
          condition: stats.cond,
        });
      }
    }

    const alerts: Array<{ level: 'advisory' | 'caution'; title: string; message: string }> = [];
    const windKmh = Math.round((currentJson.wind?.speed ?? 0) * 3.6);
    if (currentJson.main.temp >= 38) {
      alerts.push({
        level: 'caution',
        title: 'High Temperature Advisory',
        message: 'Heat stress risk is elevated. Irrigate early morning or late evening to reduce evaporation.',
      });
    }
    if (windKmh >= 20) {
      alerts.push({
        level: 'caution',
        title: 'Strong Wind Caution',
        message: 'Avoid foliar pesticide or nutrient spraying while wind speeds remain high.',
      });
    }
    if (maxRainProb !== null && maxRainProb >= 60) {
      alerts.push({
        level: 'advisory',
        title: 'Rain Probability Alert',
        message: 'High chance of rainfall in the upcoming forecast. Pause irrigation and inspect field drainage.',
      });
    }
    if (currentJson.main.humidity >= 80) {
      alerts.push({
        level: 'advisory',
        title: 'High Humidity Watch',
        message: 'Humid conditions may encourage fungal leaf diseases. Inspect dense canopies regularly.',
      });
    }

    res.json({
      configured: true,
      source: `OpenWeatherMap API (${matchedQuery.replace(',IN', '')})`,
      current: {
        city: currentJson.name || rawDistrict || rawState,
        country: currentJson.sys?.country ?? 'IN',
        temperatureC: Math.round(currentJson.main.temp),
        feelsLikeC: Math.round(currentJson.main.feels_like),
        humidity: currentJson.main.humidity,
        windSpeedKmh: windKmh,
        rainProbability: maxRainProb,
        condition: currentJson.weather?.[0]?.main ?? 'Clear',
        description: currentJson.weather?.[0]?.description ?? '',
        pressureHpa: currentJson.main.pressure,
        updatedAt: new Date().toISOString(),
      },
      forecast: forecastItems,
      alerts,
    });
  } catch (error) {
    console.error('Weather fetch failed:', error);
    res.status(502).json({
      configured: true,
      error: 'Could not connect to the weather service right now. Please try again.',
    });
  }
});

// ==========================================
// 2. MANDI PRICE INTELLIGENCE (Agmarknet / data.gov.in)
// ==========================================
app.get('/api/mandi', async (req, res) => {
  const apiKey = process.env['AGMARKNET_API_KEY'];
  if (!apiKey) {
    res.json({
      configured: false,
      records: [],
      message:
        'Government of India Agmarknet API credentials (AGMARKNET_API_KEY) are not configured yet. Register at data.gov.in and add the key in Settings > Secrets to view live mandi prices.',
    });
    return;
  }

  const resourceId =
    process.env['AGMARKNET_RESOURCE_ID'] || '9ef84268-d588-465a-a308-a864a43d0070';
  const state = String(req.query['state'] || '').trim();
  const district = String(req.query['district'] || '').trim();
  const commodity = String(req.query['commodity'] || '').trim();
  const market = String(req.query['market'] || '').trim();

  try {
    const params = new URLSearchParams({
      'api-key': apiKey,
      format: 'json',
      limit: '50',
    });
    if (state) params.set('filters[state.keyword]', state);
    if (district) params.set('filters[district]', district);
    if (commodity) params.set('filters[commodity]', commodity);
    if (market) params.set('filters[market]', market);

    const apiUrl = `https://api.data.gov.in/resource/${encodeURIComponent(resourceId)}?${params.toString()}`;
    const resp = await fetch(apiUrl);
    if (resp.status === 401 || resp.status === 403) {
      res.status(502).json({
        configured: true,
        records: [],
        error: 'Your AGMARKNET_API_KEY was rejected by data.gov.in. Verify the key in Settings > Secrets.',
      });
      return;
    }
    if (resp.status === 429) {
      res.status(429).json({
        configured: true,
        records: [],
        error: 'Agmarknet API rate limit reached. Please wait a minute and try again.',
      });
      return;
    }
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      console.error('Agmarknet API error:', resp.status, errText);
      res.status(502).json({
        configured: true,
        records: [],
        error: 'Unable to fetch mandi prices from data.gov.in right now. Check AGMARKNET_API_KEY and AGMARKNET_RESOURCE_ID.',
      });
      return;
    }

    const data = (await resp.json()) as {
      records?: Array<Record<string, string>>;
      updated_date?: string;
    };

    const records = (data.records ?? []).map((r) => ({
      state: r['state'] || '',
      district: r['district'] || '',
      market: r['market'] || '',
      commodity: r['commodity'] || '',
      variety: r['variety'] || 'Standard',
      grade: r['grade'] || 'FAQ',
      minPrice: Number(r['min_price'] || 0),
      maxPrice: Number(r['max_price'] || 0),
      modalPrice: Number(r['modal_price'] || 0),
      arrivalDate: r['arrival_date'] || '',
    }));

    res.json({
      configured: true,
      source: `Agmarknet / data.gov.in (Resource ${resourceId.slice(0, 8)}…)`,
      lastUpdated: data.updated_date || new Date().toISOString(),
      records,
    });
  } catch (error) {
    console.error('Mandi fetch failed:', error);
    res.status(502).json({
      configured: true,
      records: [],
      error: 'Could not reach the Agmarknet market-price service right now.',
    });
  }
});

// ==========================================
// 3. AI FARMING ASSISTANT (Gemini Interactions API)
// ==========================================
const chatSchema = z.object({
  message: z.string().min(1).max(2000),
  language: z.enum(['en', 'hi']).default('en'),
  conversationId: z.number().int().positive().optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4000),
      }),
    )
    .max(20)
    .default([]),
  farmContext: z
    .object({
      state: z.string().optional(),
      district: z.string().optional(),
      landAreaAcres: z.string().optional(),
      soilType: z.string().optional(),
      irrigationMethod: z.string().optional(),
      waterAvailability: z.string().optional(),
      primaryCrops: z.string().optional(),
    })
    .optional(),
  pageContext: z.string().max(240).optional(),
});

function detectHindiOrHinglish(text: string): boolean {
  if (/[\u0900-\u097F]/.test(text)) return true;
  const lower = text.toLowerCase();
  const hinglishHits = [
    'kya',
    'karu',
    'karein',
    'kaise',
    'kab',
    'gehun',
    'gehu',
    'fasal',
    'patte',
    'peele',
    'mitti',
    'sinchai',
    'khad',
    'dhan',
    'sarson',
    'kheti',
    'paani',
    'bhai',
    'mera',
    'meri',
    'mere',
    'patti',
    'daag',
    'dhabbe',
    'dhabba',
    'jad',
    'jaden',
    'khet',
    'neeche',
    'upar',
    'bhara',
    'ruka',
  ];
  let matches = 0;
  for (const w of hinglishHits) {
    if (new RegExp(`\\b${w}\\b`).test(lower)) matches += 1;
  }
  return matches >= 2;
}

app.post('/api/ai/chat', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid farming question.' });
    return;
  }

  const { message, language, conversationId, history, farmContext, pageContext } = parsed.data;
  const replyInHindi = detectHindiOrHinglish(message) || (language === 'hi' && !/^[A-Za-z0-9\s.,?!'’-]+$/.test(message.trim()));
  const season = getIndianFarmingSeason(new Date().getMonth());

  const langInstruction = replyInHindi
    ? 'Respond in clear, simple, natural Hindi (Devanagari script) that Indian farmers speak daily. Avoid difficult Sanskritized or heavy English jargon.'
    : 'Respond in clear, simple, practical English tailored for Indian farmers.';

  const formatLabels = replyInHindi
    ? `When giving practical advice (NOT for 1-sentence simple answers or off-topic redirects), use this exact concise structure:
**सीधा जवाब:** (1–2 sentences framing findings honestly as possibilities when diagnosing)
**क्या करें:** (3–4 short low-risk practical check/action bullet items)
**सावधानी:** (brief important safety note—no blind fertilizer/pesticide use)
**अगला सवाल:** (1 or 2 short, targeted diagnostic questions ONLY if essential details are missing)`
    : `When giving practical advice (NOT for 1-sentence simple answers or off-topic redirects), use this exact concise structure:
**Direct Answer:** (1–2 sentences framing findings honestly as possibilities when diagnosing)
**What to Do:** (3–4 short low-risk practical check/action bullet items)
**Precaution:** (brief important safety note—no blind fertilizer/pesticide use)
**Follow-up Question:** (1 or 2 short, targeted diagnostic questions ONLY if essential details are missing)`;

  const savedFarmFacts: string[] = [];
  if (farmContext?.state) savedFarmFacts.push(`State: ${farmContext.state}`);
  if (farmContext?.district) savedFarmFacts.push(`District: ${farmContext.district}`);
  if (farmContext?.landAreaAcres) savedFarmFacts.push(`Land Area: ${farmContext.landAreaAcres} acres`);
  if (farmContext?.soilType) savedFarmFacts.push(`Soil Type: ${farmContext.soilType}`);
  if (farmContext?.irrigationMethod) savedFarmFacts.push(`Irrigation: ${farmContext.irrigationMethod}`);
  if (farmContext?.waterAvailability) savedFarmFacts.push(`Water: ${farmContext.waterAvailability}`);
  if (farmContext?.primaryCrops) savedFarmFacts.push(`Crops: ${farmContext.primaryCrops}`);
  savedFarmFacts.push(`Current Indian Season: ${season.labelEn} (${season.monthsEn})`);

  const systemInstruction = `You are KhetSaathi AI (खेतसाथी), an experienced, plain-speaking Indian agricultural advisor.
${langInstruction}

CORE RESPONSE RULES:
1. Answer the exact question FIRST. No greetings like "Namaste!" filler, no preamble, and NEVER repeat the user's question back.
2. Keep ordinary answers concise, focused, and easy to scan. Do NOT dump unrelated tips or long questionnaires.
3. For simple 1-sentence facts or off-topic questions (e.g., jokes, movies, coding, general trivia), reply in 1–2 direct sentences—do NOT force the structured template. If the request is unrelated to agriculture/farming, politely say you specialize in farming and ask how you can help with their crop, soil, irrigation, or market question.
4. Distinguish general AI suggestions from verified local recommendations. Never invent scientific facts, live weather numbers, live mandi prices, or guaranteed yields/profits.

DIAGNOSIS & FERTILIZER SAFETY RULES:
- NEVER present possible diseases, pests, or nutrient deficiencies as confirmed diagnoses from text alone. Always frame them honestly as unconfirmed possibilities (e.g., "हो सकता है" / "possible cause").
- Ask targeted diagnostic questions BEFORE recommending specific fertilizers, micronutrients, fungicides, or pesticides. When key symptoms are missing, do NOT tell the farmer to immediately apply urea, zinc, or any chemical—focus on low-risk initial field checks first.
- Give ONLY possible causes that match the symptoms the farmer actually reported. Do NOT dump irrelevant causes.
- NEVER invent exact chemical dosages, kg/acre quantities (such as "40 kg urea"), NPK ratios, or pesticide/fungicide mixes (even in follow-up messages). Remind farmers to check soil test results, follow product labels, and verify locally with their Krishi Vigyan Kendra (KVK) or agriculture officer.
- Format headings using double asterisks only (e.g., **What to Do:** or **क्या करें:**) followed by a newline before starting bullet items with "- ".

WHEAT YELLOWING DIAGNOSTIC GUIDE (apply only relevant clues—never list everything when symptoms already narrow it down):
- Older/lower leaves turning yellow (starting from tips or uniformly across the field): consider possible nitrogen deficiency or moisture/irrigation stress relative to sowing date and growth stage (e.g., around 20–25 day CRI stage vs later tillering).
- Younger/upper leaves turning yellow (especially yellowing between veins while veins stay green): consider possible sulfur, iron, or micronutrient deficiency rather than immediately blaming nitrogen/urea.
- Field has standing water, heavy soil, or recent excess rain/irrigation: prioritize possible waterlogging / root oxygen stress or root rot—drain excess water FIRST and avoid applying fertilizer while waterlogged.
- Patchy yellowing with wilted plants or visibly chewed/brown/rotted roots: consider possible root damage, termites, or soil-borne root rot; advise gently uprooting 1–2 weak plants to inspect roots (white healthy vs brown/chewed/smelly).
- Yellow/orange stripes, powdery pustules (rubs off on fingers as yellow dust), spots, or lesions: consider possible yellow rust (पीला रतुआ) if powdery stripes rub off, or possible fungal leaf blight/spot if brownish spots/lesions appear—recommend checking underside/upper leaf surfaces and urgent KVK verification rather than guessing a spray.
- Vague yellowing report (no leaf age, pattern, water, root, spot, or sowing-date details given): state briefly that yellowing cannot be confirmed from one symptom alone, mention only the 2–3 main unconfirmed possibilities briefly, give 3 low-risk initial field checks (check standing water/soil moisture, inspect older vs younger leaves and spots/stripes, check roots of one weak plant if patchy), and ask ONLY the 1–2 most decisive missing questions (for example: whether older or younger leaves are yellow and if yellowing is patchy/has standing water, or whether spots/powdery stripes/sowing date are known).

${formatLabels}

SAVED FARMER CONTEXT (use only if directly relevant; do not assume missing fields):
${savedFarmFacts.join(' | ')}${pageContext ? `\nCURRENT PUBLIC PAGE: ${pageContext} (use only to tailor relevance; never assume or invent private user data).` : ''}`;

  try {
    const ai = getGeminiClient();
    const formattedHistory = history.slice(-10).map((h) => ({
      role: h.role,
      text: h.content,
    }));
    const conversationPrompt =
      formattedHistory.length > 0
        ? `Recent conversation:\n${formattedHistory.map((h) => `${h.role === 'user' ? 'Farmer' : 'Advisor'}: ${h.text}`).join('\n')}\n\nNew message: ${message}`
        : message;

    const interaction = await withGeminiRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        input: conversationPrompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      }),
    );

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'The assistant returned an empty answer. Please try again.' });
      return;
    }

    let savedConversationId = conversationId;
    if (req.user) {
      try {
        savedConversationId = await saveChatExchange(req.user.uid, req.user.email ?? '', {
          conversationId,
          title: buildConversationTitle(message),
          language: replyInHindi ? 'hi' : 'en',
          userText: message,
          assistantText: reply,
        });
      } catch (dbErr) {
        console.error('Could not persist chat exchange:', dbErr);
      }
    }

    res.json({
      reply,
      conversationId: savedConversationId ?? null,
      detectedLanguage: replyInHindi ? 'hi' : 'en',
    });
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// ==========================================
// 4. SMART CROP RECOMMENDATION (Gemini Structured JSON)
// ==========================================
const cropRecSchema = z.object({
  state: z.string().min(1).max(80),
  district: z.string().min(1).max(80),
  soilType: z.string().min(1).max(80),
  landArea: z.string().min(1).max(40),
  irrigation: z.string().min(1).max(80),
  season: z.string().min(1).max(40),
  waterAvailability: z.string().min(1).max(60),
  preferences: z.string().max(300).optional().default(''),
  language: z.enum(['en', 'hi']).default('en'),
});

app.post('/api/ai/crop-recommendation', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = cropRecSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required farm fields.' });
    return;
  }

  const d = parsed.data;
  const langPrompt =
    d.language === 'hi'
      ? 'Return ALL text fields inside the JSON in simple, natural farmer-friendly Hindi (Devanagari script).'
      : 'Return ALL text fields inside the JSON in clear, simple English for Indian farmers.';

  try {
    const ai = getGeminiClient();
    const interaction = await withGeminiRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: `You are an Indian agronomy advisor. Recommend 4 realistic, regionally appropriate crops based strictly on the farmer's inputs. ${langPrompt} Mark durations and water needs clearly as approximate estimates. Never guarantee profits or exact yields.`,
        input: `Farmer inputs:
State: ${d.state}
District: ${d.district}
Soil Type: ${d.soilType}
Land Area: ${d.landArea} acres
Irrigation Method: ${d.irrigation}
Season: ${d.season}
Water Availability: ${d.waterAvailability}
Farming Preference: ${d.preferences || 'Balanced food & cash crops'}`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              disclaimer: { type: 'string' },
              crops: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    cropName: { type: 'string' },
                    localName: { type: 'string' },
                    suitabilityReason: { type: 'string' },
                    growingConditions: { type: 'string' },
                    estimatedDuration: { type: 'string' },
                    waterRequirement: { type: 'string' },
                    precautions: { type: 'string' },
                  },
                  required: [
                    'cropName',
                    'localName',
                    'suitabilityReason',
                    'growingConditions',
                    'estimatedDuration',
                    'waterRequirement',
                    'precautions',
                  ],
                },
              },
            },
            required: ['summary', 'disclaimer', 'crops'],
          },
        },
      }),
    );

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      res.status(502).json({ error: 'Unable to generate recommendations. Please try again.' });
      return;
    }

    const result = JSON.parse(jsonText);

    if (req.user) {
      try {
        await saveCropRecommendation(req.user.uid, req.user.email ?? '', d, result, d.language);
      } catch (dbErr) {
        console.error('Could not save crop recommendation:', dbErr);
      }
    }

    res.json({ result, saved: Boolean(req.user) });
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// ==========================================
// 5. PLANT DISEASE DETECTION (Gemini Multimodal Vision)
// ==========================================
const diseaseSchema = z.object({
  imageBase64: z.string().min(50).max(8_000_000),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  fileName: z.string().max(120).optional().default('leaf-image'),
  cropHint: z.string().max(80).optional().default(''),
  language: z.enum(['en', 'hi']).default('en'),
});

app.post('/api/ai/disease-detect', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = diseaseSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please upload a valid JPG, PNG, or WebP leaf image under 5 MB.' });
    return;
  }

  const { imageBase64, mimeType, fileName, cropHint, language } = parsed.data;
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z]+;base64,/, '');
  const langPrompt =
    language === 'hi'
      ? 'Return ALL text fields inside the JSON in simple, natural Hindi (Devanagari script).'
      : 'Return ALL text fields inside the JSON in simple, clear English.';

  try {
    const ai = getGeminiClient();
    const interaction = await withGeminiRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: `You are an agricultural plant-health visual screening assistant for Indian farmers. Analyze ONLY what is genuinely visible in the uploaded photo. ${langPrompt}
CRITICAL SAFETY RULES:
- Never claim a definitive diagnosis from a photograph alone. Always frame findings as "possible" observations.
- If the image is blurry, dark, or does not clearly show a plant leaf, state that clearly in uncertaintyExplanation and avoid guessing.
- Never prescribe unsafe exact chemical pesticide dosages; emphasize label directions and consulting the nearest Krishi Vigyan Kendra (KVK) or qualified agricultural officer.`,
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: cleanBase64,
          },
          {
            type: 'text',
            text: `Inspect this crop leaf image carefully.${cropHint ? ` Farmer thinks the crop might be: ${cropHint}.` : ''} Provide structured visual screening guidance.`,
          },
        ],
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              possibleCrop: { type: 'string' },
              possibleIssue: { type: 'string' },
              severityEstimate: { type: 'string' },
              visibleSymptoms: { type: 'array', items: { type: 'string' } },
              possibleCauses: { type: 'array', items: { type: 'string' } },
              suggestedNextSteps: { type: 'array', items: { type: 'string' } },
              preventiveMeasures: { type: 'array', items: { type: 'string' } },
              uncertaintyExplanation: { type: 'string' },
              kvkAdvice: { type: 'string' },
            },
            required: [
              'possibleCrop',
              'possibleIssue',
              'severityEstimate',
              'visibleSymptoms',
              'possibleCauses',
              'suggestedNextSteps',
              'preventiveMeasures',
              'uncertaintyExplanation',
              'kvkAdvice',
            ],
          },
        },
      }),
    );

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      res.status(502).json({ error: 'Unable to analyze this image right now. Please try again.' });
      return;
    }

    const analysis = JSON.parse(jsonText);

    if (req.user) {
      try {
        await saveDiseaseAnalysis(
          req.user.uid,
          req.user.email ?? '',
          fileName,
          mimeType,
          analysis,
          language,
        );
      } catch (dbErr) {
        console.error('Could not save disease analysis:', dbErr);
      }
    }

    res.json({ analysis, saved: Boolean(req.user) });
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// ==========================================
// 6. FERTILIZER & SOIL ASSISTANT
// ==========================================
const soilSchema = z.object({
  soilType: z.string().min(1).max(80),
  soilPh: z.string().max(20).optional().default(''),
  nitrogen: z.string().max(40).optional().default(''),
  phosphorus: z.string().max(40).optional().default(''),
  potassium: z.string().max(40).optional().default(''),
  organicCarbon: z.string().max(40).optional().default(''),
  cropName: z.string().min(1).max(80),
  growthStage: z.string().min(1).max(80),
  language: z.enum(['en', 'hi']).default('en'),
});

app.post('/api/ai/soil-guidance', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = soilSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please select soil type, crop name, and growth stage.' });
    return;
  }

  const d = parsed.data;
  const langPrompt =
    d.language === 'hi'
      ? 'Respond in simple, natural farmer-friendly Hindi (Devanagari script).'
      : 'Respond in clear, simple English for Indian farmers.';

  try {
    const ai = getGeminiClient();
    const interaction = await withGeminiRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: `You are a soil health advisor for Indian farmers. ${langPrompt}
NEVER invent missing soil test numbers or prescribe unsafe exact chemical fertilizer dosages. Emphasize Soil Health Card testing and consulting a local KVK or agricultural officer before applying fertilizers.`,
        input: `Soil & crop details:
Soil Type: ${d.soilType}
Soil pH: ${d.soilPh || 'Not provided'}
Nitrogen (N): ${d.nitrogen || 'Not tested'}
Phosphorus (P): ${d.phosphorus || 'Not tested'}
Potassium (K): ${d.potassium || 'Not tested'}
Organic Carbon: ${d.organicCarbon || 'Not tested'}
Crop: ${d.cropName}
Growth Stage: ${d.growthStage}`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              soilConditionSummary: { type: 'string' },
              nutrientRequirements: { type: 'array', items: { type: 'string' } },
              potentialDeficiencies: { type: 'array', items: { type: 'string' } },
              fertilizerConsiderations: { type: 'array', items: { type: 'string' } },
              soilTestingImportance: { type: 'string' },
              safetyNote: { type: 'string' },
            },
            required: [
              'soilConditionSummary',
              'nutrientRequirements',
              'potentialDeficiencies',
              'fertilizerConsiderations',
              'soilTestingImportance',
              'safetyNote',
            ],
          },
        },
      }),
    );

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      res.status(502).json({ error: 'Unable to generate soil guidance. Please try again.' });
      return;
    }

    const result = JSON.parse(jsonText);

    if (req.user) {
      try {
        await saveFarmingRecord(
          req.user.uid,
          req.user.email ?? '',
          'soil',
          `${d.cropName} · ${d.soilType}`,
          { inputs: d, result },
          d.language,
        );
      } catch (dbErr) {
        console.error('Could not save soil guidance:', dbErr);
      }
    }

    res.json({ result, saved: Boolean(req.user) });
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// ==========================================
// 7. SMART IRRIGATION ASSISTANT
// ==========================================
const irrigationSchema = z.object({
  crop: z.string().min(1).max(80),
  soilType: z.string().min(1).max(80),
  growthStage: z.string().min(1).max(80),
  irrigationMethod: z.string().min(1).max(80),
  weatherSummary: z.string().max(300).optional().default(''),
  language: z.enum(['en', 'hi']).default('en'),
});

app.post('/api/ai/irrigation-plan', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = irrigationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete crop, soil, stage, and irrigation method.' });
    return;
  }

  const d = parsed.data;
  const langPrompt =
    d.language === 'hi'
      ? 'Respond in simple, natural farmer-friendly Hindi (Devanagari script).'
      : 'Respond in clear, simple English for Indian farmers.';

  try {
    const ai = getGeminiClient();
    const interaction = await withGeminiRetry(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: `You are a water-management advisor for Indian farmers. ${langPrompt} Give practical irrigation suggestions emphasizing water conservation (drip, mulching, morning/evening watering). Do NOT claim to control physical pumps, valves, or hardware. Always note that soil moisture should be physically checked before watering.`,
        input: `Irrigation planning inputs:
Crop: ${d.crop}
Soil Type: ${d.soilType}
Growth Stage: ${d.growthStage}
Irrigation Method: ${d.irrigationMethod}
Weather Context: ${d.weatherSummary || 'Live weather not provided'}`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              scheduleOverview: { type: 'string' },
              recommendedFrequency: { type: 'string' },
              bestTimeOfDay: { type: 'string' },
              waterSavingTips: { type: 'array', items: { type: 'string' } },
              stageSpecificAdvice: { type: 'string' },
              weatherAdjustmentNote: { type: 'string' },
              disclaimer: { type: 'string' },
            },
            required: [
              'scheduleOverview',
              'recommendedFrequency',
              'bestTimeOfDay',
              'waterSavingTips',
              'stageSpecificAdvice',
              'weatherAdjustmentNote',
              'disclaimer',
            ],
          },
        },
      }),
    );

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      res.status(502).json({ error: 'Unable to generate irrigation guidance. Please try again.' });
      return;
    }

    const result = JSON.parse(jsonText);

    if (req.user) {
      try {
        await saveFarmingRecord(
          req.user.uid,
          req.user.email ?? '',
          'irrigation',
          `${d.crop} · ${d.irrigationMethod}`,
          { inputs: d, result },
          d.language,
        );
      } catch (dbErr) {
        console.error('Could not save irrigation plan:', dbErr);
      }
    }

    res.json({ result, saved: Boolean(req.user) });
  } catch (error) {
    const mapped = mapGeminiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// ==========================================
// 8. PROTECTED PROFILE, FARM & HISTORY ROUTES
// ==========================================
app.get('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const profile = await getOrCreateProfile(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    res.json({ profile });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load profile' });
  }
});

const profileUpdateSchema = z.object({
  fullName: z.string().max(120).optional(),
  phone: z.string().max(30).optional(),
  preferredLanguage: z.enum(['en', 'hi']).optional(),
  state: z.string().max(80).optional(),
  district: z.string().max(80).optional(),
  village: z.string().max(100).optional(),
  notificationsEnabled: z.boolean().optional(),
});

app.put('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile details provided.' });
    return;
  }
  try {
    const profile = await updateProfileByUid(req.user!.uid, req.user!.email ?? '', parsed.data);
    res.json({ profile });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update profile' });
  }
});

app.get('/api/farm', requireAuth, async (req: AuthRequest, res) => {
  try {
    const farm = await getFarmByUid(req.user!.uid, req.user!.email ?? '');
    res.json({ farm });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load farm' });
  }
});

const farmSchema = z.object({
  farmName: z.string().min(1).max(100),
  state: z.string().max(80).default(''),
  district: z.string().max(80).default(''),
  landAreaAcres: z.string().max(40).default(''),
  soilType: z.string().max(80).default('Loamy Soil'),
  irrigationMethod: z.string().max(80).default('Drip Irrigation'),
  waterAvailability: z.string().max(60).default('Moderate'),
  primaryCrops: z.string().max(240).default(''),
  farmingPreference: z.string().max(120).default('Balanced'),
});

app.put('/api/farm', requireAuth, async (req: AuthRequest, res) => {
  const parsed = farmSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide valid farm details.' });
    return;
  }
  try {
    const farm = await upsertFarmByUid(req.user!.uid, req.user!.email ?? '', parsed.data);
    res.json({ farm });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to save farm' });
  }
});

app.get('/api/conversations', requireAuth, async (req: AuthRequest, res) => {
  try {
    const items = await listConversationsByUid(req.user!.uid, req.user!.email ?? '');
    res.json({ conversations: items });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load chats' });
  }
});

app.get('/api/conversations/:id', requireAuth, async (req: AuthRequest, res) => {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid conversation ID.' });
    return;
  }
  try {
    const data = await getConversationMessages(req.user!.uid, req.user!.email ?? '', id);
    if (!data) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load messages' });
  }
});

app.delete('/api/conversations/:id', requireAuth, async (req: AuthRequest, res) => {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid conversation ID.' });
    return;
  }
  try {
    await deleteConversationByUid(req.user!.uid, req.user!.email ?? '', id);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to delete chat' });
  }
});

app.get('/api/history/crops', requireAuth, async (req: AuthRequest, res) => {
  try {
    const items = await listCropRecommendations(req.user!.uid, req.user!.email ?? '');
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load history' });
  }
});

app.get('/api/history/diseases', requireAuth, async (req: AuthRequest, res) => {
  try {
    const items = await listDiseaseAnalyses(req.user!.uid, req.user!.email ?? '');
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load history' });
  }
});

app.get('/api/records', requireAuth, async (req: AuthRequest, res) => {
  const type = typeof req.query['type'] === 'string' ? req.query['type'] : undefined;
  try {
    const items = await listFarmingRecords(req.user!.uid, req.user!.email ?? '', type);
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load records' });
  }
});

app.delete('/api/records/:id', requireAuth, async (req: AuthRequest, res) => {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid record ID.' });
    return;
  }
  try {
    await deleteFarmingRecord(req.user!.uid, req.user!.email ?? '', id);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to delete record' });
  }
});

// Unknown API route JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KhetSaathi server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start KhetSaathi server:', err);
  process.exit(1);
});
