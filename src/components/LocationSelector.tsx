import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Loader2, Search, X } from 'lucide-react';
import type { Language } from '../types';
import {
  filterDistrictsByQuery,
  getAllStates,
  getDistrictsForState,
  INDIA_LOCATIONS_DATA,
  type LgdDistrict,
  type LgdStateEntry,
} from '../utils/locationUtils';

interface LocationSelectorProps {
  language: Language;
  stateValue: string;
  districtValue: string;
  onStateChange: (stateName: string) => void;
  onDistrictChange: (districtName: string) => void;
  allowAllStates?: boolean;
  allowAllDistricts?: boolean;
  idPrefix?: string;
  showSourceHint?: boolean;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  language,
  stateValue,
  districtValue,
  onStateChange,
  onDistrictChange,
  allowAllStates = false,
  allowAllDistricts = false,
  idPrefix = 'loc',
  showSourceHint = false,
}) => {
  const [states, setStates] = useState<LgdStateEntry[]>(() => getAllStates());
  const [districts, setDistricts] = useState<LgdDistrict[]>(() =>
    stateValue ? getDistrictsForState(stateValue) : [],
  );
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync authoritative list from backend API (keeps instant bundled fallback if offline)
  useEffect(() => {
    let active = true;
    fetch('/api/locations/states')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.states) && data.states.length > 0) {
          setStates(
            data.states.map((s: { code: string; name: string; type: 'State' | 'UT' }) => ({
              code: s.code,
              name: s.name,
              officialName: s.name,
              type: s.type,
              districts: getDistrictsForState(s.name),
            })),
          );
        }
      })
      .catch(() => {
        // Keep bundled LGD dataset
      });
    return () => {
      active = false;
    };
  }, []);

  // Load districts when state changes
  useEffect(() => {
    let active = true;
    setLoadError(null);
    if (!stateValue) {
      setDistricts([]);
      setLoadingDistricts(false);
      return;
    }

    // Populate immediately from bundled LGD data so UI is zero-latency
    const localList = getDistrictsForState(stateValue);
    setDistricts(localList);

    setLoadingDistricts(true);
    fetch(`/api/locations/districts?state=${encodeURIComponent(stateValue)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Location API unavailable'))))
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data?.districts)) {
          setDistricts(data.districts);
        }
      })
      .catch(() => {
        if (!active) return;
        if (localList.length === 0) {
          setLoadError(
            language === 'hi'
              ? 'इस राज्य के जिले लोड नहीं हो सके।'
              : 'Could not load districts for this state.',
          );
        }
      })
      .finally(() => {
        if (active) setLoadingDistricts(false);
      });

    return () => {
      active = false;
    };
  }, [stateValue, language]);

  // Close searchable dropdown when clicking outside
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredDistricts = useMemo(
    () => filterDistrictsByQuery(districts, searchQuery),
    [districts, searchQuery],
  );

  const handleStateSelect = (nextState: string) => {
    onStateChange(nextState);
    onDistrictChange('');
    setSearchQuery('');
    setDropdownOpen(false);
  };

  const handleDistrictSelect = (nextDistrict: string) => {
    onDistrictChange(nextDistrict);
    setSearchQuery('');
    setDropdownOpen(false);
  };

  const stateId = `${idPrefix}-state`;
  const districtBtnId = `${idPrefix}-district`;
  const districtSearchId = `${idPrefix}-district-search`;

  return (
    <div className="contents">
      {/* State / UT Select */}
      <div>
        <label htmlFor={stateId} className="block text-xs font-semibold text-[#183D27] mb-1.5">
          {language === 'hi' ? 'राज्य / केंद्र शासित प्रदेश' : 'State / Union Territory'}
        </label>
        <select
          id={stateId}
          value={stateValue}
          onChange={(e) => handleStateSelect(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm text-[#102D1C] focus:outline-none focus:border-[#39834B]"
        >
          {allowAllStates ? (
            <option value="">
              {language === 'hi' ? 'सभी राज्य और केंद्र शासित प्रदेश' : 'All states & UTs'}
            </option>
          ) : (
            <option value="">
              {language === 'hi' ? 'राज्य / UT चुनें' : 'Select state / UT'}
            </option>
          )}
          <optgroup label={language === 'hi' ? 'राज्य (States)' : 'States'}>
            {states
              .filter((s) => s.type === 'State')
              .map((s) => (
                <option key={s.code} value={s.name}>
                  {s.name}
                </option>
              ))}
          </optgroup>
          <optgroup
            label={language === 'hi' ? 'केंद्र शासित प्रदेश (UTs)' : 'Union Territories'}
          >
            {states
              .filter((s) => s.type === 'UT')
              .map((s) => (
                <option key={s.code} value={s.name}>
                  {s.name}
                </option>
              ))}
          </optgroup>
        </select>
      </div>

      {/* Searchable District Picker */}
      <div ref={containerRef} className="relative">
        <label
          htmlFor={districtBtnId}
          className="block text-xs font-semibold text-[#183D27] mb-1.5"
        >
          {language === 'hi' ? 'जिला (खोजें और चुनें)' : 'District (searchable)'}
          {stateValue && districts.length > 0 && (
            <span className="ml-1.5 font-normal text-[#75563B] tabular-nums">
              ({districts.length})
            </span>
          )}
        </label>

        <button
          id={districtBtnId}
          type="button"
          disabled={!stateValue}
          onClick={() => {
            setDropdownOpen((prev) => {
              const next = !prev;
              if (next) {
                setTimeout(() => inputRef.current?.focus(), 40);
              }
              return next;
            });
          }}
          aria-expanded={dropdownOpen}
          aria-haspopup="listbox"
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm text-left flex items-center justify-between gap-2 disabled:opacity-55 disabled:cursor-not-allowed hover:border-[#39834B]/60 focus:outline-none focus:border-[#39834B] cursor-pointer"
        >
          <span className={`truncate ${districtValue ? 'text-[#102D1C]' : 'text-[#75563B]'}`}>
            {districtValue
              ? districtValue
              : !stateValue
                ? language === 'hi'
                  ? 'पहले राज्य चुनें'
                  : 'Select state first'
                : allowAllDistricts
                  ? language === 'hi'
                    ? 'सभी जिले (खोजने के लिए क्लिक करें)'
                    : 'All districts (click to search)'
                  : language === 'hi'
                    ? 'जिला चुनें या खोजें'
                    : 'Select or search district'}
          </span>
          <span className="flex items-center gap-1 shrink-0">
            {loadingDistricts && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#39834B]" />}
            <ChevronDown className="w-4 h-4 text-[#75563B]" />
          </span>
        </button>

        {dropdownOpen && stateValue && (
          <div className="absolute left-0 right-0 mt-1.5 z-40 bg-[#FFFFFF] rounded-xl border border-[#102D1C]/15 shadow-lg overflow-hidden">
            <div className="p-2 border-b border-[#102D1C]/10 flex items-center gap-2 bg-[#F7F5ED]/50">
              <Search className="w-4 h-4 text-[#75563B] shrink-0" />
              <label htmlFor={districtSearchId} className="sr-only">
                {language === 'hi' ? 'जिला खोजें' : 'Search district'}
              </label>
              <input
                ref={inputRef}
                id={districtSearchId}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setDropdownOpen(false);
                }}
                placeholder={
                  language === 'hi'
                    ? 'जिला टाइप करें (जैसे Agra, Lucknow)…'
                    : 'Type district name (e.g. Agra, Lucknow)…'
                }
                className="w-full bg-transparent text-sm text-[#102D1C] placeholder:text-[#75563B]/75 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear district search"
                  className="p-1 text-[#75563B] hover:text-[#102D1C] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div
              role="listbox"
              aria-label={language === 'hi' ? 'जिला सूची' : 'District options'}
              className="max-h-60 overflow-y-auto py-1"
            >
              {allowAllDistricts && !searchQuery && (
                <button
                  type="button"
                  role="option"
                  aria-selected={!districtValue}
                  onClick={() => handleDistrictSelect('')}
                  className={`w-full px-3.5 py-2 text-left text-sm hover:bg-[#F7F5ED] cursor-pointer ${
                    !districtValue ? 'font-semibold text-[#39834B]' : 'text-[#183D27]'
                  }`}
                >
                  {language === 'hi' ? 'सभी जिले' : 'All districts'}
                </button>
              )}

              {loadError ? (
                <p className="px-3.5 py-4 text-xs text-red-700 text-center">{loadError}</p>
              ) : filteredDistricts.length === 0 ? (
                <p className="px-3.5 py-4 text-xs text-[#75563B] text-center">
                  {language === 'hi'
                    ? `"${searchQuery}" से कोई जिला नहीं मिला।`
                    : `No districts found matching "${searchQuery}".`}
                </p>
              ) : (
                filteredDistricts.map((dist) => {
                  const selected = dist.name.toLowerCase() === districtValue.toLowerCase();
                  return (
                    <button
                      key={dist.code}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => handleDistrictSelect(dist.name)}
                      className={`w-full px-3.5 py-2 text-left text-sm hover:bg-[#F7F5ED] transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        selected
                          ? 'bg-[#F7F5ED] font-semibold text-[#102D1C]'
                          : 'text-[#183D27]'
                      }`}
                    >
                      <span className="truncate">{dist.name}</span>
                      {selected && (
                        <span className="text-[11px] text-[#39834B] shrink-0">
                          {language === 'hi' ? 'चयनित' : 'Selected'}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {showSourceHint && (
              <div className="px-3 py-1.5 bg-[#F7F5ED]/60 border-t border-[#102D1C]/8 text-[10px] text-[#75563B] tabular-nums">
                {language === 'hi'
                  ? `स्रोत: सरकारी LGD निर्देशिका (${INDIA_LOCATIONS_DATA.stateCount} राज्य/UT · ${INDIA_LOCATIONS_DATA.districtCount} जिले)`
                  : `Official LGD dataset · ${INDIA_LOCATIONS_DATA.stateCount} States/UTs · ${INDIA_LOCATIONS_DATA.districtCount} districts`}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
