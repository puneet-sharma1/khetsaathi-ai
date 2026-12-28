import React from 'react';
import {
  ArrowRight,
  CloudSun,
  Droplets,
  FlaskConical,
  Landmark,
  Leaf,
  MessageSquareText,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { HERO_IMAGES, SEASONAL_TIPS } from '../data/indianAgri';
import type {
  ConversationSummary,
  FarmData,
  IntegrationStatus,
  Language,
  NavPageId,
  ProfileData,
  WeatherResponse,
} from '../types';
import { getIndianFarmingSeason } from '../utils/validation';
import { ResilientImage } from './ResilientImage';

interface DashboardViewProps {
  language: Language;
  profile: ProfileData | null;
  farm: FarmData | null;
  userEmail?: string | null;
  userDisplayName?: string | null;
  conversations: ConversationSummary[];
  weather: WeatherResponse | null;
  integrationStatus: IntegrationStatus;
  onNavigate: (page: NavPageId) => void;
  onOpenConversation: (id: number) => void;
  onSignIn: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  language,
  profile,
  farm,
  userEmail,
  userDisplayName,
  conversations,
  weather,
  integrationStatus,
  onNavigate,
  onOpenConversation,
  onSignIn,
}) => {
  const season = getIndianFarmingSeason(new Date().getMonth());
  const tips = SEASONAL_TIPS[season.id][language];

  const displayName =
    profile?.fullName ||
    userDisplayName ||
    (userEmail ? userEmail.split('@')[0] : language === 'hi' ? 'किसान साथी' : 'Farmer');

  const locationText =
    farm?.district || profile?.district
      ? [farm?.district || profile?.district, farm?.state || profile?.state]
          .filter(Boolean)
          .join(', ')
      : language === 'hi'
        ? 'प्रोफाइल में स्थान जोड़ें'
        : 'Add location in Farm Profile';

  const quickTools: Array<{
    id: NavPageId;
    icon: React.ComponentType<{ className?: string }>;
    titleEn: string;
    titleHi: string;
    descEn: string;
    descHi: string;
  }> = [
    {
      id: 'assistant',
      icon: MessageSquareText,
      titleEn: 'AI Farming Assistant',
      titleHi: 'एआई कृषि सहायक',
      descEn: 'Ask crop, soil & pest questions',
      descHi: 'फसल, मिट्टी और कीट से जुड़े सवाल पूछें',
    },
    {
      id: 'disease',
      icon: Leaf,
      titleEn: 'Crop Doctor',
      titleHi: 'फसल डॉक्टर',
      descEn: 'Upload leaf photo for screening',
      descHi: 'पत्ती की फोटो से संभावित रोग जांचें',
    },
    {
      id: 'crops',
      icon: Sprout,
      titleEn: 'Crop Recommendation',
      titleHi: 'फसल सुझाव',
      descEn: 'Match crops to soil & water',
      descHi: 'मिट्टी व पानी के अनुसार फसल चुनें',
    },
    {
      id: 'soil',
      icon: FlaskConical,
      titleEn: 'Soil & Fertilizer',
      titleHi: 'मिट्टी और उर्वरक',
      descEn: 'Nutrient & pH guidance',
      descHi: 'पोषक तत्व और pH मार्गदर्शन',
    },
    {
      id: 'irrigation',
      icon: Droplets,
      titleEn: 'Smart Irrigation',
      titleHi: 'स्मार्ट सिंचाई',
      descEn: 'Water-saving timing advice',
      descHi: 'पानी बचाने वाली सिंचाई सलाह',
    },
    {
      id: 'mandi',
      icon: TrendingUp,
      titleEn: 'Mandi Prices',
      titleHi: 'मंडी भाव',
      descEn: 'Live APMC market lookup',
      descHi: 'ताज़ा मंडी भाव देखें',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Editorial Banner */}
      <section className="relative rounded-2xl overflow-hidden bg-[#102D1C] text-[#FFFFFF]">
        <ResilientImage
          src={HERO_IMAGES.farmland}
          alt="Sunrise over green Indian farmland"
          fallbackTitle="KhetSaathi Dashboard"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#102D1C]/95 via-[#102D1C]/80 to-[#102D1C]/50"
          aria-hidden="true"
        />
        <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#A8C5A2] mb-1.5">
              {language === 'hi' ? season.labelHi : season.labelEn}
              <span className="mx-2" aria-hidden="true">·</span>
              {language === 'hi' ? season.monthsHi : season.monthsEn}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {language === 'hi' ? `नमस्ते, ${displayName}` : `Welcome back, ${displayName}`}
            </h2>
            <p className="mt-2 text-sm text-[#F7F5ED]/85">
              {locationText}
              {farm?.landAreaAcres ? ` · ${farm.landAreaAcres} ${language === 'hi' ? 'एकड़' : 'acres'}` : ''}
              {farm?.primaryCrops ? ` · ${farm.primaryCrops}` : ''}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#D9A441] text-[#102D1C] hover:bg-[#c89331] transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center"
            >
              {language === 'hi' ? 'एआई से सलाह लें' : 'Ask AI Assistant'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('disease')}
              className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#FFFFFF]/12 border border-[#FFFFFF]/25 text-[#FFFFFF] hover:bg-[#FFFFFF]/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center"
            >
              {language === 'hi' ? 'पत्ती फोटो जांचें' : 'Check Leaf Health'}
            </button>
          </div>
        </div>
      </section>

      {/* Farm & Live Weather Overview Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Farm Summary */}
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-[#75563B] mb-2">
              {language === 'hi' ? 'मेरा खेत विवरण' : 'Farm Overview'}
            </p>
            <h3 className="text-lg font-bold text-[#102D1C]">
              {farm?.farmName || (language === 'hi' ? 'खेत अभी सेट नहीं है' : 'Farm Profile Not Set')}
            </h3>
            {farm ? (
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#183D27]/70">{language === 'hi' ? 'मिट्टी' : 'Soil'}</dt>
                  <dd className="font-semibold text-[#102D1C] text-right">{farm.soilType || '—'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#183D27]/70">{language === 'hi' ? 'सिंचाई' : 'Irrigation'}</dt>
                  <dd className="font-semibold text-[#102D1C] text-right">
                    {farm.irrigationMethod || '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#183D27]/70">{language === 'hi' ? 'मुख्य फसल' : 'Crops'}</dt>
                  <dd className="font-semibold text-[#102D1C] text-right truncate max-w-[160px]">
                    {farm.primaryCrops || '—'}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-3 text-sm text-[#183D27]/75 leading-relaxed">
                {userEmail
                  ? language === 'hi'
                    ? 'बेहतर सुझाव पाने के लिए अपनी मिट्टी, रकबा और मुख्य फसल दर्ज करें।'
                    : 'Save your soil type, acreage, and main crops to personalize every AI tool.'
                  : language === 'hi'
                    ? 'अपना खेत विवरण सुरक्षित रखने के लिए Google से साइन इन करें।'
                    : 'Sign in with Google to save your farm details, crops, and AI history.'}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => (userEmail ? onNavigate('profile') : onSignIn())}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#39834B] hover:text-[#102D1C] cursor-pointer w-fit"
          >
            <span>
              {userEmail
                ? language === 'hi'
                  ? 'प्रोफाइल अपडेट करें'
                  : 'Update Farm Profile'
                : language === 'hi'
                  ? 'Google से साइन इन करें'
                  : 'Sign in with Google'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Weather Snapshot (strictly honest—never fake numbers) */}
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-[#75563B]">
                {language === 'hi' ? 'स्थानीय मौसम' : 'Weather Snapshot'}
              </p>
              <CloudSun className="w-4 h-4 text-[#D9A441]" />
            </div>
            {weather?.configured && weather.current ? (
              <div>
                <p className="text-3xl font-bold text-[#102D1C] tabular-nums">
                  {weather.current.temperatureC}°C
                </p>
                <p className="text-sm text-[#183D27] mt-1">
                  {weather.current.city} · {weather.current.condition}
                </p>
                <p className="text-xs text-[#75563B] mt-3 tabular-nums">
                  {language === 'hi' ? 'नमी' : 'Humidity'} {weather.current.humidity}% ·{' '}
                  {language === 'hi' ? 'हवा' : 'Wind'} {weather.current.windSpeedKmh} km/h
                </p>
              </div>
            ) : (
              <div>
                <p className="text-lg font-bold text-[#102D1C]">
                  {integrationStatus.weather
                    ? language === 'hi'
                      ? 'जिला चयन बाकी है'
                      : 'Select Your District'
                    : language === 'hi'
                      ? 'लाइव मौसम उपलब्ध नहीं'
                      : 'Live Weather Unavailable'}
                </p>
                <p className="mt-2 text-sm text-[#183D27]/75 leading-relaxed">
                  {integrationStatus.weather
                    ? language === 'hi'
                      ? 'अपने जिले का मौसम देखने के लिए मौसम अनुभाग खोलें या खेत प्रोफाइल में स्थान सहेजें।'
                      : 'Open Weather Intelligence or save your district in Farm Profile to load local forecasts.'
                    : language === 'hi'
                      ? 'लाइव डेटा के लिए WEATHER_API_KEY सेट करना आवश्यक है। हम नकली मौसम नहीं दिखाते।'
                      : 'WEATHER_API_KEY is not configured yet. Real data appears once connected—no simulated weather is shown.'}
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('weather')}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#39834B] hover:text-[#102D1C] cursor-pointer w-fit"
          >
            <span>{language === 'hi' ? 'मौसम जानकारी खोलें' : 'Open Weather Intelligence'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Verified Government Schemes & Mandi Access */}
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-[#75563B]">
                {language === 'hi' ? 'मंडी व सरकारी योजनाएं' : 'Market & Schemes'}
              </p>
              <Landmark className="w-4 h-4 text-[#39834B]" />
            </div>
            <h3 className="text-lg font-bold text-[#102D1C]">
              {language === 'hi' ? 'सत्यापित किसान संसाधन' : 'Official Farmer Resources'}
            </h3>
            <p className="mt-2 text-sm text-[#183D27]/75 leading-relaxed">
              {integrationStatus.agmarknet
                ? language === 'hi'
                  ? 'Agmarknet मंडी भाव सेवा सक्रिय है। राज्य व फसल चुनकर ताज़ा भाव देखें।'
                  : 'Agmarknet mandi price feed is connected. Filter by state, district, or crop.'
                : language === 'hi'
                  ? 'PM-KISAN, PMFBY, KCC और मृदा स्वास्थ्य कार्ड की आधिकारिक जानकारी देखें। लाइव मंडी भाव के लिए AGMARKNET_API_KEY जोड़ें।'
                  : 'Browse verified PM-KISAN, PMFBY, KCC, and Soil Health Card portals. Connect AGMARKNET_API_KEY for live mandi rates.'}
            </p>
          </div>
          <div className="mt-5 flex items-center gap-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onNavigate('schemes')}
              className="text-[#39834B] hover:text-[#102D1C] cursor-pointer"
            >
              {language === 'hi' ? 'सरकारी योजनाएं' : 'View Schemes'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mandi')}
              className="text-[#75563B] hover:text-[#102D1C] cursor-pointer"
            >
              {language === 'hi' ? 'मंडी भाव' : 'Mandi Lookup'}
            </button>
          </div>
        </div>
      </section>

      {/* Quick Access Tool Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-[#102D1C]">
            {language === 'hi' ? 'कृषि उपकरण त्वरित पहुंच' : 'Quick Access Tools'}
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickTools.map(({ id, icon: Icon, titleEn, titleHi, descEn, descHi }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className="group bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-5 text-left hover:border-[#39834B]/60 transition-colors cursor-pointer flex items-start gap-4"
            >
              <span className="w-10 h-10 rounded-xl bg-[#F7F5ED] text-[#39834B] flex items-center justify-center shrink-0 group-hover:bg-[#102D1C] group-hover:text-[#D9A441] transition-colors">
                <Icon className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#102D1C]">
                  {language === 'hi' ? titleHi : titleEn}
                </p>
                <p className="text-xs text-[#183D27]/75 mt-1 leading-relaxed">
                  {language === 'hi' ? descHi : descEn}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Seasonal Tips & Recent AI Conversations */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6">
          <p className="text-xs font-semibold text-[#75563B] mb-1">
            {language === 'hi' ? season.labelHi : season.labelEn}
          </p>
          <h3 className="text-lg font-bold text-[#102D1C] mb-4">
            {language === 'hi' ? 'मौसमी खेती सुझाव' : 'Seasonal Farming Tips'}
          </h3>
          <ul className="divide-y divide-[#102D1C]/8">
            {tips.map((tip, idx) => (
              <li key={idx} className="py-3.5 text-sm text-[#183D27] leading-relaxed flex gap-3">
                <span className="text-xs font-mono text-[#75563B] pt-0.5 tabular-nums shrink-0">
                  0{idx + 1}.
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#102D1C]">
              {language === 'hi' ? 'हालिया एआई बातचीत' : 'Recent AI Conversations'}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="text-xs font-semibold text-[#39834B] hover:text-[#102D1C] cursor-pointer"
            >
              {language === 'hi' ? 'नई चैट' : 'New chat'}
            </button>
          </div>
          {conversations.length === 0 ? (
            <div className="flex-1 flex flex-col items-start justify-center py-6">
              <p className="text-sm text-[#183D27]/75 leading-relaxed">
                {userEmail
                  ? language === 'hi'
                    ? 'अभी कोई सहेजी गई बातचीत नहीं है। फसल या मिट्टी से जुड़ा अपना पहला सवाल पूछें।'
                    : 'No saved conversations yet. Start asking your first question in the AI Farming Assistant.'
                  : language === 'hi'
                    ? 'अपनी एआई बातचीत सहेजने के लिए Google से साइन इन करें।'
                    : 'Sign in with Google to keep your AI farming conversation history synced.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('assistant')}
                className="mt-4 px-4 py-2 text-xs font-semibold bg-[#102D1C] text-[#FFFFFF] rounded-xl hover:bg-[#183D27] cursor-pointer"
              >
                {language === 'hi' ? 'सहायक खोलें' : 'Open Assistant'}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#102D1C]/8">
              {conversations.slice(0, 5).map((conv) => (
                <li key={conv.id}>
                  <button
                    type="button"
                    onClick={() => onOpenConversation(conv.id)}
                    className="w-full py-3 text-left hover:bg-[#F7F5ED] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-[#102D1C] truncate">{conv.title}</p>
                    <p className="text-xs text-[#75563B] mt-0.5 tabular-nums">
                      {new Date(conv.updatedAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};
