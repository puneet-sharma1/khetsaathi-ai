import React from 'react';
import { ArrowRight, CloudSun, Leaf, MessageSquareText, Sprout, TrendingUp } from 'lucide-react';
import { HERO_IMAGES } from '../data/indianAgri';
import { t, UI_TEXT } from '../i18n';
import type { Language, NavPageId } from '../types';
import { KhetSaathiMark } from './BrandMark';
import { ResilientImage } from './ResilientImage';

interface LandingViewProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onEnterPlatform: (page?: NavPageId) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  language,
  onLanguageChange,
  onEnterPlatform,
}) => {
  const scrollToFeatures = () => {
    const el = document.getElementById('smart-farming-overview');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F7F5ED] text-[#102D1C] flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="w-full sticky top-0 z-30 bg-[#F7F5ED]/95 backdrop-blur-sm border-b border-[#102D1C]/10">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#102D1C] whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-[#102D1C] flex items-center justify-center shrink-0">
              <KhetSaathiMark className="w-6 h-6" />
            </span>
            <span>{t(UI_TEXT.brandName, language)}</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#183D27]">
            <a
              href="#smart-farming-overview"
              className="hover:text-[#39834B] transition-colors whitespace-nowrap shrink-0"
            >
              {t(UI_TEXT.landing.navFeatures, language)}
            </a>
            <button
              type="button"
              onClick={() => onEnterPlatform('guides')}
              className="hover:text-[#39834B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(UI_TEXT.landing.navGuides, language)}
            </button>
            <button
              type="button"
              onClick={() => onEnterPlatform('mandi')}
              className="hover:text-[#39834B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(UI_TEXT.landing.navMarkets, language)}
            </button>
            <button
              type="button"
              onClick={() => onEnterPlatform('schemes')}
              className="hover:text-[#39834B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(UI_TEXT.landing.navSchemes, language)}
            </button>
            <button
              type="button"
              onClick={() => onEnterPlatform('about')}
              className="hover:text-[#39834B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(UI_TEXT.landing.navAbout, language)}
            </button>
            <button
              type="button"
              onClick={() => onEnterPlatform('help')}
              className="hover:text-[#39834B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(UI_TEXT.landing.navHelp, language)}
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onEnterPlatform('dashboard')}
            className="px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-[#102D1C] rounded-xl hover:bg-[#183D27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(UI_TEXT.landing.navOpen, language)}
          </button>
        </div>
      </header>

      {/* Hero Section with Full-Bleed Authentic Indian Farmland Photography */}
      <section
        id="top"
        className="relative w-full min-h-[600px] lg:min-h-[660px] flex items-center overflow-hidden bg-[#102D1C]"
      >
        <ResilientImage
          src={HERO_IMAGES.farmland}
          alt="Golden hour sunlight over lush green wheat and paddy fields in rural India"
          fallbackTitle="Indian Agricultural Landscape"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#102D1C]/88 via-[#102D1C]/62 to-[#102D1C]/20"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-6 py-20 lg:py-28">
          <div className="max-w-2xl">
            <div className="mb-6 flex items-center gap-3">
              <div
                className="inline-flex items-center gap-1 p-1 bg-[#FFFFFF]/12 backdrop-blur-xs rounded-lg border border-[#FFFFFF]/20"
                role="group"
                aria-label="Language selector"
              >
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    language === 'en'
                      ? 'bg-[#FFFFFF] text-[#102D1C]'
                      : 'text-[#F7F5ED]/85 hover:text-[#FFFFFF]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('hi')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    language === 'hi'
                      ? 'bg-[#FFFFFF] text-[#102D1C]'
                      : 'text-[#F7F5ED]/85 hover:text-[#FFFFFF]'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
              <span className="text-xs text-[#A8C5A2] font-medium">
                {t(UI_TEXT.tagline, language)}
              </span>
            </div>

            <h1 className="text-[clamp(2.5rem,5vw,4.25rem)] font-bold leading-[1.06] tracking-[-0.025em] text-[#FFFFFF] [text-wrap:balance]">
              {t(UI_TEXT.landing.heroHeadline, language)}
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-[#F7F5ED]/90 max-w-xl">
              {t(UI_TEXT.landing.heroSub, language)}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onEnterPlatform('guides')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#102D1C] bg-[#D9A441] rounded-xl hover:bg-[#c89331] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t(UI_TEXT.landing.ctaPrimary, language)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={scrollToFeatures}
                className="px-6 py-3.5 text-sm font-semibold text-[#FFFFFF] bg-[#FFFFFF]/12 border border-[#FFFFFF]/30 rounded-xl hover:bg-[#FFFFFF]/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t(UI_TEXT.landing.ctaSecondary, language)}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Capability Showcase — Warm Cream Section */}
      <section id="smart-farming-overview" className="max-w-[1280px] w-full mx-auto px-6 py-20 lg:py-24">
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-semibold text-[#39834B] mb-2">
            {language === 'hi' ? 'प्रमुख कृषि उपकरण' : 'Core Intelligence Modules'}
          </p>
          <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-[#102D1C] [text-wrap:balance]">
            {t(UI_TEXT.landing.sectionTitle, language)}
          </h2>
          <p className="mt-4 text-base text-[#183D27]/80 leading-relaxed">
            {t(UI_TEXT.landing.sectionDesc, language)}
          </p>
        </div>

        {/* Asymmetric Bento Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#102D1C]/10 flex flex-col">
            <div className="aspect-[16/9] w-full overflow-hidden">
              <ResilientImage
                src={HERO_IMAGES.farmer}
                alt="Indian farmer inspecting healthy green crop stalks in sunlit field"
                fallbackTitle="AI Krishi Assistant"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="p-7 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#75563B] mb-2">
                  <MessageSquareText className="w-4 h-4 text-[#39834B]" />
                  <span>{language === 'hi' ? 'द्विभाषी संवाद' : 'Bilingual Guidance'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{language === 'hi' ? 'हिंदी और अंग्रेजी' : 'Hindi & English'}</span>
                </div>
                <h3 className="text-2xl font-bold text-[#102D1C]">
                  {language === 'hi' ? 'एआई कृषि सहायक' : 'AI Farming Assistant'}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#183D27]/80">
                  {language === 'hi'
                    ? 'बुवाई, सिंचाई, खाद प्रबंधन और कीट नियंत्रण पर तुरंत आसान भाषा में मार्गदर्शन प्राप्त करें। प्रत्येक उत्तर के साथ सुरक्षा सलाह और केवीके (KVK) सुझाव शामिल रहते हैं।'
                    : 'Ask practical questions on sowing, irrigation, nutrient care, and pest prevention in everyday Hindi or English—with conversation memory and safety-first agricultural disclaimers.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterPlatform('assistant')}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#39834B] hover:text-[#102D1C] transition-colors w-fit cursor-pointer"
              >
                <span>{language === 'hi' ? 'सहायक से पूछें' : 'Open AI Assistant'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#102D1C]/10 flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={HERO_IMAGES.leaf}
                alt="Macro close-up of healthy green crop leaves with morning dew drops"
                fallbackTitle="AI Crop Doctor"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-7 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#75563B] mb-2">
                  <Leaf className="w-4 h-4 text-[#39834B]" />
                  <span>{language === 'hi' ? 'पत्ती फोटो जांच' : 'Leaf Photo Screening'}</span>
                </div>
                <h3 className="text-2xl font-bold text-[#102D1C]">
                  {language === 'hi' ? 'एआई फसल डॉक्टर' : 'AI Crop Doctor'}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#183D27]/80">
                  {language === 'hi'
                    ? 'फसल या पत्ती की साफ फोटो अपलोड करें और संभावित रोग लक्षण, कारण और बचाव के उपायों की जानकारी पाएं।'
                    : 'Upload a crop leaf photo to inspect visible symptoms, possible causes, preventive steps, and honest uncertainty notes before visiting your local KVK.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterPlatform('disease')}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#39834B] hover:text-[#102D1C] transition-colors w-fit cursor-pointer"
              >
                <span>{language === 'hi' ? 'फोटो की जांच करें' : 'Analyze Leaf Image'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#102D1C]/10 flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={HERO_IMAGES.soil}
                alt="Farmer hands holding dark fertile loamy soil with a green seedling"
                fallbackTitle="Soil & Fertilizer Assistant"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#102D1C]">
                  {language === 'hi' ? 'मिट्टी और उर्वरक मार्गदर्शन' : 'Fertilizer & Soil Health'}
                </h3>
                <p className="mt-2 text-sm text-[#183D27]/80 leading-relaxed">
                  {language === 'hi'
                    ? 'मिट्टी के प्रकार, pH और फसल अवस्था के अनुसार संतुलित पोषण और मिट्टी जांच की सलाह।'
                    : 'Interpret known soil values and plan responsible nutrient steps without guesswork.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterPlatform('soil')}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#39834B] hover:text-[#102D1C] w-fit cursor-pointer"
              >
                <span>{language === 'hi' ? 'मिट्टी जांचें' : 'Explore Soil Guide'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#FFFFFF] rounded-2xl overflow-hidden border border-[#102D1C]/10 flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={HERO_IMAGES.irrigation}
                alt="Drip irrigation lines watering healthy vegetable rows on an Indian farm"
                fallbackTitle="Smart Irrigation"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#102D1C]">
                  {language === 'hi' ? 'स्मार्ट सिंचाई योजना' : 'Smart Irrigation'}
                </h3>
                <p className="mt-2 text-sm text-[#183D27]/80 leading-relaxed">
                  {language === 'hi'
                    ? 'पानी बचाने वाली ड्रिप व स्प्रिंकलर विधियों और सिंचाई के सही समय की व्यावहारिक जानकारी।'
                    : 'Water-saving schedules tailored to crop stage, soil retention, and local conditions.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEnterPlatform('irrigation')}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#39834B] hover:text-[#102D1C] w-fit cursor-pointer"
              >
                <span>{language === 'hi' ? 'योजना बनाएं' : 'Plan Irrigation'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#102D1C] text-[#FFFFFF] rounded-2xl overflow-hidden flex flex-col justify-between p-7">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#A8C5A2] mb-3">
                <CloudSun className="w-4 h-4 text-[#D9A441]" />
                <span>{language === 'hi' ? 'सत्यापित डेटा एकीकरण' : 'Transparent Live Feeds'}</span>
              </div>
              <h3 className="text-xl font-bold text-[#FFFFFF]">
                {language === 'hi'
                  ? 'मौसम, मंडी भाव और सरकारी योजनाएं'
                  : 'Weather, Mandi & Schemes'}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#F7F5ED]/80">
                {language === 'hi'
                  ? 'हम कभी भी नकली मौसम या मंडी भाव नहीं दिखाते। जब लाइव एपीआई कुंजी जुड़ी नहीं होती, तो स्पष्ट सूचना दी जाती है।'
                  : 'Zero fabricated weather numbers or mandi prices. Real OpenWeatherMap and Agmarknet feeds connect securely server-side, paired with official Indian government scheme links.'}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onEnterPlatform('weather')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D9A441] hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                <Sprout className="w-4 h-4" />
                <span>{language === 'hi' ? 'मौसम देखें' : 'Weather'}</span>
              </button>
              <span className="text-[#A8C5A2]/50" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onEnterPlatform('mandi')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D9A441] hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                <TrendingUp className="w-4 h-4" />
                <span>{language === 'hi' ? 'मंडी भाव' : 'Mandi Prices'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Deep Forest Green Band with Mustard & Wheat Horizon */}
      <section className="w-full bg-[#102D1C] text-[#FFFFFF]">
        <div className="max-w-[1280px] mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-[#D9A441] mb-3">
              {language === 'hi' ? 'विश्वसनीय कृषि सलाह' : 'Responsible AgriTech'}
            </p>
            <h2 className="text-3xl font-bold leading-tight [text-wrap:balance]">
              {language === 'hi'
                ? 'आपके खेत के अनुरूप फसल सुझाव'
                : 'Crop recommendations rooted in your soil and season'}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#F7F5ED]/80">
              {language === 'hi'
                ? 'अपना राज्य, जिला, मिट्टी का प्रकार, पानी की उपलब्धता और सीजन दर्ज करें। खेतसाथी व्यावहारिक फसल विकल्प, अनुमानित अवधि और सावधानियां बताता है।'
                : 'Enter your state, district, soil type, land area, and water availability to receive structured crop options, growing conditions, and seasonal precautions.'}
            </p>
            <button
              type="button"
              onClick={() => onEnterPlatform('crops')}
              className="mt-7 inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#D9A441] text-[#102D1C] rounded-xl hover:bg-[#c89331] transition-colors cursor-pointer"
            >
              <span>{language === 'hi' ? 'फसल सुझाव पाएं' : 'Try Crop Recommendation'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="lg:col-span-7">
            <div className="aspect-[16/9] rounded-2xl overflow-hidden">
              <ResilientImage
                src={HERO_IMAGES.mustard}
                alt="Golden mustard and green wheat farms stretching across northern India at sunset"
                fallbackTitle="Indian Mustard and Wheat Farms"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#183D27] text-[#F7F5ED]/80 border-t border-[#FFFFFF]/10">
        <div className="max-w-[1280px] mx-auto px-6 py-8 pb-24 sm:pb-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="inline-flex items-center gap-2.5 font-semibold text-[#FFFFFF]">
            <span className="w-6 h-6 rounded-md bg-[#102D1C] flex items-center justify-center shrink-0">
              <KhetSaathiMark className="w-4 h-4" />
            </span>
            <span>
              {t(UI_TEXT.brandName, language)} · {t(UI_TEXT.tagline, language)}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => onEnterPlatform('guides')}
              className="hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              {t(UI_TEXT.landing.navGuides, language)}
            </button>
            <button
              type="button"
              onClick={() => onEnterPlatform('schemes')}
              className="hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              {t(UI_TEXT.landing.navSchemes, language)}
            </button>
            <button
              type="button"
              onClick={() => onEnterPlatform('about')}
              className="hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              {t(UI_TEXT.landing.navAbout, language)}
            </button>
            <button
              type="button"
              onClick={() => onEnterPlatform('help')}
              className="hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              {t(UI_TEXT.landing.navHelp, language)}
            </button>
            <button
              type="button"
              onClick={() => onEnterPlatform('contact')}
              className="hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              {t(UI_TEXT.landing.navContact, language)}
            </button>
            <button
              type="button"
              onClick={() => onEnterPlatform('dashboard')}
              className="hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              {t(UI_TEXT.landing.navOpen, language)}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
