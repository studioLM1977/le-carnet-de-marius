import { useEffect, useState } from 'react';
import { Settings, SlidersHorizontal } from 'lucide-react';
import type { AppSettings, BabyProfile, PracticalData } from '../types/models';
import { PracticalPanel } from '../components/practical/PracticalPanel';
import { SettingsPanel } from '../components/settings/SettingsPanel';

interface SettingsPageProps {
  profile: BabyProfile;
  practical: PracticalData;
  settings: AppSettings;
  onLockNow: () => void;
}

export function SettingsPage({
  profile,
  practical,
  settings,
  onLockNow,
}: SettingsPageProps) {
  const [subTab, setSubTab] = useState<'practical' | 'settings'>(
    settings.practicalModeEnabled ? 'practical' : 'settings'
  );

  useEffect(() => {
    if (!settings.practicalModeEnabled && subTab === 'practical') {
      setSubTab('settings');
    }
  }, [settings.practicalModeEnabled, subTab]);

  return (
    <div className="animate-page-reveal space-y-4">
      <div>
        <h1
          className="font-serif-editorial text-2xl font-medium tracking-tight"
          style={{ color: 'var(--ink-primary)' }}
        >
          {settings.practicalModeEnabled ? 'Utiles & Réglages' : 'Réglages'}
        </h1>
        <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
          {settings.practicalModeEnabled
            ? 'Outils du quotidien, sauvegardes, impression et confidentialité'
            : 'Sauvegardes, impression, apparence et confidentialité'}
        </p>
      </div>

      {settings.practicalModeEnabled && (
        <div
          className="grid grid-cols-2 rounded-2xl p-1"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          <button
            type="button"
            onClick={() => setSubTab('practical')}
            className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all"
            style={{
              backgroundColor: subTab === 'practical' ? 'var(--bg-card)' : 'transparent',
              color: subTab === 'practical' ? 'var(--ink-primary)' : 'var(--ink-muted)',
              boxShadow: subTab === 'practical' ? 'var(--shadow-card)' : 'none',
            }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Pratique
          </button>
          <button
            type="button"
            onClick={() => setSubTab('settings')}
            className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all"
            style={{
              backgroundColor: subTab === 'settings' ? 'var(--bg-card)' : 'transparent',
              color: subTab === 'settings' ? 'var(--ink-primary)' : 'var(--ink-muted)',
              boxShadow: subTab === 'settings' ? 'var(--shadow-card)' : 'none',
            }}
          >
            <Settings className="h-3.5 w-3.5" />
            Réglages
          </button>
        </div>
      )}

      {settings.practicalModeEnabled && subTab === 'practical' ? (
        <PracticalPanel practical={practical} />
      ) : (
        <SettingsPanel profile={profile} settings={settings} onLockNow={onLockNow} />
      )}
    </div>
  );
}
