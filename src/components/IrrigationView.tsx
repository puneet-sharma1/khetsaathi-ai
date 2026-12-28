import React, { useState } from 'react';
import { Droplets, Loader2 } from 'lucide-react';
import {
  COMMON_CROPS,
  GROWTH_STAGES,
  HERO_IMAGES,
  IRRIGATION_METHODS,
  SOIL_TYPES,
} from '../data/indianAgri';
import { authFetch } from '../lib/firebase';
import type { FarmData, IrrigationPlanResult, Language, WeatherResponse } from '../types';
import { ResilientImage } from './ResilientImage';

interface IrrigationViewProps {
  language: Language;
  farm: FarmData | null;
  weather: WeatherResponse | null;
}

export const IrrigationView: React.FC<IrrigationViewProps> = ({ language, farm, weather }) => {
  const [crop, setCrop] = useState(COMMON_CROPS[0]);
  const [soilType, setSoilType] = useState(farm?.soilType || SOIL_TYPES[3]);
  const [growthStage, setGrowthStage] = useState(GROWTH_STAGES[2]);
  const [irrigationMethod, setIrrigationMethod] = useState(
    farm?.irrigationMethod || IRRIGATION_METHODS[0],
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IrrigationPlanResult | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const weatherSummary =
    weather?.configured && weather.current
      ? `${weather.current.city}: ${weather.current.temperatureC}°C, humidity ${weather.current.humidity}%, rain probability ${weather.current.rainProbability ?? 'unknown'}%`
      : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setSavedFlag(false);
    try {
      const resp = await authFetch('/api/ai/irrigation-plan', {
        method: 'POST',
        body: JSON.stringify({
          crop,
          soilType,
          growthStage,
          irrigationMethod,
          weatherSummary,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to generate irrigation suggestions.');
      }
      setResult(data.result);
      setSavedFlag(Boolean(data.saved));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate irrigation guidance.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 overflow-hidden items-stretch">
        <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto">
          <ResilientImage
            src={HERO_IMAGES.irrigation}
            alt="Drip irrigation lines gently watering vegetable rows on an Indian farm"
            fallbackTitle="Smart Irrigation"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-[#102D1C]">
            {language === 'hi' ? 'स्मार्ट सिंचाई एवं जल प्रबंधन' : 'Smart Irrigation Guidance'}
          </h2>
          <p className="mt-2 text-sm text-[#183D27]/80 leading-relaxed">
            {language === 'hi'
              ? 'फसल, मिट्टी और सिंचाई पद्धति के आधार पर पानी बचाने और सही समय पर सिंचाई करने के सुझाव प्राप्त करें। यह उपकरण केवल सलाह देता है, किसी मोटर या वाल्व को नियंत्रित नहीं करता।'
              : 'Plan efficient watering intervals and water-saving practices based on your crop, soil, and irrigation method. This assistant offers advisory guidance only—it does not control farm pumps or hardware.'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="irr-crop" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'फसल' : 'Crop'}
            </label>
            <select
              id="irr-crop"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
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
            <label htmlFor="irr-soil" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'मिट्टी का प्रकार' : 'Soil Type'}
            </label>
            <select
              id="irr-soil"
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
            <label htmlFor="irr-stage" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'फसल की अवस्था' : 'Growth Stage'}
            </label>
            <select
              id="irr-stage"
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
            <label htmlFor="irr-method" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'सिंचाई पद्धति' : 'Irrigation Method'}
            </label>
            <select
              id="irr-method"
              value={irrigationMethod}
              onChange={(e) => setIrrigationMethod(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            >
              {IRRIGATION_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-xs text-[#75563B]">
          {weatherSummary
            ? `${language === 'hi' ? 'शामिल लाइव मौसम: ' : 'Using live weather: '}${weatherSummary}`
            : language === 'hi'
              ? 'लाइव मौसम अभी उपलब्ध नहीं है — सामान्य मौसमी अनुमान पर आधारित सुझाव मिलेंगे।'
              : 'Live weather not loaded — guidance will be based on crop, soil, and irrigation method.'}
        </p>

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
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Droplets className="w-4 h-4" />}
            <span>
              {loading
                ? language === 'hi'
                  ? 'सिंचाई योजना बन रही है…'
                  : 'Creating Irrigation Plan…'
                : language === 'hi'
                  ? 'सिंचाई सुझाव पाएं'
                  : 'Get Irrigation Suggestions'}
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-5 border-b border-[#102D1C]/10">
            <div>
              <p className="text-xs font-semibold text-[#75563B]">
                {language === 'hi' ? 'अनुमानित सिंचाई अंतराल' : 'Suggested Frequency'}
              </p>
              <p className="text-lg font-bold text-[#102D1C] mt-1">{result.recommendedFrequency}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#75563B]">
                {language === 'hi' ? 'सिंचाई का सही समय' : 'Best Time of Day'}
              </p>
              <p className="text-lg font-bold text-[#102D1C] mt-1">{result.bestTimeOfDay}</p>
            </div>
          </div>

          <p className="text-sm text-[#102D1C] leading-relaxed">{result.scheduleOverview}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-bold text-[#102D1C] mb-2">
                {language === 'hi' ? 'पानी बचाने के उपाय' : 'Water-Saving Practices'}
              </h3>
              <ul className="space-y-1.5 text-sm text-[#183D27] list-disc pl-5">
                {result.waterSavingTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-3 text-sm text-[#183D27]">
              <div>
                <h3 className="font-bold text-[#102D1C] mb-1">
                  {language === 'hi' ? 'अवस्था-विशेष सलाह' : 'Stage-Specific Advice'}
                </h3>
                <p className="leading-relaxed">{result.stageSpecificAdvice}</p>
              </div>
              <div>
                <h3 className="font-bold text-[#102D1C] mb-1">
                  {language === 'hi' ? 'मौसम के अनुसार समायोजन' : 'Weather Note'}
                </h3>
                <p className="leading-relaxed">{result.weatherAdjustmentNote}</p>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#75563B] pt-3 border-t border-[#102D1C]/8">
            {result.disclaimer}
          </p>
        </section>
      )}
    </div>
  );
};
