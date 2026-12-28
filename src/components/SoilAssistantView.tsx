import React, { useState } from 'react';
import { FlaskConical, Loader2 } from 'lucide-react';
import { COMMON_CROPS, GROWTH_STAGES, HERO_IMAGES, SOIL_TYPES } from '../data/indianAgri';
import { authFetch } from '../lib/firebase';
import type { FarmData, Language, SoilGuidanceResult } from '../types';
import { formatSoilPhLabel } from '../utils/validation';
import { ResilientImage } from './ResilientImage';

interface SoilAssistantViewProps {
  language: Language;
  farm: FarmData | null;
}

export const SoilAssistantView: React.FC<SoilAssistantViewProps> = ({ language, farm }) => {
  const [soilType, setSoilType] = useState(farm?.soilType || SOIL_TYPES[3]);
  const [soilPh, setSoilPh] = useState('');
  const [nitrogen, setNitrogen] = useState('');
  const [phosphorus, setPhosphorus] = useState('');
  const [potassium, setPotassium] = useState('');
  const [organicCarbon, setOrganicCarbon] = useState('');
  const [cropName, setCropName] = useState(COMMON_CROPS[0]);
  const [growthStage, setGrowthStage] = useState(GROWTH_STAGES[0]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SoilGuidanceResult | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const phClassification = formatSoilPhLabel(soilPh);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setSavedFlag(false);
    try {
      const resp = await authFetch('/api/ai/soil-guidance', {
        method: 'POST',
        body: JSON.stringify({
          soilType,
          soilPh,
          nitrogen,
          phosphorus,
          potassium,
          organicCarbon,
          cropName,
          growthStage,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to generate soil guidance.');
      }
      setResult(data.result);
      setSavedFlag(Boolean(data.saved));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate guidance right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 overflow-hidden items-stretch">
        <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto">
          <ResilientImage
            src={HERO_IMAGES.soil}
            alt="Rich fertile Indian agricultural soil with young seedling"
            fallbackTitle="Fertilizer & Soil Assistant"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-[#102D1C]">
            {language === 'hi' ? 'उर्वरक और मिट्टी स्वास्थ्य सहायक' : 'Fertilizer & Soil Assistant'}
          </h2>
          <p className="mt-2 text-sm text-[#183D27]/80 leading-relaxed">
            {language === 'hi'
              ? 'अपनी मिट्टी का प्रकार और ज्ञात जांच मान (यदि उपलब्ध हो) दर्ज करें। हम नकली जांच परिणाम नहीं बनाते और हमेशा मृदा स्वास्थ्य कार्ड की सलाह देते हैं।'
              : 'Enter your soil type, crop, growth stage, and any known lab values. We never invent missing soil test results or unsafe chemical dosages.'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="soil-type" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'मिट्टी का प्रकार' : 'Soil Type'}
            </label>
            <select
              id="soil-type"
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            >
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="soil-crop" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'फसल का नाम' : 'Crop Name'}
            </label>
            <select
              id="soil-crop"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            >
              {COMMON_CROPS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="soil-stage" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'फसल की अवस्था' : 'Growth Stage'}
            </label>
            <select
              id="soil-stage"
              value={growthStage}
              onChange={(e) => setGrowthStage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            >
              {GROWTH_STAGES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="soil-ph" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'मिट्टी pH (यदि ज्ञात हो)' : 'Soil pH (if known)'}
            </label>
            <input
              id="soil-ph"
              type="text"
              value={soilPh}
              onChange={(e) => setSoilPh(e.target.value)}
              placeholder="e.g. 6.8"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm tabular-nums"
            />
            <p className="text-[11px] text-[#75563B] mt-1">
              {language === 'hi' ? phClassification.labelHi : phClassification.labelEn}
            </p>
          </div>

          <div>
            <label htmlFor="soil-n" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'नाइट्रोजन (N) - वैकल्पिक' : 'Nitrogen (N) - optional'}
            </label>
            <input
              id="soil-n"
              type="text"
              value={nitrogen}
              onChange={(e) => setNitrogen(e.target.value)}
              placeholder="e.g. Low / 180 kg/ha"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            />
          </div>

          <div>
            <label htmlFor="soil-p" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'फास्फोरस (P) - वैकल्पिक' : 'Phosphorus (P) - optional'}
            </label>
            <input
              id="soil-p"
              type="text"
              value={phosphorus}
              onChange={(e) => setPhosphorus(e.target.value)}
              placeholder="e.g. Medium"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            />
          </div>

          <div>
            <label htmlFor="soil-k" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'पोटाश (K) - वैकल्पिक' : 'Potassium (K) - optional'}
            </label>
            <input
              id="soil-k"
              type="text"
              value={potassium}
              onChange={(e) => setPotassium(e.target.value)}
              placeholder="e.g. Medium"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            />
          </div>

          <div>
            <label htmlFor="soil-oc" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'जैविक कार्बन - वैकल्पिक' : 'Organic Carbon - optional'}
            </label>
            <input
              id="soil-oc"
              type="text"
              value={organicCarbon}
              onChange={(e) => setOrganicCarbon(e.target.value)}
              placeholder="e.g. 0.5%"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            />
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#183D27] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FlaskConical className="w-4 h-4" />}
            <span>
              {loading
                ? language === 'hi'
                  ? 'मार्गदर्शन तैयार हो रहा है…'
                  : 'Preparing Soil Guidance…'
                : language === 'hi'
                  ? 'मिट्टी एवं उर्वरक सलाह पाएं'
                  : 'Generate Soil Guidance'}
            </span>
          </button>
          {savedFlag && (
            <span className="text-xs font-semibold text-[#39834B]">
              {language === 'hi' ? 'रिकॉर्ड सहेजा गया' : 'Saved to farm records'}
            </span>
          )}
        </div>
      </form>

      {result && (
        <section className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold text-[#75563B] mb-1">
              {language === 'hi' ? 'मिट्टी की स्थिति का सारांश' : 'Soil Condition Overview'}
            </p>
            <p className="text-sm text-[#102D1C] leading-relaxed">{result.soilConditionSummary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-bold text-[#102D1C] mb-2">
                {language === 'hi' ? 'पोषक तत्व आवश्यकताएं' : 'Nutrient Requirements'}
              </h3>
              <ul className="space-y-1.5 text-sm text-[#183D27] list-disc pl-5">
                {result.nutrientRequirements.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#102D1C] mb-2">
                {language === 'hi' ? 'संभावित कमियां' : 'Potential Deficiencies'}
              </h3>
              <ul className="space-y-1.5 text-sm text-[#183D27] list-disc pl-5">
                {result.potentialDeficiencies.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#102D1C] mb-2">
                {language === 'hi' ? 'उर्वरक संबंधी बातें' : 'Fertilizer Considerations'}
              </h3>
              <ul className="space-y-1.5 text-sm text-[#183D27] list-disc pl-5">
                {result.fertilizerConsiderations.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-[#102D1C]/10 space-y-2 text-xs text-[#75563B]">
            <p>
              <span className="font-semibold text-[#102D1C]">
                {language === 'hi' ? 'मिट्टी जांच क्यों जरूरी है: ' : 'Why soil testing matters: '}
              </span>
              {result.soilTestingImportance}
            </p>
            <p>{result.safetyNote}</p>
          </div>
        </section>
      )}
    </div>
  );
};
