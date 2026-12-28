import React, { useState } from 'react';
import { Loader2, Search, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { COMMON_CROPS } from '../data/indianAgri';
import type { Language, MandiResponse } from '../types';
import { computeMandiPriceSummary, formatRupeesPerQuintal } from '../utils/validation';
import { LocationSelector } from './LocationSelector';

interface MandiViewProps {
  language: Language;
}

export const MandiView: React.FC<MandiViewProps> = ({ language }) => {
  const [stateName, setStateName] = useState('');
  const [district, setDistrict] = useState('');
  const [commodity, setCommodity] = useState('');
  const [market, setMarket] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<MandiResponse | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (stateName) params.set('state', stateName);
      if (district) params.set('district', district);
      if (commodity) params.set('commodity', commodity);
      if (market.trim()) params.set('market', market.trim());

      const resp = await fetch(`/api/mandi?${params.toString()}`);
      const json = (await resp.json()) as MandiResponse & { error?: string };
      if (!resp.ok) {
        throw new Error(json.error || 'Could not load mandi prices.');
      }
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach mandi price service.');
    } finally {
      setLoading(false);
    }
  };

  const summary = data ? computeMandiPriceSummary(data.records) : null;
  const chartData = (data?.records || []).slice(0, 10).map((r) => ({
    label: r.market || r.district || r.commodity,
    minPrice: r.minPrice,
    modalPrice: r.modalPrice,
    maxPrice: r.maxPrice,
  }));

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSearch}
        className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <LocationSelector
            language={language}
            stateValue={stateName}
            districtValue={district}
            onStateChange={setStateName}
            onDistrictChange={setDistrict}
            allowAllStates
            allowAllDistricts
            idPrefix="mandi"
            showSourceHint
          />

          <div>
            <label htmlFor="mandi-crop" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'फसल (Commodity)' : 'Crop / Commodity'}
            </label>
            <select
              id="mandi-crop"
              value={commodity}
              onChange={(e) => setCommodity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            >
              <option value="">{language === 'hi' ? 'सभी फसलें' : 'All commodities'}</option>
              {COMMON_CROPS.map((c) => (
                <option key={c} value={c.split(' ')[0]}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="mandi-market" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'मंडी नाम (वैकल्पिक)' : 'Mandi Name (optional)'}
            </label>
            <input
              id="mandi-market"
              type="text"
              value={market}
              onChange={(e) => setMarket(e.target.value)}
              placeholder={language === 'hi' ? 'उदाहरण: Azadpur' : 'e.g. Azadpur'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#183D27] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          <span>{language === 'hi' ? 'मंडी भाव खोजें' : 'Fetch Mandi Prices'}</span>
        </button>
      </form>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900">
          {error}
        </div>
      )}

      {!data && !loading && (
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-8 text-center">
          <TrendingUp className="w-7 h-7 text-[#39834B] mx-auto mb-2" />
          <h2 className="text-lg font-bold text-[#102D1C]">
            {language === 'hi' ? 'Agmarknet मंडी भाव खोजें' : 'Live APMC Mandi Price Lookup'}
          </h2>
          <p className="mt-2 text-sm text-[#183D27]/75 max-w-xl mx-auto">
            {language === 'hi'
              ? 'सरकारी Agmarknet डेटा देखने के लिए ऊपर राज्य, जिला या फसल चुनकर खोजें।'
              : 'Filter by state, district, crop, or mandi name above to retrieve official Government of India Agmarknet prices (₹ per quintal).'}
          </p>
        </div>
      )}

      {data && !data.configured && (
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#D9A441]/60 p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="w-6 h-6 text-[#D9A441]" />
            <h2 className="text-xl font-bold text-[#102D1C]">
              {language === 'hi'
                ? 'Agmarknet मंडी भाव एपीआई अभी जुड़ी नहीं है'
                : 'Agmarknet API Credentials Not Configured'}
            </h2>
          </div>
          <p className="text-sm text-[#183D27]/85 leading-relaxed max-w-2xl">
            {language === 'hi'
              ? 'खेतसाथी कभी भी नकली मंडी भाव नहीं दिखाता। वास्तविक दैनिक भाव देखने के लिए data.gov.in पर पंजीकरण कर AGMARKNET_API_KEY को Settings > Secrets में जोड़ें।'
              : 'KhetSaathi never displays fabricated market prices. Register at data.gov.in for an Open Government Data API key and add AGMARKNET_API_KEY in Settings > Secrets.'}
          </p>
        </div>
      )}

      {data?.configured && (
        <div className="space-y-6">
          {summary && summary.count > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-5">
                <p className="text-xs text-[#75563B]">
                  {language === 'hi' ? 'न्यूनतम देखा गया भाव' : 'Lowest Observed'}
                </p>
                <p className="text-2xl font-bold text-[#102D1C] mt-1 tabular-nums">
                  {formatRupeesPerQuintal(summary.minObserved)}
                </p>
                <p className="text-[11px] text-[#75563B] mt-0.5">₹ / quintal</p>
              </div>
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-5">
                <p className="text-xs text-[#75563B]">
                  {language === 'hi' ? 'औसत मॉडल भाव' : 'Average Modal Price'}
                </p>
                <p className="text-2xl font-bold text-[#39834B] mt-1 tabular-nums">
                  {formatRupeesPerQuintal(summary.avgModal)}
                </p>
                <p className="text-[11px] text-[#75563B] mt-0.5">₹ / quintal</p>
              </div>
              <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-5">
                <p className="text-xs text-[#75563B]">
                  {language === 'hi' ? 'अधिकतम देखा गया भाव' : 'Highest Observed'}
                </p>
                <p className="text-2xl font-bold text-[#102D1C] mt-1 tabular-nums">
                  {formatRupeesPerQuintal(summary.maxObserved)}
                </p>
                <p className="text-[11px] text-[#75563B] mt-0.5">₹ / quintal</p>
              </div>
            </div>
          )}

          {chartData.length > 0 && (
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6">
              <h3 className="text-base font-bold text-[#102D1C] mb-4">
                {language === 'hi' ? 'मंडी भाव तुलना (₹/क्विंटल)' : 'Modal Price Comparison (₹/quintal)'}
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E1D5" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#183D27' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#183D27' }} />
                    <Tooltip />
                    <Bar
                      dataKey="modalPrice"
                      name={language === 'hi' ? 'मॉडल भाव' : 'Modal Price'}
                      fill="#102D1C"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={72}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 overflow-hidden">
            <div className="px-6 py-4 border-b border-[#102D1C]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#75563B]">
              <span>{data.source}</span>
              {data.lastUpdated && (
                <span className="tabular-nums">
                  {language === 'hi' ? 'अपडेट:' : 'Updated:'}{' '}
                  {new Date(data.lastUpdated).toLocaleDateString('en-IN')}
                </span>
              )}
            </div>

            {data.records.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#183D27]/75">
                {language === 'hi'
                  ? 'चयनित फ़िल्टर के लिए कोई मंडी भाव रिकॉर्ड नहीं मिला।'
                  : 'No mandi price records matched your current filters.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#102D1C]/10 bg-[#F7F5ED]/60 text-left text-xs text-[#75563B]">
                      <th className="py-3 px-4 font-semibold">
                        {language === 'hi' ? 'मंडी / जिला' : 'Market / District'}
                      </th>
                      <th className="py-3 px-4 font-semibold">
                        {language === 'hi' ? 'फसल (किस्म)' : 'Commodity (Variety)'}
                      </th>
                      <th className="py-3 px-4 font-semibold text-right">
                        {language === 'hi' ? 'न्यूनतम' : 'Min'}
                      </th>
                      <th className="py-3 px-4 font-semibold text-right">
                        {language === 'hi' ? 'अधिकतम' : 'Max'}
                      </th>
                      <th className="py-3 px-4 font-semibold text-right">
                        {language === 'hi' ? 'मॉडल भाव' : 'Modal'}
                      </th>
                      <th className="py-3 px-4 font-semibold text-right">
                        {language === 'hi' ? 'तिथि' : 'Date'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#102D1C]/8">
                    {data.records.map((r, idx) => (
                      <tr key={idx} className="hover:bg-[#F7F5ED]/40 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#102D1C]">{r.market}</p>
                          <p className="text-xs text-[#75563B]">
                            {r.district}, {r.state}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#102D1C]">{r.commodity}</p>
                          <p className="text-xs text-[#75563B]">{r.variety}</p>
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums">
                          {formatRupeesPerQuintal(r.minPrice)}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums">
                          {formatRupeesPerQuintal(r.maxPrice)}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-[#39834B] tabular-nums">
                          {formatRupeesPerQuintal(r.modalPrice)}
                        </td>
                        <td className="py-3 px-4 text-right text-xs text-[#75563B] tabular-nums">
                          {r.arrivalDate}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
