import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CloudSun,
  ExternalLink,
  HelpCircle,
  Lock,
  Phone,
  ShieldCheck,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { HERO_IMAGES, SEASONAL_TIPS } from '../data/indianAgri';
import type { Language, NavPageId } from '../types';
import { getIndianFarmingSeason } from '../utils/validation';
import { ResilientImage } from './ResilientImage';

interface CropGuidesViewProps {
  language: Language;
  userSignedIn: boolean;
  onNavigate: (page: NavPageId) => void;
  onRequestSignIn: (page: NavPageId) => void;
}

const PUBLIC_CROP_GUIDES = [
  {
    id: 'wheat',
    season: 'Rabi',
    nameEn: 'Wheat (Gehu)',
    nameHi: 'गेहूं',
    soilEn: 'Loamy to clay loam with good drainage',
    soilHi: 'अच्छी जल निकासी वाली दोमट से मटियार दोमट मिट्टी',
    sowingEn: 'November – mid-December (region dependent)',
    sowingHi: 'नवंबर – मध्य दिसंबर (क्षेत्र अनुसार)',
    waterEn: 'First light irrigation typically at CRI stage (20–25 days after sowing)',
    waterHi: 'पहली हल्की सिंचाई सामान्यतः बुवाई के 20–25 दिन बाद (CRI अवस्था)',
    watchEn: 'Check older vs younger leaves before adding nitrogen; watch for yellow rust stripes.',
    watchHi: 'यूरिया डालने से पहले पुरानी व नई पत्तियां जांचें; पीला रतुआ के लिए निगरानी रखें।',
  },
  {
    id: 'mustard',
    season: 'Rabi',
    nameEn: 'Mustard (Sarson)',
    nameHi: 'सरसों',
    soilEn: 'Sandy loam to alluvial well-drained soil',
    soilHi: 'बलुई दोमट से जलोढ़, अच्छी जल निकासी वाली मिट्टी',
    sowingEn: 'October – November',
    sowingHi: 'अक्टूबर – नवंबर',
    waterEn: 'Low to moderate; avoid standing water around flowering',
    waterHi: 'कम से मध्यम पानी; फूल आने के समय जलभराव से बचें',
    watchEn: 'Inspect buds and undersides of leaves for aphids during cool cloudy mornings.',
    watchHi: 'ठंडी व बादल वाली सुबह में माहू (एफिड्स) की जांच करें।',
  },
  {
    id: 'paddy',
    season: 'Kharif',
    nameEn: 'Rice / Paddy (Dhan)',
    nameHi: 'धान',
    soilEn: 'Clayey or heavy loamy soil with water retention',
    soilHi: 'अच्छी नमी रोकने वाली चिकनी या भारी दोमट मिट्टी',
    sowingEn: 'June – July (monsoon onset)',
    sowingHi: 'जून – जुलाई (मानसून के साथ)',
    waterEn: 'Maintain thin moisture film at critical tillering & flowering stages',
    waterHi: 'कल्ले फूटने व फूल आने पर संतुलित नमी बनाए रखें',
    watchEn: 'Drain excess water during heavy storms; follow KVK-advised seed treatment.',
    watchHi: 'भारी बारिश में जल निकासी रखें और KVK सलाह अनुसार बीज उपचार करें।',
  },
  {
    id: 'potato',
    season: 'Rabi',
    nameEn: 'Potato (Aloo)',
    nameHi: 'आलू',
    soilEn: 'Loose sandy loam rich in organic matter',
    soilHi: 'जैविक खाद युक्त भुरभुरी बलुई दोमट मिट्टी',
    sowingEn: 'October – November',
    sowingHi: 'अक्टूबर – नवंबर',
    waterEn: 'Light, regular irrigation; keep ridges moist without waterlogging',
    waterHi: 'हल्की नियमित सिंचाई; मेड़ों में जलभराव न होने दें',
    watchEn: 'Monitor foliage closely during foggy, humid weeks for late blight signs.',
    watchHi: 'कोहरे व नमी वाले मौसम में झुलसा रोग के लक्षणों पर नजर रखें।',
  },
  {
    id: 'chickpea',
    season: 'Rabi',
    nameEn: 'Chickpea (Chana)',
    nameHi: 'चना',
    soilEn: 'Medium to heavy well-drained soil',
    soilHi: 'मध्यम से भारी, अच्छी जल निकासी वाली मिट्टी',
    sowingEn: 'October – November',
    sowingHi: 'अक्टूबर – नवंबर',
    waterEn: 'Low water requirement; avoids excessive irrigation',
    waterHi: 'कम पानी की आवश्यकता; अधिक सिंचाई से बचें',
    watchEn: 'Watch for pod borer near flowering and ensure healthy drainage.',
    watchHi: 'फूल आने के समय फली छेदक कीट से निगरानी रखें।',
  },
  {
    id: 'soybean',
    season: 'Kharif',
    nameEn: 'Soybean',
    nameHi: 'सोयाबीन',
    soilEn: 'Well-drained loamy or black cotton soil',
    soilHi: 'अच्छी जल निकासी वाली दोमट या काली मिट्टी',
    sowingEn: 'Late June – July',
    sowingHi: 'जून के अंत से जुलाई',
    waterEn: 'Primarily rainfed; ensure drainage during prolonged rain',
    waterHi: 'मुख्यतः वर्षा आधारित; लगातार बारिश में जल निकासी जरूरी',
    watchEn: 'Check undersides of leaves for yellowing or sucking pests.',
    watchHi: 'पत्तियों के नीचे पीलेपन व रस चूसक कीटों की जांच करें।',
  },
];

export const CropGuidesView: React.FC<CropGuidesViewProps> = ({
  language,
  userSignedIn,
  onNavigate,
  onRequestSignIn,
}) => {
  const [seasonFilter, setSeasonFilter] = useState<'All' | 'Rabi' | 'Kharif'>('All');
  const currentSeason = getIndianFarmingSeason(new Date().getMonth());
  const tips = SEASONAL_TIPS[currentSeason.id][language];

  const visibleGuides =
    seasonFilter === 'All'
      ? PUBLIC_CROP_GUIDES
      : PUBLIC_CROP_GUIDES.filter((g) => g.season === seasonFilter);

  return (
    <div className="space-y-8">
      {/* Public Intro Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 overflow-hidden items-stretch">
        <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto">
          <ResilientImage
            src={HERO_IMAGES.mustard}
            alt="Golden mustard and green wheat crops in Indian countryside"
            fallbackTitle="Public Crop Guides"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-4">
          <div>
            <p className="text-xs font-semibold text-[#39834B] mb-1">
              {language === 'hi' ? 'निःशुल्क सार्वजनिक जानकारी' : 'Open Public Knowledge'}
              <span className="mx-1.5" aria-hidden="true">·</span>
              {language === 'hi' ? currentSeason.labelHi : currentSeason.labelEn}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102D1C]">
              {language === 'hi'
                ? 'भारतीय फसल मार्गदर्शिका'
                : 'Indian Crop Guides & Seasonal Care'}
            </h2>
            <p className="mt-2 text-sm text-[#183D27]/80 leading-relaxed">
              {language === 'hi'
                ? 'बिना साइन इन किए प्रमुख रबी और खरीफ फसलों की बुवाई, मिट्टी, सिंचाई और सावधानियां पढ़ें।'
                : 'Explore practical field guides for major Rabi and Kharif crops without signing in. Sign in only when you want personalized recommendations saved to your farm.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => (userSignedIn ? onNavigate('crops') : onRequestSignIn('crops'))}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-xs font-semibold hover:bg-[#183D27] transition-colors cursor-pointer"
            >
              {!userSignedIn && <Lock className="w-3.5 h-3.5 text-[#D9A441]" />}
              <span>
                {language === 'hi'
                  ? 'व्यक्तिगत फसल सुझाव'
                  : 'Personalized Crop Plan'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('weather')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#102D1C]/15 text-xs font-semibold text-[#102D1C] hover:bg-[#F7F5ED] transition-colors cursor-pointer"
            >
              <CloudSun className="w-3.5 h-3.5 text-[#39834B]" />
              <span>{language === 'hi' ? 'मौसम खोजें' : 'Check Weather'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mandi')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#102D1C]/15 text-xs font-semibold text-[#102D1C] hover:bg-[#F7F5ED] transition-colors cursor-pointer"
            >
              <TrendingUp className="w-3.5 h-3.5 text-[#75563B]" />
              <span>{language === 'hi' ? 'मंडी भाव' : 'Mandi Prices'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#FFFFFF] border border-[#102D1C]/10 rounded-xl">
          {(['All', 'Rabi', 'Kharif'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSeasonFilter(s)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                seasonFilter === s
                  ? 'bg-[#102D1C] text-[#FFFFFF]'
                  : 'text-[#183D27] hover:text-[#102D1C]'
              }`}
            >
              {s === 'All'
                ? language === 'hi'
                  ? 'सभी फसलें'
                  : 'All Crops'
                : s === 'Rabi'
                  ? language === 'hi'
                    ? 'रबी (सर्दी)'
                    : 'Rabi'
                  : language === 'hi'
                    ? 'खरीफ (वर्षा)'
                    : 'Kharif'}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#75563B]">
          {language === 'hi'
            ? 'अंतिम पुष्टि हमेशा स्थानीय KVK से करें।'
            : 'Always verify local sowing dates with your Krishi Vigyan Kendra (KVK).'}
        </p>
      </div>

      {/* Crop Guide Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleGuides.map((crop) => (
          <article
            key={crop.id}
            className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 flex flex-col justify-between space-y-4"
          >
            <div>
              <p className="text-xs font-medium text-[#39834B]">
                {crop.season === 'Rabi'
                  ? language === 'hi'
                    ? 'रबी फसल'
                    : 'Rabi Season'
                  : language === 'hi'
                    ? 'खरीफ फसल'
                    : 'Kharif Season'}
              </p>
              <h3 className="text-xl font-bold text-[#102D1C] mt-1">
                {language === 'hi' ? crop.nameHi : crop.nameEn}
              </h3>
              <dl className="mt-4 space-y-2.5 text-xs text-[#183D27] leading-relaxed">
                <div>
                  <dt className="font-semibold text-[#102D1C]">
                    {language === 'hi' ? 'मिट्टी:' : 'Soil:'}
                  </dt>
                  <dd>{language === 'hi' ? crop.soilHi : crop.soilEn}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#102D1C]">
                    {language === 'hi' ? 'बुवाई समय:' : 'Sowing window:'}
                  </dt>
                  <dd>{language === 'hi' ? crop.sowingHi : crop.sowingEn}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#102D1C]">
                    {language === 'hi' ? 'सिंचाई:' : 'Water care:'}
                  </dt>
                  <dd>{language === 'hi' ? crop.waterHi : crop.waterEn}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#75563B]">
                    {language === 'hi' ? 'क्या देखें:' : 'Field watch:'}
                  </dt>
                  <dd>{language === 'hi' ? crop.watchHi : crop.watchEn}</dd>
                </div>
              </dl>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#39834B] hover:text-[#102D1C] w-fit cursor-pointer"
            >
              <span>
                {language === 'hi' ? 'इस फसल पर सवाल पूछें' : 'Ask AI about this crop'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </article>
        ))}
      </div>

      {/* Seasonal Checklist */}
      <section className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6">
        <h3 className="text-lg font-bold text-[#102D1C] mb-3 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#39834B]" />
          <span>
            {language === 'hi' ? 'इस मौसम के मुख्य सुझाव' : 'Current Seasonal Reminders'}
          </span>
        </h3>
        <ul className="divide-y divide-[#102D1C]/8">
          {tips.map((tip, idx) => (
            <li key={idx} className="py-3 text-sm text-[#183D27] flex gap-3">
              <span className="text-xs font-mono text-[#75563B] pt-0.5 tabular-nums">
                0{idx + 1}.
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

interface PublicSimpleViewProps {
  language: Language;
  onNavigate: (page: NavPageId) => void;
}

export const AboutView: React.FC<PublicSimpleViewProps> = ({ language, onNavigate }) => (
  <div className="space-y-6 max-w-4xl">
    <section className="grid grid-cols-1 md:grid-cols-12 bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 overflow-hidden">
      <div className="md:col-span-5 aspect-[4/3] md:aspect-auto">
        <ResilientImage
          src={HERO_IMAGES.farmer}
          alt="Indian farmer smiling in sunlit agricultural field"
          fallbackTitle="About KhetSaathi"
          className="w-full h-full object-cover object-top"
        />
      </div>
      <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-3">
        <h2 className="text-2xl font-bold text-[#102D1C]">
          {language === 'hi' ? 'खेतसाथी के बारे में' : 'About KhetSaathi'}
        </h2>
        <p className="text-sm text-[#183D27]/85 leading-relaxed">
          {language === 'hi'
            ? 'खेतसाथी भारतीय किसानों के लिए बनाया गया एक सरल, द्विभाषी (हिंदी और अंग्रेजी) डिजिटल कृषि साथी है। हमारा उद्देश्य जटिल खेती की जानकारी को स्पष्ट, सुरक्षित और व्यावहारिक मार्गदर्शन में बदलना है।'
            : 'KhetSaathi is a bilingual (Hindi & English) digital farming platform built for Indian agriculture. We combine responsible AI guidance with official government datasets so farmers can make better field decisions without jargon.'}
        </p>
      </div>
    </section>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-5 space-y-2">
        <ShieldCheck className="w-5 h-5 text-[#39834B]" />
        <h3 className="text-sm font-bold text-[#102D1C]">
          {language === 'hi' ? 'सत्यापित डेटा सिद्धांत' : 'Honest Live Data'}
        </h3>
        <p className="text-xs text-[#183D27]/80 leading-relaxed">
          {language === 'hi'
            ? 'हम कभी भी नकली मौसम या मंडी भाव नहीं दिखाते। डेटा उपलब्ध न होने पर स्पष्ट सूचना दी जाती है।'
            : 'We never display fabricated weather numbers or mandi rates. All 790 districts follow the official LGD directory.'}
        </p>
      </div>
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-5 space-y-2">
        <Sprout className="w-5 h-5 text-[#39834B]" />
        <h3 className="text-sm font-bold text-[#102D1C]">
          {language === 'hi' ? 'सुरक्षित कृषि सलाह' : 'Safety-First Advisory'}
        </h3>
        <p className="text-xs text-[#183D27]/80 leading-relaxed">
          {language === 'hi'
            ? 'एआई संभावित कारण बताता है, अंधाधुंध खाद/दवा मात्रा नहीं बताता और हमेशा KVK जांच की सलाह देता है।'
            : 'Guidance frames possibilities honestly, avoids blind chemical dosage guesses, and points to local KVK verification.'}
        </p>
      </div>
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-5 space-y-2">
        <BookOpen className="w-5 h-5 text-[#39834B]" />
        <h3 className="text-sm font-bold text-[#102D1C]">
          {language === 'hi' ? 'अतिथि व खाता विकल्प' : 'Open Exploration'}
        </h3>
        <p className="text-xs text-[#183D27]/80 leading-relaxed">
          {language === 'hi'
            ? 'गाइड, मौसम, मंडी भाव और योजनाएं बिना लॉगिन खुली हैं। निजी रिकॉर्ड के लिए ही साइन इन चाहिए।'
            : 'Guides, weather, mandi prices, and schemes are open without login. Sign in only to save personal farm data.'}
        </p>
      </div>
    </div>

    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={() => onNavigate('guides')}
        className="px-5 py-2.5 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-xs font-semibold hover:bg-[#183D27] cursor-pointer"
      >
        {language === 'hi' ? 'फसल गाइड देखें' : 'Browse Crop Guides'}
      </button>
      <button
        type="button"
        onClick={() => onNavigate('help')}
        className="px-5 py-2.5 rounded-xl border border-[#102D1C]/15 text-[#102D1C] text-xs font-semibold hover:bg-[#F7F5ED] cursor-pointer"
      >
        {language === 'hi' ? 'सहायता और प्रश्न' : 'Help & FAQ'}
      </button>
    </div>
  </div>
);

export const ContactView: React.FC<PublicSimpleViewProps> = ({ language, onNavigate }) => (
  <div className="space-y-6 max-w-4xl">
    <section className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 sm:p-8 space-y-3">
      <h2 className="text-2xl font-bold text-[#102D1C]">
        {language === 'hi' ? 'संपर्क और आधिकारिक किसान सहायता' : 'Contact & Official Farmer Support'}
      </h2>
      <p className="text-sm text-[#183D27]/80 leading-relaxed">
        {language === 'hi'
          ? 'गंभीर फसल रोग, मिट्टी जांच या सरकारी योजना संबंधी पुष्टि के लिए हमेशा आधिकारिक भारत सरकार के किसान सहायता केंद्रों से संपर्क करें।'
          : 'For urgent field diagnostics, soil testing, or official scheme confirmations, reach verified Government of India agricultural helplines directly.'}
      </p>
    </section>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 space-y-3">
        <Phone className="w-5 h-5 text-[#39834B]" />
        <h3 className="text-lg font-bold text-[#102D1C]">
          {language === 'hi' ? 'किसान कॉल सेंटर (निःशुल्क)' : 'Kisan Call Centre (Toll-Free)'}
        </h3>
        <p className="text-2xl font-bold text-[#39834B] tabular-nums">1800-180-1551</p>
        <p className="text-xs text-[#183D27]/80 leading-relaxed">
          {language === 'hi'
            ? 'भारत सरकार का आधिकारिक टोल-फ्री हेल्पलाइन नंबर, जहाँ स्थानीय भाषा में कृषि विशेषज्ञ सहायता करते हैं।'
            : 'Official Government of India toll-free helpline connecting farmers with agricultural advisors in regional languages.'}
        </p>
      </div>

      <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 space-y-3">
        <ExternalLink className="w-5 h-5 text-[#39834B]" />
        <h3 className="text-lg font-bold text-[#102D1C]">
          {language === 'hi' ? 'नजदीकी कृषि विज्ञान केंद्र (KVK)' : 'Find Your Nearest KVK'}
        </h3>
        <p className="text-xs text-[#183D27]/80 leading-relaxed">
          {language === 'hi'
            ? 'मिट्टी जांच, बीज सलाह और फसल रोग की प्रत्यक्ष जांच के लिए अपने जिले का KVK खोजें।'
            : 'Locate your district Krishi Vigyan Kendra for in-person crop inspection, soil testing, and local advisories.'}
        </p>
        <a
          href="https://kvk.icar.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#39834B] hover:text-[#102D1C]"
        >
          <span>kvk.icar.gov.in</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>

    <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h3 className="text-base font-bold text-[#102D1C]">
          {language === 'hi' ? 'सामान्य सवाल पूछना चाहते हैं?' : 'Have a quick farming question?'}
        </h3>
        <p className="text-xs text-[#75563B] mt-1">
          {language === 'hi'
            ? 'नीचे दाईं ओर खेतसाथी AI बटन से तुरंत हिंदी या अंग्रेजी में पूछें।'
            : 'Use the floating Ask KhetSaathi AI button at bottom-right from any page.'}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onNavigate('assistant')}
        className="px-5 py-2.5 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-xs font-semibold hover:bg-[#183D27] whitespace-nowrap shrink-0 cursor-pointer"
      >
        {language === 'hi' ? 'एआई सहायक खोलें' : 'Open AI Assistant'}
      </button>
    </div>
  </div>
);

export const HelpView: React.FC<PublicSimpleViewProps> = ({ language, onNavigate }) => {
  const faqs = [
    {
      qEn: 'What can I use without signing in?',
      qHi: 'बिना साइन इन किए मैं क्या देख सकता हूँ?',
      aEn: 'You can browse the landing page, Crop Guides, live Mandi Prices, Weather lookup, Government Schemes, About/Contact/Help pages, and ask general questions via the AI assistant.',
      aHi: 'आप मुख्य पृष्ठ, फसल गाइड, मंडी भाव, मौसम खोज, सरकारी योजनाएं, संपर्क/सहायता पेज और सामान्य एआई सवाल बिना लॉगिन उपयोग कर सकते हैं।',
    },
    {
      qEn: 'Why do Personal Dashboard, Crop Recommendation, and Farm Profile require login?',
      qHi: 'व्यक्तिगत डैशबोर्ड, फसल सुझाव और प्रोफाइल के लिए लॉगिन क्यों जरूरी है?',
      aEn: 'These features store private farm details, soil records, saved chats, and crop recommendation history tied strictly to your verified Google account.',
      aHi: 'ये सुविधाएं आपका निजी खेत विवरण, मिट्टी रिकॉर्ड, चैट इतिहास और फसल सुझाव रिपोर्ट आपके Google खाते में सुरक्षित रखती हैं।',
    },
    {
      qEn: 'Where do Mandi Prices come from?',
      qHi: 'मंडी भाव कहां से आते हैं?',
      aEn: 'Live market rates come directly from the Government of India Agmarknet API (data.gov.in). We never show dummy prices.',
      aHi: 'मंडी भाव सीधे भारत सरकार के Agmarknet API (data.gov.in) से लिए जाते हैं। हम कभी नकली भाव नहीं दिखाते।',
    },
    {
      qEn: 'Is AI Crop Doctor a confirmed medical/agricultural diagnosis?',
      qHi: 'क्या एआई फसल डॉक्टर का परिणाम अंतिम निदान है?',
      aEn: 'No. It provides preliminary visual clues and safe field checks only. Always confirm serious issues or chemical treatments with your local Krishi Vigyan Kendra (KVK).',
      aHi: 'नहीं। यह केवल शुरुआती संभावित लक्षण और सुरक्षित जांच बताता है। दवा छिड़काव से पहले हमेशा नजदीकी KVK से पुष्टि करें।',
    },
    {
      qEn: 'How do I switch between Hindi and English?',
      qHi: 'हिंदी और अंग्रेजी के बीच भाषा कैसे बदलें?',
      aEn: 'Use the EN / हिन्दी toggle in the top header on every page, or type your question directly in Hindi or Hinglish inside KhetSaathi AI.',
      aHi: 'हर पेज के ऊपरी हेडर में EN / हिन्दी बटन दबाएं, या सीधे हिंदी/हिंग्लिश में अपना सवाल लिखें।',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <section className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 p-6 sm:p-8 space-y-2">
        <div className="flex items-center gap-2 text-[#39834B]">
          <HelpCircle className="w-5 h-5" />
          <span className="text-xs font-semibold">
            {language === 'hi' ? 'सहायता केंद्र' : 'Help Center'}
          </span>
        </div>
        <h2 className="text-2xl font-bold text-[#102D1C]">
          {language === 'hi' ? 'अक्सर पूछे जाने वाले सवाल' : 'Frequently Asked Questions'}
        </h2>
      </section>

      <div className="bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/10 divide-y divide-[#102D1C]/10">
        {faqs.map((item, idx) => (
          <div key={idx} className="p-6 space-y-1.5">
            <h3 className="text-base font-bold text-[#102D1C]">
              {language === 'hi' ? item.qHi : item.qEn}
            </h3>
            <p className="text-sm text-[#183D27]/80 leading-relaxed">
              {language === 'hi' ? item.aHi : item.aEn}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="px-5 py-2.5 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-xs font-semibold hover:bg-[#183D27] cursor-pointer"
        >
          {language === 'hi' ? 'आधिकारिक हेल्पलाइन देखें' : 'Official Helplines'}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('guides')}
          className="px-5 py-2.5 rounded-xl border border-[#102D1C]/15 text-[#102D1C] text-xs font-semibold hover:bg-[#F7F5ED] cursor-pointer"
        >
          {language === 'hi' ? 'फसल मार्गदर्शिका' : 'Crop Guides'}
        </button>
      </div>
    </div>
  );
};
