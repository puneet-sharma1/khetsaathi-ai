import React, { useState } from 'react';
import { authFetch } from '../lib/firebase';
import { t, UI_TEXT } from '../i18n';
import type { IntegrationStatus, Language, ProfileData } from '../types';

interface SettingsViewProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  userSignedIn: boolean;
  profile: ProfileData | null;
  integrationStatus: IntegrationStatus;
  onSignOut: () => void;
  onProfileUpdated: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  language,
  onLanguageChange,
  userSignedIn,
  profile,
  integrationStatus,
  onSignOut,
  onProfileUpdated,
}) => {
  const [notifEnabled, setNotifEnabled] = useState(profile?.notificationsEnabled ?? true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSavePrefs = async () => {
    if (!userSignedIn) {
      setSavedMsg(
        language === 'hi'
          ? 'भाषा प्राथमिकता इस डिवाइस के लिए लागू कर दी गई।'
          : 'Language preference updated for this session.',
      );
      return;
    }
    setSaving(true);
    setSavedMsg(null);
    try {
      const resp = await authFetch('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({
          preferredLanguage: language,
          notificationsEnabled: notifEnabled,
        }),
      });
      if (resp.ok) {
        setSavedMsg(
          language === 'hi' ? 'सेटिंग्स सफलतापूर्वक सहेजी गईं।' : 'Preferences saved to your account.',
        );
        onProfileUpdated();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Preferences */}
      <section className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 space-y-5">
        <h2 className="text-lg font-bold text-[#102D1C]">
          {language === 'hi' ? 'ऐप प्राथमिकताएं' : 'Application Preferences'}
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-[#102D1C]/8">
          <div>
            <p className="text-sm font-semibold text-[#102D1C]">
              {language === 'hi' ? 'भाषा (Language)' : 'Display Language'}
            </p>
            <p className="text-xs text-[#75563B]">
              {language === 'hi'
                ? 'सभी एआई उत्तर और मेनू इसी भाषा में दिखेंगे।'
                : 'AI answers and interface labels follow this language.'}
            </p>
          </div>
          <div className="flex gap-1 p-1 bg-[#F7F5ED] rounded-xl w-fit">
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                language === 'en' ? 'bg-[#102D1C] text-[#FFFFFF]' : 'text-[#183D27]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                language === 'hi' ? 'bg-[#102D1C] text-[#FFFFFF]' : 'text-[#183D27]'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 py-2">
          <div>
            <p className="text-sm font-semibold text-[#102D1C]">
              {language === 'hi' ? 'मौसमी अलर्ट सूचनाएं' : 'Seasonal Farming Alerts'}
            </p>
            <p className="text-xs text-[#75563B]">
              {language === 'hi'
                ? 'डैशबोर्ड पर मौसम व सेटअप सूचनाएं दिखाएं।'
                : 'Show weather advisories and account reminders inside the notifications panel.'}
            </p>
          </div>
          <input
            type="checkbox"
            checked={notifEnabled}
            onChange={(e) => setNotifEnabled(e.target.checked)}
            aria-label={language === 'hi' ? 'मौसमी अलर्ट सूचनाएं' : 'Seasonal Farming Alerts'}
            className="w-5 h-5 accent-[#39834B] cursor-pointer"
          />
        </div>

        {savedMsg && <p className="text-xs font-semibold text-[#39834B]">{savedMsg}</p>}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => void handleSavePrefs()}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#183D27] disabled:opacity-50 cursor-pointer"
          >
            {saving ? t(UI_TEXT.common.saving, language) : t(UI_TEXT.common.save, language)}
          </button>
          {userSignedIn && (
            <button
              type="button"
              onClick={onSignOut}
              className="px-5 py-2.5 rounded-xl border border-[#102D1C]/20 text-[#102D1C] text-sm font-semibold hover:bg-[#F7F5ED] cursor-pointer"
            >
              {t(UI_TEXT.common.signOut, language)}
            </button>
          )}
        </div>
      </section>

      {/* External Services Readiness (read-only, no key inputs!) */}
      <section className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#102D1C]">
            {language === 'hi' ? 'एकीकरण स्थिति' : 'Connected Services'}
          </h2>
          <p className="text-xs text-[#75563B] mt-1">
            {language === 'hi'
              ? 'गोपनीय API कुंजियां हमेशा सुरक्षित रूप से सर्वर साइड Settings > Secrets में रखी जाती हैं।'
              : 'All service keys stay server-side in Settings > Secrets and are never exposed to the browser.'}
          </p>
        </div>

        <dl className="divide-y divide-[#102D1C]/8 text-sm">
          <div className="py-3 flex items-center justify-between gap-4">
            <dt className="font-medium text-[#102D1C]">AI Assistant & Crop Doctor</dt>
            <dd className={integrationStatus.gemini ? 'text-[#39834B] font-semibold' : 'text-[#75563B]'}>
              {integrationStatus.gemini
                ? language === 'hi'
                  ? 'सक्रिय'
                  : 'Connected'
                : language === 'hi'
                  ? 'सेटअप लंबित'
                  : 'Not configured'}
            </dd>
          </div>
          <div className="py-3 flex items-center justify-between gap-4">
            <dt className="font-medium text-[#102D1C]">Live Weather (OpenWeatherMap)</dt>
            <dd className={integrationStatus.weather ? 'text-[#39834B] font-semibold' : 'text-[#75563B]'}>
              {integrationStatus.weather
                ? language === 'hi'
                  ? 'सक्रिय'
                  : 'Connected'
                : language === 'hi'
                  ? 'WEATHER_API_KEY आवश्यक'
                  : 'Needs WEATHER_API_KEY'}
            </dd>
          </div>
          <div className="py-3 flex items-center justify-between gap-4">
            <dt className="font-medium text-[#102D1C]">Mandi Prices (Agmarknet / data.gov.in)</dt>
            <dd className={integrationStatus.agmarknet ? 'text-[#39834B] font-semibold' : 'text-[#75563B]'}>
              {integrationStatus.agmarknet
                ? language === 'hi'
                  ? 'सक्रिय'
                  : 'Connected'
                : language === 'hi'
                  ? 'AGMARKNET_API_KEY आवश्यक'
                  : 'Needs AGMARKNET_API_KEY'}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
};
