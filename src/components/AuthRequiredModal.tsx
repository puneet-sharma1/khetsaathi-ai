import React, { useEffect } from 'react';
import { Lock, Loader2, ShieldCheck, X } from 'lucide-react';
import { t, UI_TEXT } from '../i18n';
import type { Language, NavPageId } from '../types';

export type AuthModalReason = NavPageId | 'save-history' | 'save-record';

interface AuthRequiredModalProps {
  open: boolean;
  reason: AuthModalReason | null;
  language: Language;
  signingIn?: boolean;
  error?: string | null;
  onClose: () => void;
  onSignIn: () => void;
}

const REASON_COPY: Record<
  AuthModalReason,
  { titleEn: string; titleHi: string; descEn: string; descHi: string }
> = {
  dashboard: {
    titleEn: 'Sign in for your Personal Dashboard',
    titleHi: 'व्यक्तिगत डैशबोर्ड के लिए साइन इन करें',
    descEn:
      'Your personal dashboard displays your saved farm details, weather alerts for your district, recent AI chats, and farming records.',
    descHi:
      'आपका व्यक्तिगत डैशबोर्ड आपके खेत विवरण, जिले का मौसम, पुरानी एआई चैट और सहेजे गए रिकॉर्ड सुरक्षित रूप से दिखाता है।',
  },
  profile: {
    titleEn: 'Sign in to manage your Farm Profile',
    titleHi: 'खेत प्रोफाइल सहेजने के लिए साइन इन करें',
    descEn:
      'Save your state, district, soil type, irrigation setup, and crops securely to your account so guidance is tailored to your farm.',
    descHi:
      'अपना राज्य, जिला, मिट्टी, सिंचाई साधन और मुख्य फसलें सुरक्षित रूप से सहेजें ताकि हर सलाह आपके खेत के अनुरूप हो।',
  },
  crops: {
    titleEn: 'Sign in for Personalized Crop Recommendations',
    titleHi: 'व्यक्तिगत फसल सुझाव के लिए साइन इन करें',
    descEn:
      'Personalized crop plans use your farm land, soil, water, and location and save each report privately in your account history.',
    descHi:
      'व्यक्तिगत फसल सुझाव आपकी जमीन, मिट्टी, पानी और स्थान का उपयोग करते हैं और हर रिपोर्ट आपके खाते में सुरक्षित रखते हैं।',
  },
  'save-history': {
    titleEn: 'Sign in to save your AI & screening history',
    titleHi: 'चैट व जांच इतिहास सहेजने के लिए साइन इन करें',
    descEn:
      'You can explore general questions and previews as a guest. Sign in with Google to save conversations, leaf reports, and records privately.',
    descHi:
      'अतिथि के रूप में आप सामान्य सवाल पूछ सकते हैं। बातचीत, पत्ती जांच रिपोर्ट और रिकॉर्ड सहेजने के लिए Google से साइन इन करें।',
  },
  'save-record': {
    titleEn: 'Sign in to save farming records',
    titleHi: 'खेती रिकॉर्ड सहेजने के लिए साइन इन करें',
    descEn:
      'Keep your soil guidance, irrigation plans, and notes linked securely to your personal account across devices.',
    descHi:
      'अपनी मिट्टी सलाह, सिंचाई योजना और खेती नोट्स सुरक्षित रूप से अपने खाते में सहेजें।',
  },
  guides: {
    titleEn: 'Sign in to KhetSaathi',
    titleHi: 'खेतसाथी में साइन इन करें',
    descEn: 'Sign in with Google to unlock personal farm tracking and saved history.',
    descHi: 'व्यक्तिगत खेत ट्रैकिंग और सहेजे गए इतिहास के लिए Google से साइन इन करें।',
  },
  assistant: {
    titleEn: 'Sign in to save AI conversations',
    titleHi: 'एआई बातचीत सहेजने के लिए साइन इन करें',
    descEn:
      'Guest questions work without an account. Sign in to save and revisit past conversations and personalize advice with your farm profile.',
    descHi:
      'अतिथि के रूप में भी सवाल पूछ सकते हैं। पुरानी बातचीत सहेजने और खेत के अनुसार सलाह पाने के लिए साइन इन करें।',
  },
  disease: {
    titleEn: 'Sign in to save leaf screening history',
    titleHi: 'पत्ती जांच इतिहास सहेजने के लिए साइन इन करें',
    descEn:
      'Sign in with Google to keep a private timeline of your uploaded crop leaf analyses.',
    descHi:
      'अपनी पत्ती जांच रिपोर्टों का निजी इतिहास सुरक्षित रखने के लिए Google से साइन इन करें।',
  },
  weather: {
    titleEn: 'Sign in to save your weather district',
    titleHi: 'अपना मौसम जिला सहेजने के लिए साइन इन करें',
    descEn: 'Public weather lookup is free for guests. Sign in to save your home farm district.',
    descHi: 'सामान्य मौसम खोज बिना लॉगिन उपलब्ध है। अपना जिला सहेजने के लिए साइन इन करें।',
  },
  mandi: {
    titleEn: 'Sign in to save mandi preferences',
    titleHi: 'मंडी प्राथमिकताएं सहेजने के लिए साइन इन करें',
    descEn: 'Public mandi prices are open to everyone. Sign in to save your farm profile.',
    descHi: 'मंडी भाव सभी के लिए खुले हैं। अपना खेत प्रोफाइल सहेजने के लिए साइन इन करें।',
  },
  soil: {
    titleEn: 'Sign in to save soil records',
    titleHi: 'मिट्टी रिकॉर्ड सहेजने के लिए साइन इन करें',
    descEn: 'Sign in to store soil health guidance privately in your account.',
    descHi: 'मिट्टी स्वास्थ्य सलाह को निजी रूप से अपने खाते में सहेजने के लिए साइन इन करें।',
  },
  irrigation: {
    titleEn: 'Sign in to save irrigation schedules',
    titleHi: 'सिंचाई योजना सहेजने के लिए साइन इन करें',
    descEn: 'Sign in to save your irrigation plans and notes across sessions.',
    descHi: 'अपनी सिंचाई योजनाएं और नोट्स सुरक्षित रखने के लिए साइन इन करें।',
  },
  schemes: {
    titleEn: 'Sign in to KhetSaathi',
    titleHi: 'खेतसाथी में साइन इन करें',
    descEn: 'Sign in with Google to access your personal farming workspace.',
    descHi: 'अपने व्यक्तिगत कृषि डैशबोर्ड के लिए Google से साइन इन करें।',
  },
  about: {
    titleEn: 'Sign in to KhetSaathi',
    titleHi: 'खेतसाथी में साइन इन करें',
    descEn: 'Sign in with Google to save your farm details and AI history.',
    descHi: 'अपना खेत विवरण और एआई इतिहास सहेजने के लिए Google से साइन इन करें।',
  },
  contact: {
    titleEn: 'Sign in to KhetSaathi',
    titleHi: 'खेतसाथी में साइन इन करें',
    descEn: 'Sign in with Google to save your farm details and AI history.',
    descHi: 'अपना खेत विवरण और एआई इतिहास सहेजने के लिए Google से साइन इन करें।',
  },
  help: {
    titleEn: 'Sign in to KhetSaathi',
    titleHi: 'खेतसाथी में साइन इन करें',
    descEn: 'Sign in with Google to save your farm details and AI history.',
    descHi: 'अपना खेत विवरण और एआई इतिहास सहेजने के लिए Google से साइन इन करें।',
  },
  settings: {
    titleEn: 'Sign in to sync your preferences',
    titleHi: 'प्राथमिकताएं सिंक करने के लिए साइन इन करें',
    descEn: 'Sign in with Google to sync language and alert settings across devices.',
    descHi: 'सभी डिवाइस पर भाषा और अलर्ट सेटिंग्स सिंक करने के लिए साइन इन करें।',
  },
};

export const AuthRequiredModal: React.FC<AuthRequiredModalProps> = ({
  open,
  reason,
  language,
  signingIn = false,
  error,
  onClose,
  onSignIn,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !reason) return null;

  const copy = REASON_COPY[reason];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#102D1C]/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/12 shadow-2xl p-6 sm:p-7 space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 p-1.5 rounded-lg text-[#75563B] hover:text-[#102D1C] hover:bg-[#F7F5ED] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-11 h-11 rounded-xl bg-[#F7F5ED] border border-[#39834B]/25 flex items-center justify-center text-[#102D1C]">
          <Lock className="w-5 h-5 text-[#39834B]" />
        </div>

        <div>
          <h2 id="auth-modal-title" className="text-xl font-bold text-[#102D1C] pr-6">
            {language === 'hi' ? copy.titleHi : copy.titleEn}
          </h2>
          <p className="mt-2 text-sm text-[#183D27]/80 leading-relaxed">
            {language === 'hi' ? copy.descHi : copy.descEn}
          </p>
        </div>

        <div className="rounded-xl bg-[#F7F5ED]/75 border border-[#102D1C]/8 p-3.5 flex items-start gap-2.5 text-xs text-[#183D27]/85">
          <ShieldCheck className="w-4 h-4 text-[#39834B] shrink-0 mt-0.5" />
          <span>
            {language === 'hi'
              ? 'आपका खेत विवरण, चैट और जांच रिपोर्ट केवल आपके खाते में निजी रहती हैं और Firebase Auth द्वारा सुरक्षित हैं।'
              : 'Your farm profile, chats, and screening history stay strictly private to your account via verified Firebase Authentication.'}
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-900"
          >
            {error}
          </div>
        )}

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            disabled={signingIn}
            onClick={onSignIn}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#102D1C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#183D27] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{t(UI_TEXT.common.signInGoogle, language)}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl border border-[#102D1C]/15 text-sm font-medium text-[#183D27] hover:bg-[#F7F5ED] transition-colors cursor-pointer"
          >
            {language === 'hi' ? 'अतिथि के रूप में देखते रहें' : 'Continue browsing as guest'}
          </button>
        </div>
      </div>
    </div>
  );
};
