import React, { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { AppShell } from './components/AppShell';
import { AssistantView } from './components/AssistantView';
import { AuthRequiredModal, type AuthModalReason } from './components/AuthRequiredModal';
import { CropRecommendationView } from './components/CropRecommendationView';
import { DashboardView } from './components/DashboardView';
import { DiseaseDetectionView } from './components/DiseaseDetectionView';
import { FloatingAiAssistant } from './components/FloatingAiAssistant';
import { IrrigationView } from './components/IrrigationView';
import { LandingView } from './components/LandingView';
import { MandiView } from './components/MandiView';
import { ProfileView } from './components/ProfileView';
import { AboutView, ContactView, CropGuidesView, HelpView } from './components/PublicInfoViews';
import { SchemesView } from './components/SchemesView';
import { SettingsView } from './components/SettingsView';
import { SoilAssistantView } from './components/SoilAssistantView';
import { WeatherView } from './components/WeatherView';
import { NAV_LABELS, PROTECTED_PAGES, t } from './i18n';
import { auth, authFetch, logOut, signInWithGoogle } from './lib/firebase';
import type {
  ChatMessage,
  ConversationSummary,
  FarmData,
  IntegrationStatus,
  Language,
  NavPageId,
  ProfileData,
  WeatherResponse,
} from './types';

function shouldAutostartDashboard(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const [inDashboard, setInDashboard] = useState<boolean>(shouldAutostartDashboard);
  const [activePage, setActivePage] = useState<NavPageId>('guides');
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('krishimitra_lang');
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [farm, setFarm] = useState<FarmData | null>(null);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [pendingConversationId, setPendingConversationId] = useState<number | null>(null);
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authModalReason, setAuthModalReason] = useState<AuthModalReason | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const pendingPageAfterAuthRef = useRef<NavPageId | null>(null);

  // Shared chat state synced across FloatingAiAssistant and full AssistantView
  const [floatingOpen, setFloatingOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatConversationId, setChatConversationId] = useState<number | undefined>(undefined);

  const [integrationStatus, setIntegrationStatus] = useState<IntegrationStatus>({
    gemini: true,
    weather: false,
    agmarknet: false,
  });

  const handleLanguageChange = (next: Language) => {
    setLanguage(next);
    try {
      window.localStorage.setItem('krishimitra_lang', next);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    document.title =
      language === 'hi'
        ? 'खेतसाथी (KhetSaathi) — हर किसान का अपना AI साथी'
        : 'KhetSaathi (खेतसाथी) — Har Kisan Ka Apna AI Saathi';
  }, [language]);

  const loadIntegrationStatus = useCallback(() => {
    fetch('/api/integrations/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setIntegrationStatus(d);
      })
      .catch(() => {});
  }, []);

  const loadUserData = useCallback(async () => {
    if (!auth.currentUser) {
      setProfile(null);
      setFarm(null);
      setConversations([]);
      return;
    }
    try {
      const [pResp, fResp, cResp] = await Promise.all([
        authFetch('/api/profile'),
        authFetch('/api/farm'),
        authFetch('/api/conversations'),
      ]);
      if (pResp.ok) {
        const pd = await pResp.json();
        setProfile(pd.profile ?? null);
        if (pd.profile?.preferredLanguage === 'hi' || pd.profile?.preferredLanguage === 'en') {
          setLanguage(pd.profile.preferredLanguage);
        }
      }
      if (fResp.ok) {
        const fd = await fResp.json();
        setFarm(fd.farm ?? null);
      }
      if (cResp.ok) {
        const cd = await cResp.json();
        setConversations(cd.conversations ?? []);
      }
    } catch (err) {
      console.error('Failed to sync account data:', err);
    }
  }, []);

  const refreshConversations = useCallback(() => {
    if (!auth.currentUser) return;
    authFetch('/api/conversations')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.conversations) setConversations(d.conversations);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadIntegrationStatus();
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        void loadUserData();
      } else {
        setProfile(null);
        setFarm(null);
        setConversations([]);
      }
    });
    return () => unsub();
  }, [loadIntegrationStatus, loadUserData]);

  // Load weather for the farmer's saved district/state only (never hardcode a fallback city)
  useEffect(() => {
    const savedDistrict = farm?.district || profile?.district || '';
    const savedState = farm?.state || profile?.state || '';
    const params = new URLSearchParams();
    if (savedDistrict) params.set('district', savedDistrict);
    if (savedState) params.set('state', savedState);
    const query = params.toString();

    fetch(query ? `/api/weather?${query}` : '/api/weather')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setWeather(d);
      })
      .catch(() => {});
  }, [farm?.district, farm?.state, profile?.district, profile?.state]);

  const openAuthModal = useCallback((reason: AuthModalReason, redirectPage?: NavPageId) => {
    setAuthError(null);
    pendingPageAfterAuthRef.current = redirectPage ?? null;
    setAuthModalReason(reason);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalReason(null);
    setAuthError(null);
    pendingPageAfterAuthRef.current = null;
  }, []);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
      const target = pendingPageAfterAuthRef.current;
      pendingPageAfterAuthRef.current = null;
      setAuthModalReason(null);
      if (target) {
        setActivePage(target);
        setInDashboard(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      console.error('Sign in failed:', err);
      setAuthError(
        language === 'hi'
          ? 'Google साइन-इन पूरा नहीं हो सका। कृपया पुनः प्रयास करें।'
          : 'Google Sign-In could not be completed. Please try again.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setProfile(null);
    setFarm(null);
    setConversations([]);
    setPendingConversationId(null);
    setChatMessages([]);
    setChatConversationId(undefined);
    setAuthModalReason(null);
    pendingPageAfterAuthRef.current = null;
    setActivePage((current) => (PROTECTED_PAGES.has(current) ? 'guides' : current));
  };

  const navigateTo = useCallback(
    (page: NavPageId) => {
      if (!auth.currentUser && PROTECTED_PAGES.has(page)) {
        openAuthModal(page, page);
        return;
      }
      setActivePage(page);
      setInDashboard(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [openAuthModal],
  );

  const handleEnterPlatform = (page?: NavPageId) => {
    const target: NavPageId = page ?? (user ? 'dashboard' : 'guides');
    navigateTo(target);
  };

  const handleOpenConversation = (id: number) => {
    if (!auth.currentUser) {
      openAuthModal('save-history', 'assistant');
      return;
    }
    setPendingConversationId(id);
    setActivePage('assistant');
    setInDashboard(true);
  };

  const getFloatingPageContext = (): { pageLabel: string; pageContext: string } => {
    if (!inDashboard) {
      return {
        pageLabel: language === 'hi' ? 'मुख्य पृष्ठ' : 'Home',
        pageContext:
          'Public Landing Page introducing KhetSaathi tools (Crop Guides, Mandi Prices, Weather, AI Crop Doctor, Soil & Irrigation).',
      };
    }
    const label = t(NAV_LABELS[activePage], language);
    const descriptions: Record<NavPageId, string> = {
      dashboard: 'Personal Farmer Dashboard overview.',
      guides: 'Public Crop Guides covering Rabi and Kharif Indian crops.',
      assistant: 'AI Farming Assistant full chat workspace.',
      crops: 'Personalized Crop Recommendation tool.',
      disease: 'AI Crop Doctor leaf photo screening page.',
      weather: 'Public Weather Intelligence district lookup page.',
      soil: 'Fertilizer & Soil Health guidance page.',
      irrigation: 'Smart Irrigation planning page.',
      mandi: 'Public APMC Mandi Prices search page (data.gov.in Agmarknet).',
      schemes: 'Indian Government Agriculture Schemes directory.',
      about: 'Public About KhetSaathi page.',
      contact: 'Public Contact & Kisan Call Centre helpline page.',
      help: 'Public Help & FAQ page.',
      profile: 'Personal Farm Profile management page.',
      settings: 'Language and application settings page.',
    };
    return {
      pageLabel: label,
      pageContext: descriptions[activePage],
    };
  };

  const floatingCtx = getFloatingPageContext();

  return (
    <>
      {!inDashboard ? (
        <LandingView
          language={language}
          onLanguageChange={handleLanguageChange}
          onEnterPlatform={handleEnterPlatform}
        />
      ) : (
        <AppShell
          activePage={activePage}
          onNavigate={navigateTo}
          onBackToLanding={() => setInDashboard(false)}
          language={language}
          onLanguageChange={handleLanguageChange}
          user={user}
          onSignIn={() => openAuthModal('dashboard', 'dashboard')}
          onSignOut={() => void handleSignOut()}
          integrationStatus={integrationStatus}
        >
          {authError && !authModalReason && (
            <div
              role="alert"
              className="mb-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900"
            >
              {authError}
            </div>
          )}

          {activePage === 'dashboard' &&
            (user ? (
              <DashboardView
                language={language}
                profile={profile}
                farm={farm}
                userEmail={user.email}
                userDisplayName={user.displayName}
                conversations={conversations}
                weather={weather}
                integrationStatus={integrationStatus}
                onNavigate={navigateTo}
                onOpenConversation={handleOpenConversation}
                onSignIn={() => openAuthModal('dashboard', 'dashboard')}
              />
            ) : (
              <CropGuidesView
                language={language}
                userSignedIn={false}
                onNavigate={navigateTo}
                onRequestSignIn={(target) => openAuthModal(target, target)}
              />
            ))}

          {activePage === 'guides' && (
            <CropGuidesView
              language={language}
              userSignedIn={Boolean(user)}
              onNavigate={navigateTo}
              onRequestSignIn={(target) => openAuthModal(target, target)}
            />
          )}

          {activePage === 'assistant' && (
            <AssistantView
              language={language}
              farm={user ? farm : null}
              userSignedIn={Boolean(user)}
              conversations={conversations}
              initialConversationId={pendingConversationId}
              onConversationsChange={refreshConversations}
              onClearInitialConversation={() => setPendingConversationId(null)}
              messages={chatMessages}
              activeConversationId={chatConversationId}
              onMessagesChange={setChatMessages}
              onConversationIdChange={setChatConversationId}
              onRequestSignIn={() => openAuthModal('save-history', 'assistant')}
            />
          )}

          {activePage === 'crops' &&
            (user ? (
              <CropRecommendationView language={language} farm={farm} userSignedIn={true} />
            ) : (
              <CropGuidesView
                language={language}
                userSignedIn={false}
                onNavigate={navigateTo}
                onRequestSignIn={(target) => openAuthModal(target, target)}
              />
            ))}

          {activePage === 'disease' && (
            <DiseaseDetectionView
              language={language}
              userSignedIn={Boolean(user)}
              onRequestSignIn={() => openAuthModal('save-history', 'disease')}
            />
          )}

          {activePage === 'weather' && (
            <WeatherView
              language={language}
              farm={user ? farm : null}
              weather={weather}
              onWeatherFetched={setWeather}
            />
          )}

          {activePage === 'soil' && (
            <SoilAssistantView language={language} farm={user ? farm : null} />
          )}

          {activePage === 'irrigation' && (
            <IrrigationView language={language} farm={user ? farm : null} weather={weather} />
          )}

          {activePage === 'mandi' && <MandiView language={language} />}

          {activePage === 'schemes' && <SchemesView language={language} />}

          {activePage === 'about' && <AboutView language={language} onNavigate={navigateTo} />}

          {activePage === 'contact' && (
            <ContactView language={language} onNavigate={navigateTo} />
          )}

          {activePage === 'help' && <HelpView language={language} onNavigate={navigateTo} />}

          {activePage === 'profile' &&
            (user ? (
              <ProfileView
                language={language}
                userSignedIn={true}
                userEmail={user.email}
                profile={profile}
                farm={farm}
                onSignIn={() => openAuthModal('profile', 'profile')}
                onSaved={() => void loadUserData()}
              />
            ) : (
              <CropGuidesView
                language={language}
                userSignedIn={false}
                onNavigate={navigateTo}
                onRequestSignIn={(target) => openAuthModal(target, target)}
              />
            ))}

          {activePage === 'settings' && (
            <SettingsView
              language={language}
              onLanguageChange={handleLanguageChange}
              userSignedIn={Boolean(user)}
              profile={user ? profile : null}
              integrationStatus={integrationStatus}
              onSignOut={() => void handleSignOut()}
              onProfileUpdated={() => void loadUserData()}
            />
          )}
        </AppShell>
      )}

      {/* Always-available Floating KhetSaathi AI Assistant */}
      <FloatingAiAssistant
        open={floatingOpen}
        onToggle={() => setFloatingOpen((prev) => !prev)}
        onClose={() => setFloatingOpen(false)}
        language={language}
        userSignedIn={Boolean(user)}
        farm={user ? farm : null}
        pageLabel={floatingCtx.pageLabel}
        pageContext={floatingCtx.pageContext}
        messages={chatMessages}
        conversationId={chatConversationId}
        onMessagesChange={setChatMessages}
        onConversationIdChange={setChatConversationId}
        onConversationsUpdated={refreshConversations}
        onRequestSignIn={() => {
          setFloatingOpen(false);
          openAuthModal('save-history');
        }}
      />

      {/* Smart Authentication Modal for Protected Features */}
      <AuthRequiredModal
        open={authModalReason !== null}
        reason={authModalReason}
        language={language}
        signingIn={signingIn}
        error={authError}
        onClose={closeAuthModal}
        onSignIn={() => void handleSignIn()}
      />
    </>
  );
}
