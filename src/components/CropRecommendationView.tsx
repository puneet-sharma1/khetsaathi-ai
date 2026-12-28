import React, { useEffect, useState } from 'react';
import { Loader2, Sprout } from 'lucide-react';
import {
  HERO_IMAGES,
  IRRIGATION_METHODS,
  SEASONS,
  SOIL_TYPES,
  WATER_AVAILABILITY_LEVELS,
} from '../data/indianAgri';
import { authFetch } from '../lib/firebase';
import { t, UI_TEXT } from '../i18n';
import type { CropRecommendationResult, FarmData, Language } from '../types';
import { LocationSelector } from './LocationSelector';
import { ResilientImage } from './ResilientImage';

interface CropRecommendationViewProps {
  language: Language;
  farm: FarmData | null;
  userSignedIn: boolean;
}

export const CropRecommendationView: React.FC<CropRecommendationViewProps> = ({
  language,
  farm,
  userSignedIn,
}) => {
  const [stateName, setStateName] = useState(farm?.state || '');
  const [district, setDistrict] = useState(farm?.district || '');
  const [soilType, setSoilType] = useState(farm?.soilType || SOIL_TYPES[3]);
  const [landArea, setLandArea] = useState(farm?.landAreaAcres || '2');
  const [irrigation, setIrrigation] = useState(farm?.irrigationMethod || IRRIGATION_METHODS[0]);
  const [season, setSeason] = useState(SEASONS[0].id);
  const [waterAvailability, setWaterAvailability] = useState(
    farm?.waterAvailability || WATER_AVAILABILITY_LEVELS[1],
  );
  const [preferences, setPreferences] = useState(farm?.farmingPreference || '');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CropRecommendationResult | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);
  const [history, setHistory] = useState<
    Array<{ id: number; inputsJson: string; resultsJson: string; createdAt: string }>
  >([]);

  useEffect(() => {
    if (farm?.state) setStateName((prev) => prev || farm.state);
    if (farm?.district) setDistrict((prev) => prev || farm.district);
  }, [farm?.state, farm?.district]);

  useEffect(() => {
    if (!userSignedIn) return;
    authFetch('/api/history/crops')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items) setHistory(d.items);
      })
      .catch(() => {});
  }, [userSignedIn, savedFlag]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!stateName.trim() || !district.trim()) {
      setError(
        language === 'hi'
          ? 'कृपया अपना राज्य और जिला दोनों चुनें।'
          : 'Please select both your State/UT and District.',
      );
      return;
    }
    if (!landArea || Number(landArea) <= 0) {
      setError(
        language === 'hi'
          ? 'कृपया सही जमीन क्षेत्रफल (एकड़ में) दर्ज करें।'
          : 'Please enter a valid land area in acres.',
      );
      return;
    }

    setLoading(true);
    setSavedFlag(false);
    try {
      const resp = await authFetch('/api/ai/crop-recommendation', {
        method: 'POST',
        body: JSON.stringify({
          state: stateName,
          district,
          soilType,
          landArea,
          irrigation,
          season,
          waterAvailability,
          preferences,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not generate crop recommendations.');
      }
      setResult(data.result);
      setSavedFlag(Boolean(data.saved));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate recommendations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Intro Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 overflow-hidden">
        <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto">
          <ResilientImage
            src={HERO_IMAGES.mustard}
            alt="Vibrant mustard and wheat crops growing across Indian farmland"
            fallbackTitle="Smart Crop Recommendation"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-[#102D1C]">
            {language === 'hi' ? 'स्मार्ट फसल सुझाव प्रणाली' : 'Smart Crop Recommendation'}
          </h2>
          <p className="mt-2 text-sm text-[#183D27]/80 leading-relaxed">
            {language === 'hi'
              ? 'अपनी जमीन, मिट्टी, पानी और मौसम के आधार पर उपयुक्त फसलों, अनुमानित अवधि और सावधानियों की जानकारी प्राप्त करें।'
              : 'Get structured, regionally grounded crop suggestions based on your soil, land area, irrigation setup, and growing season.'}
          </p>
          <p className="mt-3 text-xs text-[#75563B]">{t(UI_TEXT.common.estimatedNote, language)}</p>
        </div>
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <LocationSelector
            language={language}
            stateValue={stateName}
            districtValue={district}
            onStateChange={setStateName}
            onDistrictChange={setDistrict}
            idPrefix="crop"
            showSourceHint
          />

          <div>
            <label htmlFor="crop-soil" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'मिट्टी का प्रकार' : 'Soil Type'}
            </label>
            <select
              id="crop-soil"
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
            <label htmlFor="crop-area" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'जमीन क्षेत्रफल (एकड़)' : 'Land Area (acres)'}
            </label>
            <input
              id="crop-area"
              type="number"
              step="0.1"
              min="0.1"
              value={landArea}
              onChange={(e) => setLandArea(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="crop-season" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'सीजन' : 'Season'}
            </label>
            <select
              id="crop-season"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            >
              {SEASONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {language === 'hi' ? s.hi : s.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="crop-irrigation" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'सिंचाई साधन' : 'Irrigation Availability'}
            </label>
            <select
              id="crop-irrigation"
              value={irrigation}
              onChange={(e) => setIrrigation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            >
              {IRRIGATION_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="crop-water" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'पानी की उपलब्धता' : 'Water Availability'}
            </label>
            <select
              id="crop-water"
              value={waterAvailability}
              onChange={(e) => setWaterAvailability(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            >
              {WATER_AVAILABILITY_LEVELS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="crop-pref" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'प्राथमिकता (वैकल्पिक)' : 'Preferences (optional)'}
            </label>
            <input
              id="crop-pref"
              type="text"
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
              placeholder={
                language === 'hi' ? 'उदा. कम पानी, दलहन, जैविक' : 'e.g. Low water, pulses, organic'
              }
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
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#183D27] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sprout className="w-4 h-4" />}
            <span>
              {loading
                ? language === 'hi'
                  ? 'सुझाव तैयार हो रहे हैं…'
                  : 'Generating Suggestions…'
                : language === 'hi'
                  ? 'फसल सुझाव पाएं'
                  : 'Get Crop Recommendations'}
            </span>
          </button>
          {savedFlag && (
            <span className="text-xs font-semibold text-[#39834B]">
              {language === 'hi' ? 'प्रोफाइल इतिहास में सहेजा गया' : 'Saved to your farm history'}
            </span>
          )}
        </div>
      </form>

      {/* Results */}
      {result && (
        <section className="space-y-5">
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6">
            <p className="text-xs font-semibold text-[#75563B] mb-1">
              {language === 'hi' ? 'अनुमानित कृषि विश्लेषण' : 'Estimated Agronomy Summary'}
            </p>
            <p className="text-sm text-[#102D1C] leading-relaxed">{result.summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {result.crops.map((crop, idx) => (
              <div
                key={idx}
                className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 space-y-3"
              >
                <div>
                  <p className="text-xs text-[#75563B]">
                    {language === 'hi' ? 'अनुमानित अवधि' : 'Estimated duration'}: {crop.estimatedDuration}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {crop.waterRequirement}
                  </p>
                  <h3 className="text-xl font-bold text-[#102D1C] mt-1">
                    {crop.cropName}
                    {crop.localName && crop.localName !== crop.cropName && (
                      <span className="text-base font-medium text-[#39834B] ml-2">
                        ({crop.localName})
                      </span>
                    )}
                  </h3>
                </div>
                <p className="text-sm text-[#183D27] leading-relaxed">{crop.suitabilityReason}</p>
                <div className="pt-2 border-t border-[#102D1C]/8 space-y-2 text-xs text-[#183D27]/85">
                  <p>
                    <span className="font-semibold text-[#102D1C]">
                      {language === 'hi' ? 'अनुकूल परिस्थितियाँ: ' : 'Suitable conditions: '}
                    </span>
                    {crop.growingConditions}
                  </p>
                  <p>
                    <span className="font-semibold text-[#75563B]">
                      {language === 'hi' ? 'सावधानियाँ: ' : 'Precautions: '}
                    </span>
                    {crop.precautions}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-[#75563B] bg-[#FFFFFF] rounded-xl border border-[#102D1C]/10 px-4 py-3">
            {result.disclaimer}
          </p>
        </section>
      )}

      {/* Saved History */}
      {userSignedIn && history.length > 0 && (
        <section className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6">
          <h3 className="text-base font-bold text-[#102D1C] mb-4">
            {language === 'hi' ? 'सहेजे गए पिछले फसल सुझाव' : 'Saved Recommendation History'}
          </h3>
          <div className="divide-y divide-[#102D1C]/8">
            {history.slice(0, 6).map((item) => {
              let inputs: { district?: string; state?: string; season?: string } = {};
              try {
                inputs = JSON.parse(item.inputsJson);
              } catch {
                inputs = {};
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    try {
                      setResult(JSON.parse(item.resultsJson));
                    } catch {
                      // ignore corrupted entry
                    }
                  }}
                  className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-[#F7F5ED] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <span className="text-sm font-medium text-[#102D1C]">
                    {[inputs.district, inputs.state, inputs.season].filter(Boolean).join(' · ') ||
                      'Saved recommendation'}
                  </span>
                  <span className="text-xs text-[#75563B] tabular-nums shrink-0">
                    {new Date(item.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
