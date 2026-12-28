import React, { useEffect, useState } from 'react';
import { CloudRain, CloudSun, Droplets, Loader2, MapPin, Search, Wind } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { FarmData, Language, WeatherResponse } from '../types';
import { LocationSelector } from './LocationSelector';

interface WeatherViewProps {
  language: Language;
  farm: FarmData | null;
  weather: WeatherResponse | null;
  onWeatherFetched: (data: WeatherResponse) => void;
}

export const WeatherView: React.FC<WeatherViewProps> = ({
  language,
  farm,
  weather,
  onWeatherFetched,
}) => {
  const [stateName, setStateName] = useState(farm?.state || '');
  const [district, setDistrict] = useState(farm?.district || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (farm?.state) setStateName((prev) => prev || farm.state);
    if (farm?.district) setDistrict((prev) => prev || farm.district);
  }, [farm?.state, farm?.district]);

  const handleFetch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    if (!stateName.trim() || !district.trim()) {
      setError(
        language === 'hi'
          ? 'लाइव मौसम देखने के लिए कृपया राज्य और जिला दोनों चुनें।'
          : 'Please select both a State/UT and District to check weather.',
      );
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams({
        district: district.trim(),
        state: stateName.trim(),
      });
      const resp = await fetch(`/api/weather?${params.toString()}`);
      const data = (await resp.json()) as WeatherResponse & { error?: string };
      if (!resp.ok) {
        throw new Error(data.error || 'Could not load weather forecast.');
      }
      onWeatherFetched(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load live weather right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Location Picker Form */}
      <form
        onSubmit={handleFetch}
        className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] gap-4 items-end"
      >
        <LocationSelector
          language={language}
          stateValue={stateName}
          districtValue={district}
          onStateChange={setStateName}
          onDistrictChange={setDistrict}
          idPrefix="weather"
          showSourceHint
        />
        <button
          type="submit"
          disabled={loading || !stateName.trim() || !district.trim()}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#183D27] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 h-[42px]"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          <span>{language === 'hi' ? 'मौसम देखें' : 'Check Weather'}</span>
        </button>
      </form>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900">
          {error}
        </div>
      )}

      {/* Prompt when API is configured but no district selected yet */}
      {weather?.configured && weather.needsLocation && !weather.current && !error && (
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 sm:p-8 flex items-start gap-3">
          <MapPin className="w-5 h-5 text-[#39834B] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold text-[#102D1C]">
              {language === 'hi'
                ? 'लाइव मौसम के लिए अपना जिला चुनें'
                : 'Select your district for live weather'}
            </h2>
            <p className="mt-1 text-sm text-[#183D27]/80">
              {language === 'hi'
                ? 'ऊपर राज्य और जिला चुनकर खोजें, या इसे हमेशा के लिए अपने खेत प्रोफाइल में सहेजें।'
                : 'Pick your State/UT and District above, or save them in your Farm Profile so weather loads automatically.'}
            </p>
          </div>
        </div>
      )}

      {/* Unconfigured Honest Notice */}
      {weather && !weather.configured && (
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#D9A441]/60 p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2.5">
            <CloudSun className="w-6 h-6 text-[#D9A441]" />
            <h2 className="text-xl font-bold text-[#102D1C]">
              {language === 'hi'
                ? 'लाइव मौसम डेटा अभी उपलब्ध नहीं है'
                : 'Live Weather API Not Configured Yet'}
            </h2>
          </div>
          <p className="text-sm text-[#183D27]/85 leading-relaxed max-w-2xl">
            {language === 'hi'
              ? 'खेतसाथी कभी भी नकली या अनुमानित लाइव मौसम नहीं दिखाता। वास्तविक तापमान, नमी, बारिश की संभावना और 5-दिवसीय पूर्वानुमान देखने के लिए Settings > Secrets में OpenWeatherMap की WEATHER_API_KEY जोड़ें।'
              : 'KhetSaathi never fabricates live weather numbers. To load real-time temperature, humidity, rainfall probability, wind speed, and 5-day forecasts, add a free OpenWeatherMap WEATHER_API_KEY in Settings > Secrets.'}
          </p>
        </div>
      )}

      {/* Live Weather Display */}
      {weather?.configured && weather.current && (
        <div className="space-y-6">
          <div className="bg-[#102D1C] text-[#FFFFFF] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs text-[#A8C5A2] mb-1">
                {weather.source} ·{' '}
                {new Date(weather.current.updatedAt).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums">
                {weather.current.temperatureC}°C
              </h2>
              <p className="text-base text-[#F7F5ED] mt-1">
                {weather.current.city}, {weather.current.country} · {weather.current.description}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-6 text-sm">
              <div>
                <p className="text-xs text-[#A8C5A2] flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'नमी' : 'Humidity'}</span>
                </p>
                <p className="text-xl font-bold mt-1 tabular-nums">{weather.current.humidity}%</p>
              </div>
              <div>
                <p className="text-xs text-[#A8C5A2] flex items-center gap-1.5">
                  <Wind className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'हवा' : 'Wind'}</span>
                </p>
                <p className="text-xl font-bold mt-1 tabular-nums">
                  {weather.current.windSpeedKmh} km/h
                </p>
              </div>
              <div>
                <p className="text-xs text-[#A8C5A2] flex items-center gap-1.5">
                  <CloudRain className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'बारिश' : 'Rain Prob.'}</span>
                </p>
                <p className="text-xl font-bold mt-1 tabular-nums">
                  {weather.current.rainProbability !== null
                    ? `${weather.current.rainProbability}%`
                    : '—'}
                </p>
              </div>
            </div>
          </div>

          {weather.alerts && weather.alerts.length > 0 && (
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 space-y-3">
              <h3 className="text-base font-bold text-[#102D1C]">
                {language === 'hi' ? 'कृषि मौसम चेतावनी' : 'Agricultural Weather Advisories'}
              </h3>
              <div className="divide-y divide-[#102D1C]/8">
                {weather.alerts.map((alert, idx) => (
                  <div key={idx} className="py-3">
                    <p className="text-sm font-semibold text-[#75563B]">{alert.title}</p>
                    <p className="text-sm text-[#183D27] mt-0.5">{alert.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {weather.forecast && weather.forecast.length > 0 && (
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 space-y-5">
              <h3 className="text-base font-bold text-[#102D1C]">
                {language === 'hi' ? '5-दिवसीय तापमान एवं बारिश पूर्वानुमान' : '5-Day Forecast'}
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weather.forecast}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E1D5" />
                    <XAxis dataKey="dateLabel" tick={{ fontSize: 12, fill: '#183D27' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#183D27' }} />
                    <Tooltip />
                    <Bar
                      dataKey="tempMaxC"
                      name={language === 'hi' ? 'अधिकतम °C' : 'Max °C'}
                      fill="#102D1C"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="rainProbability"
                      name={language === 'hi' ? 'बारिश %' : 'Rain %'}
                      fill="#39834B"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {weather.forecast.map((item) => (
                  <div
                    key={item.dateLabel}
                    className="rounded-xl bg-[#F7F5ED]/70 p-4 border border-[#102D1C]/8"
                  >
                    <p className="text-xs font-semibold text-[#75563B]">{item.dateLabel}</p>
                    <p className="text-lg font-bold text-[#102D1C] mt-1 tabular-nums">
                      {item.tempMinC}° / {item.tempMaxC}°C
                    </p>
                    <p className="text-xs text-[#183D27] mt-1">{item.condition}</p>
                    <p className="text-xs text-[#39834B] mt-2 tabular-nums">
                      {language === 'hi' ? 'बारिश' : 'Rain'} {item.rainProbability}%
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
