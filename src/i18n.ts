import type { Language, NavPageId } from './types';

export const NAV_LABELS: Record<NavPageId, { en: string; hi: string }> = {
  dashboard: { en: 'Personal Dashboard', hi: 'मेरा डैशबोर्ड' },
  guides: { en: 'Crop Guides', hi: 'फसल मार्गदर्शिका' },
  assistant: { en: 'AI Farming Assistant', hi: 'एआई कृषि सहायक' },
  crops: { en: 'Crop Recommendation', hi: 'फसल सुझाव' },
  disease: { en: 'Crop Doctor', hi: 'फसल डॉक्टर' },
  weather: { en: 'Weather Intelligence', hi: 'मौसम जानकारी' },
  soil: { en: 'Fertilizer & Soil', hi: 'उर्वरक और मिट्टी' },
  irrigation: { en: 'Smart Irrigation', hi: 'स्मार्ट सिंचाई' },
  mandi: { en: 'Mandi Prices', hi: 'मंडी भाव' },
  schemes: { en: 'Government Schemes', hi: 'सरकारी योजनाएं' },
  about: { en: 'About', hi: 'हमारे बारे में' },
  contact: { en: 'Contact', hi: 'संपर्क' },
  help: { en: 'Help & FAQ', hi: 'सहायता और प्रश्न' },
  profile: { en: 'My Farm Profile', hi: 'मेरा खेत प्रोफाइल' },
  settings: { en: 'Settings', hi: 'सेटिंग्स' },
};

export const PROTECTED_PAGES: ReadonlySet<NavPageId> = new Set<NavPageId>([
  'dashboard',
  'crops',
  'profile',
]);

export const UI_TEXT = {
  brand: 'KhetSaathi',
  brandName: {
    en: 'KhetSaathi',
    hi: 'खेतसाथी',
  },
  tagline: {
    en: 'Har Kisan Ka Apna AI Saathi.',
    hi: 'हर किसान का अपना AI साथी।',
  },
  landing: {
    navFeatures: { en: 'Features', hi: 'सुविधाएं' },
    navGuides: { en: 'Crop Guides', hi: 'फसल गाइड' },
    navDoctor: { en: 'Crop Doctor', hi: 'फसल डॉक्टर' },
    navMarkets: { en: 'Markets', hi: 'मंडी भाव' },
    navSchemes: { en: 'Schemes', hi: 'योजनाएं' },
    navAbout: { en: 'About', hi: 'हमारे बारे में' },
    navHelp: { en: 'Help', hi: 'सहायता' },
    navContact: { en: 'Contact', hi: 'संपर्क' },
    navOpen: { en: 'My Dashboard', hi: 'मेरा डैशबोर्ड' },
    heroHeadline: {
      en: 'Grow Smarter. Farm Better.',
      hi: 'समझदारी से उगाएं। बेहतर खेती करें।',
    },
    heroSub: {
      en: 'Your trusted AI farming companion for crop guidance, disease identification, weather updates and live mandi prices.',
      hi: 'आपका भरोसेमंद AI कृषि साथी — फसल सलाह, रोग पहचान, मौसम जानकारी और मंडी भाव के लिए।',
    },
    ctaPrimary: { en: 'Explore KhetSaathi', hi: 'खेतसाथी शुरू करें' },
    ctaSecondary: { en: 'Discover Smart Farming', hi: 'स्मार्ट खेती जानें' },
    sectionTitle: {
      en: 'Built for the rhythm of Indian agriculture',
      hi: 'भारतीय खेती की जरूरतों के लिए बनाया गया',
    },
    sectionDesc: {
      en: 'Clear guidance in Hindi and English—grounded in practical field workflows, soil health awareness, and verified government resources.',
      hi: 'हिंदी और अंग्रेजी में सरल सलाह—मिट्टी की सेहत, फसल देखभाल और सत्यापित सरकारी योजनाओं के साथ।',
    },
  },
  common: {
    signInGoogle: { en: 'Sign in with Google', hi: 'Google से साइन इन करें' },
    signOut: { en: 'Sign out', hi: 'लॉग आउट' },
    guestMode: { en: 'Guest mode', hi: 'अतिथि मोड' },
    signedIn: { en: 'Signed in', hi: 'साइन इन' },
    save: { en: 'Save', hi: 'सहेजें' },
    saving: { en: 'Saving…', hi: 'सहेजा जा रहा है…' },
    saved: { en: 'Saved', hi: 'सहेजा गया' },
    cancel: { en: 'Cancel', hi: 'रद्द करें' },
    delete: { en: 'Delete', hi: 'हटाएं' },
    loading: { en: 'Loading…', hi: 'लोड हो रहा है…' },
    tryAgain: { en: 'Try Again', hi: 'पुनः प्रयास करें' },
    viewAll: { en: 'View all', hi: 'सभी देखें' },
    backToHome: { en: 'Landing page', hi: 'मुख्य पृष्ठ' },
    notifications: { en: 'Notifications', hi: 'सूचनाएं' },
    noNotifications: { en: 'No active alerts right now.', hi: 'अभी कोई नई सूचना नहीं है।' },
    unavailable: { en: 'Unavailable', hi: 'उपलब्ध नहीं' },
    estimatedNote: {
      en: 'Guidance is informational and estimated. Always verify locally with your Krishi Vigyan Kendra (KVK) or district agriculture officer.',
      hi: 'यह सलाह केवल सामान्य जानकारी के लिए है। किसी भी गंभीर निर्णय या दवा छिड़काव से पहले अपने नजदीकी कृषि विज्ञान केंद्र (KVK) से परामर्श करें।',
    },
  },
};

export function t(entry: { en: string; hi: string }, lang: Language): string {
  return entry[lang] || entry.en;
}
