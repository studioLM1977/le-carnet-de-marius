import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  createDefaultPractical,
  createDefaultProfile,
  createDefaultSettings,
  db,
} from './db/database';
import { seedDemoData } from './lib/demoData';
import { setSoundsEnabled } from './lib/soundEngine';
import type { AppTab } from './types/models';
import { MiniMusicPlayer } from './components/audio/MiniMusicPlayer';
import { MusicBoxProvider } from './components/audio/MusicBoxProvider';
import { MusicBoxSheet } from './components/audio/MusicBoxSheet';
import { PhotoAlbumModal } from './components/gallery/PhotoAlbumModal';
import { BottomNav } from './components/layout/BottomNav';
import { PrintableBook } from './components/print/PrintableBook';
import { GlobalSearchModal } from './components/search/GlobalSearchModal';
import { PinLockScreen } from './components/security/PinLockScreen';
import { StorybookModal } from './components/storybook/StorybookModal';
import { CelebrationProvider } from './components/ui/CelebrationOverlay';
import { Lightbox } from './components/ui/Lightbox';
import { ToastProvider } from './components/ui/Toast';
import { EvolutionPage } from './pages/EvolutionPage';
import { FamilyPage } from './pages/FamilyPage';
import { HomePage } from './pages/HomePage';
import { JournalPage } from './pages/JournalPage';
import { SettingsPage } from './pages/SettingsPage';

function CarnetAppContent() {
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [locked, setLocked] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [albumOpen, setAlbumOpen] = useState(false);
  const [storybookOpen, setStorybookOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; caption?: string } | null>(
    null
  );

  // One-time initialization with demo data for immediate discovery
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const existingProfile = await db.profile.get('main');
        const existingSettings = await db.settings.get('main');
        if (!existingProfile && !existingSettings) {
          await seedDemoData();
        } else {
          if (!existingProfile) await db.profile.put(createDefaultProfile());
          if (!existingSettings) await db.settings.put(createDefaultSettings());
          const existingPractical = await db.practical.get('main');
          if (!existingPractical) await db.practical.put(createDefaultPractical());
        }

        const loadedSettings = await db.settings.get('main');
        if (active && loadedSettings?.pinEnabled && loadedSettings.pinHash) {
          setLocked(true);
        }
      } finally {
        if (active) setReady(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const profile = useLiveQuery(() => db.profile.get('main'), []);
  const settings = useLiveQuery(() => db.settings.get('main'), []);
  const practical = useLiveQuery(() => db.practical.get('main'), []);
  const measurements = useLiveQuery(() => db.measurements.toArray(), []) || [];
  const memories = useLiveQuery(() => db.memories.toArray(), []) || [];
  const monthlyCards = useLiveQuery(() => db.monthlyCards.toArray(), []) || [];
  const relatives = useLiveQuery(() => db.relatives.toArray(), []) || [];
  const guestbook = useLiveQuery(() => db.guestbook.toArray(), []) || [];
  const audioClips = useLiveQuery(() => db.audioClips.toArray(), []) || [];
  const teeth = useLiveQuery(() => db.teeth.toArray(), []) || [];
  const firstWords = useLiveQuery(() => db.firstWords.toArray(), []) || [];
  const tastes = useLiveQuery(() => db.tastes.toArray(), []) || [];

  const soundsEnabled = settings?.soundsEnabled ?? true;
  const animationsEnabled = settings?.animationsEnabled ?? true;

  // Sync dark mode attribute & theme-color meta tag
  useEffect(() => {
    const isDark = Boolean(settings?.darkMode);
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#191E1D' : '#6B9080');
    }
  }, [settings?.darkMode]);

  // Sync sound engine & reduced-motion preference
  useEffect(() => {
    setSoundsEnabled(soundsEnabled);
  }, [soundsEnabled]);

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-reduced-motion',
      animationsEnabled ? 'false' : 'true'
    );
  }, [animationsEnabled]);

  // Scroll to top when switching tabs
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTab]);

  if (!ready || !profile || !settings || !practical) {
    return (
      <div
        className="stationery-bg flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
      >
        <img
          src={`${import.meta.env.BASE_URL}icons/icon-192.png`}
          alt="Le Carnet de Marius"
          className="animate-float-slow h-20 w-20 rounded-3xl shadow-sm"
        />
        <p
          className="font-serif-editorial text-xl font-medium"
          style={{ color: 'var(--ink-primary)' }}
        >
          Le Carnet de Marius
        </p>
        <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
          Ouverture du carnet…
        </p>
      </div>
    );
  }

  return (
    <CelebrationProvider enabled={animationsEnabled}>
      <MusicBoxProvider
        autoPlayOnVisit={settings.autoPlayMusicOnVisit ?? true}
        locked={Boolean(locked && settings.pinEnabled && settings.pinHash)}
      >
        {locked && settings.pinEnabled && settings.pinHash ? (
          <PinLockScreen
            firstName={profile.firstName}
            pinHash={settings.pinHash}
            onUnlock={() => setLocked(false)}
          />
        ) : (
          <div
            className="no-print stationery-bg min-h-dvh"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          >
            <main
              className="mx-auto w-full max-w-xl px-4 pb-32 pt-5 sm:px-5 sm:pt-7"
              style={{ paddingTop: 'max(1.25rem, var(--safe-top))' }}
            >
              {activeTab === 'home' && (
                <HomePage
                  profile={profile}
                  measurements={measurements}
                  memories={memories}
                  monthlyCards={monthlyCards}
                  practical={practical}
                  settings={settings}
                  onNavigate={setActiveTab}
                  onOpenPhoto={(src, caption) => setLightbox({ src, caption })}
                  onOpenSearch={() => setSearchOpen(true)}
                  onOpenAlbum={() => setAlbumOpen(true)}
                  onOpenStorybook={() => setStorybookOpen(true)}
                />
              )}

              {activeTab === 'journal' && (
                <JournalPage
                  profile={profile}
                  memories={memories}
                  audioClips={audioClips}
                  onOpenPhoto={(src, caption) => setLightbox({ src, caption })}
                  onOpenSearch={() => setSearchOpen(true)}
                />
              )}

              {activeTab === 'evolution' && (
                <EvolutionPage
                  profile={profile}
                  monthlyCards={monthlyCards}
                  measurements={measurements}
                  teeth={teeth}
                  firstWords={firstWords}
                  tastes={tastes}
                  audioClips={audioClips}
                  settings={settings}
                />
              )}

              {activeTab === 'family' && (
                <FamilyPage
                  profile={profile}
                  relatives={relatives}
                  guestbook={guestbook}
                  settings={settings}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsPage
                  profile={profile}
                  practical={practical}
                  settings={settings}
                  onLockNow={() => setLocked(true)}
                />
              )}
            </main>

            <MiniMusicPlayer />

            <BottomNav
              activeTab={activeTab}
              onSelect={setActiveTab}
              practicalModeEnabled={settings.practicalModeEnabled}
            />

            <MusicBoxSheet />

            <GlobalSearchModal
              open={searchOpen}
              onClose={() => setSearchOpen(false)}
              data={{
                memories,
                audioClips,
                firstWords,
                tastes,
                relatives,
                guestbook,
                measurements,
                appointments: practical.appointments,
              }}
              onNavigate={setActiveTab}
            />

            <PhotoAlbumModal
              open={albumOpen}
              onClose={() => setAlbumOpen(false)}
              profile={profile}
              memories={memories}
              monthlyCards={monthlyCards}
              relatives={relatives}
            />

            <StorybookModal
              open={storybookOpen}
              onClose={() => setStorybookOpen(false)}
              profile={profile}
              monthlyCards={monthlyCards}
              memories={memories}
              guestbook={guestbook}
              teeth={teeth}
              firstWords={firstWords}
              tastes={tastes}
              audioClips={audioClips}
            />

            <Lightbox
              src={lightbox?.src || null}
              caption={lightbox?.caption}
              onClose={() => setLightbox(null)}
            />
          </div>
        )}

        {/* A4 Print / PDF view revealed strictly via @media print */}
        <PrintableBook
          profile={profile}
          measurements={measurements}
          memories={memories}
          monthlyCards={monthlyCards}
          relatives={relatives}
          guestbook={guestbook}
          teeth={teeth}
          audioClips={audioClips}
          firstWords={firstWords}
          tastes={tastes}
        />
      </MusicBoxProvider>
    </CelebrationProvider>
  );
}

export function App() {
  return (
    <ToastProvider>
      <CarnetAppContent />
    </ToastProvider>
  );
}

export default App;
