import React, { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { VERIFIED_GOVERNMENT_SCHEMES, type GovernmentScheme } from '../data/indianAgri';
import type { Language } from '../types';
import { parseSafeHttpUrl } from '../utils/validation';

interface SchemesViewProps {
  language: Language;
}

const CATEGORIES: Array<{ id: 'all' | GovernmentScheme['category']; en: string; hi: string }> = [
  { id: 'all', en: 'All', hi: 'सभी' },
  { id: 'income', en: 'Income Support', hi: 'आय सहायता' },
  { id: 'insurance', en: 'Insurance', hi: 'फसल बीमा' },
  { id: 'soil', en: 'Soil Health', hi: 'मिट्टी जांच' },
  { id: 'irrigation', en: 'Irrigation', hi: 'सिंचाई' },
  { id: 'market', en: 'Markets', hi: 'मंडी बाजार' },
  { id: 'credit', en: 'Credit', hi: 'किसान ऋण' },
];

export const SchemesView: React.FC<SchemesViewProps> = ({ language }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | GovernmentScheme['category']>('all');

  const filtered = useMemo(() => {
    return VERIFIED_GOVERNMENT_SCHEMES.filter((scheme) => {
      if (category !== 'all' && scheme.category !== category) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        scheme.nameEn.toLowerCase().includes(q) ||
        scheme.nameHi.toLowerCase().includes(q) ||
        scheme.shortDescEn.toLowerCase().includes(q) ||
        scheme.shortDescHi.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  return (
    <div className="space-y-6">
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-[#102D1C]">
            {language === 'hi'
              ? 'सरकारी कृषि योजनाएं (सत्यापित स्रोत)'
              : 'Indian Government Agricultural Schemes'}
          </h2>
          <p className="mt-1.5 text-sm text-[#183D27]/80">
            {language === 'hi'
              ? 'नीचे केवल आधिकारिक सरकारी पोर्टल लिंक शामिल हैं। अंतिम पात्रता व राशि की पुष्टि हमेशा संबंधित सरकारी वेबसाइट पर करें।'
              : 'Verified overview with official government portal links. Always confirm current eligibility criteria and installment rules on the official portal.'}
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
          <div className="flex flex-wrap gap-1.5 p-1 bg-[#F7F5ED] rounded-xl w-fit">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat.id
                    ? 'bg-[#102D1C] text-[#FFFFFF]'
                    : 'text-[#183D27] hover:text-[#102D1C]'
                }`}
              >
                {language === 'hi' ? cat.hi : cat.en}
              </button>
            ))}
          </div>

          <div className="relative md:w-72">
            <Search className="w-4 h-4 text-[#75563B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <label htmlFor="scheme-search" className="sr-only">
              {language === 'hi' ? 'योजना खोजें' : 'Search schemes'}
            </label>
            <input
              id="scheme-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={language === 'hi' ? 'योजना खोजें…' : 'Search schemes…'}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-8 text-center text-sm text-[#183D27]/75">
          {language === 'hi'
            ? 'आपकी खोज से मेल खाने वाली कोई योजना नहीं मिली।'
            : 'No government schemes matched your search.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((scheme) => {
            const safeUrl = parseSafeHttpUrl(scheme.officialUrl);
            return (
              <article
                key={scheme.id}
                className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <p className="text-xs text-[#75563B]">
                    {scheme.sourceLabel}
                  </p>
                  <h3 className="text-lg font-bold text-[#102D1C] leading-snug">
                    {language === 'hi' ? scheme.nameHi : scheme.nameEn}
                  </h3>
                  <p className="text-sm text-[#183D27]/85 leading-relaxed">
                    {language === 'hi' ? scheme.shortDescHi : scheme.shortDescEn}
                  </p>

                  <div className="pt-3 border-t border-[#102D1C]/8 space-y-2 text-xs text-[#183D27] leading-relaxed">
                    <p>
                      <span className="font-semibold text-[#102D1C]">
                        {language === 'hi' ? 'पात्रता: ' : 'Eligibility: '}
                      </span>
                      {language === 'hi' ? scheme.eligibilityHi : scheme.eligibilityEn}
                    </p>
                    <p>
                      <span className="font-semibold text-[#102D1C]">
                        {language === 'hi' ? 'मुख्य लाभ: ' : 'Benefits: '}
                      </span>
                      {language === 'hi' ? scheme.benefitsHi : scheme.benefitsEn}
                    </p>
                    <p>
                      <span className="font-semibold text-[#102D1C]">
                        {language === 'hi' ? 'आवेदन प्रक्रिया: ' : 'How to apply: '}
                      </span>
                      {language === 'hi' ? scheme.howToApplyHi : scheme.howToApplyEn}
                    </p>
                  </div>
                </div>

                {safeUrl && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#39834B] hover:text-[#102D1C] transition-colors w-fit"
                  >
                    <span>
                      {language === 'hi' ? 'आधिकारिक पोर्टल खोलें' : 'Visit Official Portal'}
                    </span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
