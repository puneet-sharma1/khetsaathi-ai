import React, { useEffect, useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import {
  IRRIGATION_METHODS,
  SOIL_TYPES,
  WATER_AVAILABILITY_LEVELS,
} from '../data/indianAgri';
import { authFetch } from '../lib/firebase';
import { t, UI_TEXT } from '../i18n';
import type { FarmData, Language, ProfileData, SavedFarmingRecord } from '../types';
import { LocationSelector } from './LocationSelector';

interface ProfileViewProps {
  language: Language;
  userSignedIn: boolean;
  userEmail?: string | null;
  profile: ProfileData | null;
  farm: FarmData | null;
  onSignIn: () => void;
  onSaved: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  language,
  userSignedIn,
  userEmail,
  profile,
  farm,
  onSignIn,
  onSaved,
}) => {
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [village, setVillage] = useState(profile?.village || '');

  const [farmName, setFarmName] = useState(farm?.farmName || 'My Farm');
  const [stateName, setStateName] = useState(farm?.state || profile?.state || '');
  const [district, setDistrict] = useState(farm?.district || profile?.district || '');
  const [landAreaAcres, setLandAreaAcres] = useState(farm?.landAreaAcres || '');
  const [soilType, setSoilType] = useState(farm?.soilType || SOIL_TYPES[3]);
  const [irrigationMethod, setIrrigationMethod] = useState(
    farm?.irrigationMethod || IRRIGATION_METHODS[0],
  );
  const [waterAvailability, setWaterAvailability] = useState(
    farm?.waterAvailability || WATER_AVAILABILITY_LEVELS[1],
  );
  const [primaryCrops, setPrimaryCrops] = useState(farm?.primaryCrops || '');
  const [farmingPreference, setFarmingPreference] = useState(farm?.farmingPreference || 'Balanced');

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [records, setRecords] = useState<SavedFarmingRecord[]>([]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || '');
      setPhone(profile.phone || '');
      setVillage(profile.village || '');
    }
  }, [profile]);

  useEffect(() => {
    if (farm) {
      setFarmName(farm.farmName || 'My Farm');
      setStateName(farm.state || profile?.state || '');
      setDistrict(farm.district || profile?.district || '');
      setLandAreaAcres(farm.landAreaAcres || '');
      setSoilType(farm.soilType || SOIL_TYPES[3]);
      setIrrigationMethod(farm.irrigationMethod || IRRIGATION_METHODS[0]);
      setWaterAvailability(farm.waterAvailability || WATER_AVAILABILITY_LEVELS[1]);
      setPrimaryCrops(farm.primaryCrops || '');
      setFarmingPreference(farm.farmingPreference || 'Balanced');
    }
  }, [farm, profile?.state, profile?.district]);

  const loadRecords = () => {
    if (!userSignedIn) return;
    authFetch('/api/records')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items) setRecords(d.items);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadRecords();
  }, [userSignedIn]);

  if (!userSignedIn) {
    return (
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-8 sm:p-12 text-center max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-[#102D1C]">
          {language === 'hi'
            ? 'अपना खेत प्रोफाइल सुरक्षित रखने के लिए साइन इन करें'
            : 'Sign in to manage your farm profile'}
        </h2>
        <p className="mt-3 text-sm text-[#183D27]/80 leading-relaxed">
          {language === 'hi'
            ? 'आपका खेत विवरण, एआई चैट इतिहास, फसल सुझाव और रोग जांच रिपोर्ट Cloud SQL PostgreSQL में सुरक्षित रूप से आपके खाते से जुड़ी रहेंगी।'
            : 'Your farm profile, AI chat history, crop recommendations, and leaf analyses are stored securely in PostgreSQL and scoped strictly to your account.'}
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="mt-6 px-6 py-3 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#183D27] transition-colors cursor-pointer"
        >
          {t(UI_TEXT.common.signInGoogle, language)}
        </button>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    setSaving(true);
    try {
      const [pResp, fResp] = await Promise.all([
        authFetch('/api/profile', {
          method: 'PUT',
          body: JSON.stringify({
            fullName,
            phone,
            village,
            state: stateName,
            district,
            preferredLanguage: language,
          }),
        }),
        authFetch('/api/farm', {
          method: 'PUT',
          body: JSON.stringify({
            farmName: farmName.trim() || 'My Farm',
            state: stateName,
            district,
            landAreaAcres,
            soilType,
            irrigationMethod,
            waterAvailability,
            primaryCrops,
            farmingPreference,
          }),
        }),
      ]);
      if (!pResp.ok || !fResp.ok) {
        throw new Error('Could not save profile details.');
      }
      setStatusMsg(
        language === 'hi'
          ? 'आपका किसान और खेत विवरण सफलतापूर्वक सहेजा गया।'
          : 'Your farmer and farm profile were saved successfully.',
      );
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRecord = async (id: number) => {
    try {
      const resp = await authFetch(`/api/records/${id}`, { method: 'DELETE' });
      if (resp.ok) {
        setRecords((prev) => prev.filter((r) => r.id !== id));
      }
    } catch {
      // ignore transient UI error
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSave}
        className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 sm:p-8 space-y-6"
      >
        <div className="border-b border-[#102D1C]/10 pb-4">
          <h2 className="text-xl font-bold text-[#102D1C]">
            {language === 'hi' ? 'मेरा किसान व खेत प्रोफाइल' : 'Farmer & Farm Details'}
          </h2>
          <p className="text-xs text-[#75563B] mt-1">{userEmail}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'पूरा नाम' : 'Full Name'}
            </label>
            <input
              id="prof-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            />
          </div>

          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'फ़ोन नंबर (वैकल्पिक)' : 'Phone (optional)'}
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="prof-village" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'गांव / कस्बा' : 'Village / Town'}
            </label>
            <input
              id="prof-village"
              type="text"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            />
          </div>

          <div>
            <label htmlFor="farm-name" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'खेत का नाम' : 'Farm Name'}
            </label>
            <input
              id="farm-name"
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            />
          </div>

          <LocationSelector
            language={language}
            stateValue={stateName}
            districtValue={district}
            onStateChange={setStateName}
            onDistrictChange={setDistrict}
            idPrefix="farm"
            showSourceHint
          />

          <div>
            <label htmlFor="farm-area" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'कुल रकबा (एकड़)' : 'Land Area (acres)'}
            </label>
            <input
              id="farm-area"
              type="text"
              value={landAreaAcres}
              onChange={(e) => setLandAreaAcres(e.target.value)}
              placeholder="e.g. 3.5"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="farm-soil" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'मिट्टी का प्रकार' : 'Soil Type'}
            </label>
            <select
              id="farm-soil"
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
            <label htmlFor="farm-irrigation" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'सिंचाई साधन' : 'Irrigation Method'}
            </label>
            <select
              id="farm-irrigation"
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

          <div>
            <label htmlFor="farm-water" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'पानी की उपलब्धता' : 'Water Availability'}
            </label>
            <select
              id="farm-water"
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

          <div className="sm:col-span-2">
            <label htmlFor="farm-crops" className="block text-xs font-semibold text-[#183D27] mb-1.5">
              {language === 'hi' ? 'मुख्य फसलें' : 'Primary Crops'}
            </label>
            <input
              id="farm-crops"
              type="text"
              value={primaryCrops}
              onChange={(e) => setPrimaryCrops(e.target.value)}
              placeholder={language === 'hi' ? 'उदा. गेहूं, धान, सरसों' : 'e.g. Wheat, Paddy, Mustard'}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#102D1C]/15 bg-[#F7F5ED]/40 text-sm"
            />
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900">
            {error}
          </div>
        )}
        {statusMsg && (
          <div className="rounded-xl bg-[#F7F5ED] border border-[#39834B]/40 px-4 py-3 text-sm text-[#102D1C]">
            {statusMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#183D27] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{saving ? t(UI_TEXT.common.saving, language) : t(UI_TEXT.common.save, language)}</span>
        </button>
      </form>

      {/* Saved Soil & Irrigation Records */}
      <section className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6">
        <h3 className="text-base font-bold text-[#102D1C] mb-4">
          {language === 'hi' ? 'सहेजे गए मिट्टी व सिंचाई रिकॉर्ड' : 'Saved Soil & Irrigation Records'}
        </h3>
        {records.length === 0 ? (
          <p className="text-sm text-[#183D27]/75">
            {language === 'hi'
              ? 'अभी कोई सहेजा गया रिकॉर्ड नहीं है।'
              : 'No saved soil or irrigation advisories yet.'}
          </p>
        ) : (
          <div className="divide-y divide-[#102D1C]/8">
            {records.map((rec) => (
              <div key={rec.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#102D1C] truncate">{rec.title}</p>
                  <p className="text-xs text-[#75563B] tabular-nums">
                    {rec.recordType === 'soil'
                      ? language === 'hi'
                        ? 'मिट्टी एवं उर्वरक'
                        : 'Soil & Fertilizer'
                      : language === 'hi'
                        ? 'स्मार्ट सिंचाई'
                        : 'Irrigation Plan'}{' '}
                    ·{' '}
                    {new Date(rec.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteRecord(rec.id)}
                  aria-label={`Delete record ${rec.title}`}
                  className="p-2 text-[#75563B] hover:text-red-700 rounded-lg cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
