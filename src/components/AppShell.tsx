import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  CloudSun,
  Droplets,
  FlaskConical,
  HelpCircle,
  Home,
  Info,
  Landmark,
  Leaf,
  Lock,
  LogOut,
  Menu,
  MessageSquareText,
  Phone,
  Settings,
  Sprout,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { NAV_LABELS, PROTECTED_PAGES, t, UI_TEXT } from '../i18n';
import type { IntegrationStatus, Language, NavPageId } from '../types';
import { KhetSaathiMark } from './BrandMark';

interface AppShellProps {
  activePage: NavPageId;
  onNavigate: (page: NavPageId) => void;
  onBackToLanding: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  user: FirebaseUser | null;
  onSignIn: () => void;
  onSignOut: () => void;
  integrationStatus: IntegrationStatus;
  children: React.ReactNode;
}

const WORKSPACE_NAV_ITEMS: Array<{
  id: NavPageId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', icon: Home },
  { id: 'assistant', icon: MessageSquareText },
  { id: 'crops', icon: Sprout },
  { id: 'disease', icon: Leaf },
  { id: 'weather', icon: CloudSun },
  { id: 'soil', icon: FlaskConical },
  { id: 'irrigation', icon: Droplets },
  { id: 'mandi', icon: TrendingUp },
  { id: 'profile', icon: User },
];

const PUBLIC_NAV_ITEMS: Array<{
  id: NavPageId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'guides', icon: BookOpen },
  { id: 'schemes', icon: Landmark },
  { id: 'about', icon: Info },
  { id: 'help', icon: HelpCircle },
  { id: 'contact', icon: Phone },
  { id: 'settings', icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({
  activePage,
  onNavigate,
  onBackToLanding,
  language,
  onLanguageChange,
  user,
  onSignIn,
  onSignOut,
  integrationStatus,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const notifications = [
    ...(!integrationStatus.weather
      ? [
          {
            id: 'weather-setup',
            title:
              language === 'hi' ? 'मौसम एपीआई सेटअप लंबित' : 'Live Weather API Setup Pending',
            body:
              language === 'hi'
                ? 'रियल-टाइम मौसम के लिए Settings > Secrets में WEATHER_API_KEY जोड़ें।'
                : 'Add WEATHER_API_KEY in Settings > Secrets to enable live district forecasts.',
            page: 'weather' as NavPageId,
          },
        ]
      : []),
    ...(!integrationStatus.agmarknet
      ? [
          {
            id: 'mandi-setup',
            title:
              language === 'hi' ? 'मंडी भाव एपीआई सेटअप लंबित' : 'Agmarknet API Setup Pending',
            body:
              language === 'hi'
                ? 'दैनिक मंडी भाव के लिए data.gov.in से AGMARKNET_API_KEY जोड़ें।'
                : 'Add AGMARKNET_API_KEY from data.gov.in to load live APMC mandi prices.',
            page: 'mandi' as NavPageId,
          },
        ]
      : []),
    ...(!user
      ? [
          {
            id: 'sign-in-tip',
            title:
              language === 'hi' ? 'रिकॉर्ड सहेजने के लिए साइन इन करें' : 'Sign in to sync your farm',
            body:
              language === 'hi'
                ? 'अपनी चैट, फसल सुझाव और रोग जांच इतिहास सुरक्षित रखने के लिए Google से साइन इन करें।'
                : 'Sign in with Google to save your farm profile, chat history, and crop analyses.',
            page: 'profile' as NavPageId,
          },
        ]
      : []),
  ];

  const handleNavClick = (id: NavPageId) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F5ED] text-[#102D1C] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[260px] lg:shrink-0 bg-[#102D1C] text-[#F7F5ED] sticky top-0 h-screen">
        <div className="px-6 h-16 flex items-center justify-between border-b border-[#FFFFFF]/10 shrink-0">
          <button
            type="button"
            onClick={onBackToLanding}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-[#183D27] border border-[#A8C5A2]/30 flex items-center justify-center shrink-0">
              <KhetSaathiMark className="w-6 h-6" />
            </span>
            <span className="text-base font-bold tracking-tight text-[#FFFFFF] whitespace-nowrap">
              {t(UI_TEXT.brandName, language)}
            </span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4" aria-label="Main navigation">
          <div className="space-y-0.5">
            <p className="px-3.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#A8C5A2]/65">
              {language === 'hi' ? 'कृषि टूल' : 'Farming Tools'}
            </p>
            {WORKSPACE_NAV_ITEMS.map(({ id, icon: Icon }) => {
              const active = activePage === id;
              const locked = !user && PROTECTED_PAGES.has(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavClick(id)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left ${
                    active
                      ? 'bg-[#183D27] text-[#FFFFFF]'
                      : 'text-[#A8C5A2] hover:bg-[#183D27]/60 hover:text-[#FFFFFF]'
                  }`}
                  aria-current={active ? 'page' : undefined}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${active ? 'text-[#D9A441]' : 'text-[#A8C5A2]'}`}
                    />
                    <span className="truncate">{t(NAV_LABELS[id], language)}</span>
                  </span>
                  {locked && (
                    <Lock
                      className="w-3.5 h-3.5 shrink-0 text-[#A8C5A2]/65"
                      aria-label={language === 'hi' ? 'साइन इन आवश्यक' : 'Sign in required'}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-0.5 pt-2 border-t border-[#FFFFFF]/10">
            <p className="px-3.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#A8C5A2]/65">
              {language === 'hi' ? 'सार्वजनिक जानकारी' : 'Public Info'}
            </p>
            {PUBLIC_NAV_ITEMS.map(({ id, icon: Icon }) => {
              const active = activePage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavClick(id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left ${
                    active
                      ? 'bg-[#183D27] text-[#FFFFFF]'
                      : 'text-[#A8C5A2] hover:bg-[#183D27]/60 hover:text-[#FFFFFF]'
                  }`}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-[#D9A441]' : 'text-[#A8C5A2]'}`}
                  />
                  <span className="truncate">{t(NAV_LABELS[id], language)}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-[#FFFFFF]/10 shrink-0">
          {user ? (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleNavClick('profile')}
                className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#39834B] text-[#FFFFFF] flex items-center justify-center text-xs font-bold shrink-0">
                  {(user.displayName || user.email || 'F').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#FFFFFF] truncate">
                    {user.displayName || user.email?.split('@')[0]}
                  </p>
                  <p className="text-[11px] text-[#A8C5A2] truncate">{user.email}</p>
                </div>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                title={t(UI_TEXT.common.signOut, language)}
                aria-label={t(UI_TEXT.common.signOut, language)}
                className="p-2 rounded-lg text-[#A8C5A2] hover:text-[#FFFFFF] hover:bg-[#183D27] transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="w-full py-2.5 px-3 text-xs font-semibold rounded-xl bg-[#D9A441] text-[#102D1C] hover:bg-[#c89331] transition-colors cursor-pointer"
            >
              {t(UI_TEXT.common.signInGoogle, language)}
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#102D1C]/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[82vw] bg-[#102D1C] text-[#F7F5ED] flex flex-col h-full">
            <div className="px-5 h-16 flex items-center justify-between border-b border-[#FFFFFF]/10">
              <span className="inline-flex items-center gap-2 text-base font-bold text-[#FFFFFF]">
                <span className="w-7 h-7 rounded-lg bg-[#183D27] border border-[#A8C5A2]/30 flex items-center justify-center shrink-0">
                  <KhetSaathiMark className="w-5 h-5" />
                </span>
                <span>{t(UI_TEXT.brandName, language)}</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-[#A8C5A2] hover:text-[#FFFFFF] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
              <div className="space-y-0.5">
                <p className="px-3.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#A8C5A2]/65">
                  {language === 'hi' ? 'कृषि टूल' : 'Farming Tools'}
                </p>
                {WORKSPACE_NAV_ITEMS.map(({ id, icon: Icon }) => {
                  const active = activePage === id;
                  const locked = !user && PROTECTED_PAGES.has(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleNavClick(id)}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left ${
                        active
                          ? 'bg-[#183D27] text-[#FFFFFF]'
                          : 'text-[#A8C5A2] hover:bg-[#183D27]/60 hover:text-[#FFFFFF]'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${active ? 'text-[#D9A441]' : 'text-[#A8C5A2]'}`}
                        />
                        <span className="truncate">{t(NAV_LABELS[id], language)}</span>
                      </span>
                      {locked && (
                        <Lock className="w-3.5 h-3.5 shrink-0 text-[#A8C5A2]/65" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-0.5 pt-2 border-t border-[#FFFFFF]/10">
                <p className="px-3.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#A8C5A2]/65">
                  {language === 'hi' ? 'सार्वजनिक जानकारी' : 'Public Info'}
                </p>
                {PUBLIC_NAV_ITEMS.map(({ id, icon: Icon }) => {
                  const active = activePage === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleNavClick(id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left ${
                        active
                          ? 'bg-[#183D27] text-[#FFFFFF]'
                          : 'text-[#A8C5A2] hover:bg-[#183D27]/60 hover:text-[#FFFFFF]'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${active ? 'text-[#D9A441]' : 'text-[#A8C5A2]'}`}
                      />
                      <span className="truncate">{t(NAV_LABELS[id], language)}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
            <div className="p-4 border-t border-[#FFFFFF]/10">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  className="w-full py-2.5 px-3 text-xs font-semibold rounded-xl bg-[#183D27] text-[#FFFFFF] hover:bg-[#234C32] cursor-pointer"
                >
                  {t(UI_TEXT.common.signOut, language)}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignIn();
                  }}
                  className="w-full py-2.5 px-3 text-xs font-semibold rounded-xl bg-[#D9A441] text-[#102D1C] cursor-pointer"
                >
                  {t(UI_TEXT.common.signInGoogle, language)}
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#102D1C]/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-[#102D1C] hover:bg-[#F7F5ED] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex items-center gap-2.5">
              <h1 className="text-base sm:text-lg font-bold text-[#102D1C] truncate">
                {t(NAV_LABELS[activePage], language)}
              </h1>
              {!user && (
                <span className="hidden md:inline text-[11px] font-medium text-[#75563B] whitespace-nowrap shrink-0">
                  · {t(UI_TEXT.common.guestMode, language)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Language Switch */}
            <div
              className="flex items-center gap-0.5 p-1 bg-[#F7F5ED] rounded-lg border border-[#102D1C]/10"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  language === 'en'
                    ? 'bg-[#102D1C] text-[#FFFFFF]'
                    : 'text-[#183D27] hover:text-[#102D1C]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('hi')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  language === 'hi'
                    ? 'bg-[#102D1C] text-[#FFFFFF]'
                    : 'text-[#183D27] hover:text-[#102D1C]'
                }`}
              >
                हिन्दी
              </button>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={t(UI_TEXT.common.notifications, language)}
                aria-expanded={notifOpen}
                className="relative p-2 rounded-lg text-[#183D27] hover:bg-[#F7F5ED] transition-colors cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="sr-only">{notifications.length} notices</span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-[#FFFFFF] rounded-2xl border border-[#102D1C]/12 shadow-lg p-4 z-40">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-bold text-[#102D1C]">
                      {t(UI_TEXT.common.notifications, language)}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      aria-label="Close notifications"
                      className="text-[#75563B] hover:text-[#102D1C] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[#183D27]/75 py-2">
                      {t(UI_TEXT.common.noNotifications, language)}
                    </p>
                  ) : (
                    <div className="divide-y divide-[#102D1C]/8">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            onNavigate(n.page);
                          }}
                          className="w-full py-2.5 text-left hover:bg-[#F7F5ED] rounded-lg px-2 transition-colors cursor-pointer"
                        >
                          <p className="text-xs font-semibold text-[#102D1C]">{n.title}</p>
                          <p className="text-xs text-[#183D27]/75 mt-0.5 leading-relaxed">{n.body}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onBackToLanding}
              className="hidden sm:inline-flex px-3 py-1.5 text-xs font-medium text-[#183D27] hover:text-[#102D1C] hover:bg-[#F7F5ED] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(UI_TEXT.common.backToHome, language)}
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-24 max-w-[1320px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
