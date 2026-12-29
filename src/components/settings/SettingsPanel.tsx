import { useEffect, useRef, useState } from 'react';
import {
  Baby,
  Database,
  Download,
  Lock,
  Moon,
  Music,
  Printer,
  RotateCcw,
  Share,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  createDefaultSettings,
  db,
  getStorageStats,
  type StorageStats,
} from '../../db/database';
import {
  downloadBackupFile,
  importBackupJson,
  parseBackupJson,
  type ParsedBackupSummary,
} from '../../lib/backup';
import { formatFrenchShortDate } from '../../lib/dates';
import { clearDemoData, seedDemoData } from '../../lib/demoData';
import { DEFAULT_WELCOME_TRACK_ID } from '../../lib/musicBox';
import { hashPin } from '../../lib/pin';
import { playSaveChime, setSoundsEnabled } from '../../lib/soundEngine';
import {
  isStandaloneMode,
  subscribeInstallPrompt,
  type BeforeInstallPromptEvent,
} from '../../pwa/registerSw';
import type { AppSettings, BabyProfile } from '../../types/models';
import { useMusicBox } from '../audio/MusicBoxProvider';
import { ProfileEditorSheet } from '../home/ProfileEditorSheet';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { SheetModal } from '../ui/SheetModal';
import { useToast } from '../ui/Toast';

interface SettingsPanelProps {
  profile: BabyProfile;
  settings: AppSettings;
  onLockNow: () => void;
}

export function SettingsPanel({
  profile,
  settings,
  onLockNow,
}: SettingsPanelProps) {
  const { showToast } = useToast();
  const { currentTrackId, isPlaying, playTrack, stop, dismissWelcome } = useMusicBox();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [stats, setStats] = useState<StorageStats | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // PIN modal state
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinStep, setPinStep] = useState<'new' | 'confirm'>('new');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  // Backup import preview state
  const [pendingImport, setPendingImport] = useState<{
    rawText: string;
    summary: ParsedBackupSummary;
  } | null>(null);
  const [exporting, setExporting] = useState(false);

  // Demo confirmations
  const [confirmLoadDemo, setConfirmLoadDemo] = useState(false);
  const [confirmClearDemo, setConfirmClearDemo] = useState(false);
  const [confirmDisablePin, setConfirmDisablePin] = useState(false);

  const refreshStats = () => {
    getStorageStats().then(setStats).catch(() => {});
  };

  useEffect(() => {
    refreshStats();
  }, [settings.isDemoDataActive]);

  useEffect(() => {
    return subscribeInstallPrompt(setInstallPrompt);
  }, []);

  const updateSettings = async (patch: Partial<AppSettings>) => {
    await db.settings.put({
      ...(settings || createDefaultSettings()),
      ...patch,
    });
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const result = await downloadBackupFile();
      showToast(`Sauvegarde exportée (${formatBytes(result.sizeBytes)})`);
    } catch {
      showToast('Erreur lors de l’export JSON', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleImportSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rawText = await file.text();
      const summary = parseBackupJson(rawText);
      setPendingImport({ rawText, summary });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Fichier de sauvegarde invalide',
        'error'
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmImport = async () => {
    if (!pendingImport) return;
    try {
      await importBackupJson(pendingImport.rawText);
      setPendingImport(null);
      refreshStats();
      showToast('Sauvegarde restaurée avec succès');
    } catch {
      showToast('Échec de l’import de la sauvegarde', 'error');
    }
  };

  const handlePinDigitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    if (pinStep === 'new') {
      if (!/^\d{4}$/.test(newPin)) {
        setPinError('Saisissez exactement 4 chiffres.');
        return;
      }
      setPinStep('confirm');
      setConfirmPin('');
    } else {
      if (confirmPin !== newPin) {
        setPinError('Les deux codes ne correspondent pas.');
        return;
      }
      const hashed = await hashPin(newPin);
      await updateSettings({ pinEnabled: true, pinHash: hashed });
      setPinModalOpen(false);
      setNewPin('');
      setConfirmPin('');
      setPinStep('new');
      showToast('Code PIN local activé');
    }
  };

  const handleDisablePin = async () => {
    await updateSettings({ pinEnabled: false, pinHash: null });
    setConfirmDisablePin(false);
    showToast('Verrouillage PIN désactivé');
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
  };

  const handleLoadDemo = async () => {
    await seedDemoData();
    setConfirmLoadDemo(false);
    refreshStats();
    showToast('Données de démonstration chargées');
  };

  const handleClearDemo = async () => {
    await clearDemoData();
    setConfirmClearDemo(false);
    refreshStats();
    showToast('Carnet vidé et prêt à personnaliser');
  };

  const standalone = isStandaloneMode();

  return (
    <div className="space-y-4">
      {/* Profile Quick Card */}
      <section className="paper-card flex items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--accent-sage-soft)', color: 'var(--accent-sage)' }}
          >
            <Baby className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
              Fiche de {profile.firstName}
            </p>
            <p className="truncate text-xs" style={{ color: 'var(--ink-muted)' }}>
              {profile.birthDate
                ? `Né le ${formatFrenchShortDate(profile.birthDate)}`
                : 'Date et mensurations à compléter'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setEditProfileOpen(true)}
          className="btn-secondary shrink-0 px-3.5 py-1.5 text-xs"
        >
          Modifier
        </button>
      </section>

      {/* Preferences */}
      <section className="paper-card divide-y p-1" style={{ borderColor: 'var(--border-soft)' }}>
        <ToggleRow
          icon={SlidersHorizontal}
          iconBg="var(--accent-sage-soft)"
          iconColor="var(--accent-sage)"
          title="Mode pratique"
          subtitle="Afficher tailles, suivi biberons/siestes et RDV pédiatre"
          checked={settings.practicalModeEnabled}
          onChange={(val) => {
            updateSettings({ practicalModeEnabled: val });
            showToast(val ? 'Mode pratique activé' : 'Mode pratique masqué');
          }}
        />

        <ToggleRow
          icon={settings.darkMode ? Moon : Sun}
          iconBg="var(--accent-slate-soft)"
          iconColor="var(--accent-slate)"
          title="Mode sombre doux"
          subtitle="Palette reposante pour consulter le soir"
          checked={settings.darkMode}
          onChange={(val) => updateSettings({ darkMode: val })}
        />

        <ToggleRow
          icon={Music}
          iconBg="var(--accent-sage-soft)"
          iconColor="var(--accent-sage)"
          title="Berceuse douce à l’ouverture"
          subtitle="Joue « La Berceuse de Marius » en douceur lors de la visite"
          checked={settings.autoPlayMusicOnVisit ?? true}
          onChange={(val) => {
            updateSettings({ autoPlayMusicOnVisit: val });
            if (!val) {
              dismissWelcome();
              if (isPlaying && currentTrackId === DEFAULT_WELCOME_TRACK_ID) {
                stop(0.6);
              }
            } else if (!isPlaying) {
              playTrack(DEFAULT_WELCOME_TRACK_ID);
            }
            showToast(val ? 'Berceuse d’accueil activée' : 'Berceuse d’accueil désactivée');
          }}
        />

        <ToggleRow
          icon={(settings.soundsEnabled ?? true) ? Volume2 : VolumeX}
          iconBg="var(--accent-peach-soft)"
          iconColor="var(--accent-peach-ink)"
          title="Sons doux de l’interface"
          subtitle="Carillons, bruissement papier et notes célesta"
          checked={settings.soundsEnabled ?? true}
          onChange={(val) => {
            setSoundsEnabled(val);
            updateSettings({ soundsEnabled: val });
            if (val) playSaveChime();
            showToast(val ? 'Sons doux activés' : 'Sons doux coupés');
          }}
        />

        <ToggleRow
          icon={Sparkles}
          iconBg="var(--accent-sage-soft)"
          iconColor="var(--accent-sage)"
          title="Animations & effets poétiques"
          subtitle="Étoiles scintillantes, transitions et confettis papier"
          checked={settings.animationsEnabled ?? true}
          onChange={(val) => {
            updateSettings({ animationsEnabled: val });
            showToast(val ? 'Animations activées' : 'Animations réduites');
          }}
        />

        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--accent-gold-soft)',
                color: 'var(--accent-gold-ink)',
              }}
            >
              <Lock className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                Verrouillage par code PIN
              </p>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {settings.pinEnabled
                  ? 'Actif (code local à 4 chiffres)'
                  : 'Protégez l’accès au carnet sur cet appareil'}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {settings.pinEnabled ? (
              <>
                <button
                  type="button"
                  onClick={onLockNow}
                  className="btn-secondary px-2.5 py-1.5 text-[11px]"
                >
                  Verrouiller
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDisablePin(true)}
                  className="rounded-full px-2.5 py-1.5 text-[11px] font-semibold"
                  style={{ color: 'var(--accent-rose)', backgroundColor: 'var(--accent-rose-soft)' }}
                >
                  Retirer
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPinStep('new');
                  setNewPin('');
                  setConfirmPin('');
                  setPinError(null);
                  setPinModalOpen(true);
                }}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Activer
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Backup & Print */}
      <section className="paper-card space-y-3 p-4 sm:p-5">
        <div>
          <h2
            className="font-serif-editorial text-lg font-medium"
            style={{ color: 'var(--ink-primary)' }}
          >
            Sauvegarde &amp; Impression
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
            Toutes vos données et photos restent stockées localement sur cet appareil. Pensez à
            exporter une sauvegarde JSON de temps en temps.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleImportSelect}
        />

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="btn-primary text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? 'Export…' : 'Exporter JSON'}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary text-xs"
          >
            <Upload className="h-3.5 w-3.5" />
            Importer JSON
          </button>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="btn-secondary w-full text-xs"
        >
          <Printer className="h-4 w-4" />
          Imprimer / Exporter en PDF
        </button>

        {settings.lastBackupAt && (
          <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            Dernière sauvegarde : {formatFrenchShortDate(settings.lastBackupAt)}
          </p>
        )}
      </section>

      {/* Demo Data */}
      <section className="paper-card space-y-3 p-4 sm:p-5">
        <div>
          <h2
            className="font-serif-editorial text-lg font-medium"
            style={{ color: 'var(--ink-primary)' }}
          >
            Données de démonstration
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
            {settings.isDemoDataActive
              ? 'Les exemples de découverte sont actuellement affichés.'
              : 'Chargez des exemples illustrés ou repartez d’un carnet vierge.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setConfirmLoadDemo(true)}
            className="btn-secondary text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Charger la démo
          </button>
          <button
            type="button"
            onClick={() => setConfirmClearDemo(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-opacity hover:opacity-85"
            style={{
              backgroundColor: 'var(--accent-rose-soft)',
              color: 'var(--accent-rose)',
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Effacer tout
          </button>
        </div>
      </section>

      {/* PWA Install & Storage Info */}
      <section className="paper-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4.5 w-4.5" style={{ color: 'var(--accent-sage)' }} />
          <h2
            className="font-serif-editorial text-lg font-medium"
            style={{ color: 'var(--ink-primary)' }}
          >
            Installation &amp; Hors-ligne
          </h2>
        </div>

        {standalone ? (
          <p className="text-xs" style={{ color: 'var(--accent-sage)' }}>
            Application installée sur l’écran d’accueil — prête pour le mode hors-ligne.
          </p>
        ) : installPrompt ? (
          <button type="button" onClick={handleInstallPwa} className="btn-primary w-full text-xs">
            Installer « Le Carnet de Marius »
          </button>
        ) : (
          <div
            className="flex items-start gap-2.5 rounded-2xl p-3 text-xs leading-relaxed"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
          >
            <Share className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-slate)' }} />
            <p>
              <strong>iPhone / iPad (Safari) :</strong> touchez le bouton{' '}
              <em>Partager</em> puis <em>« Sur l’écran d’accueil »</em>.{' '}
              <strong>Android (Chrome) :</strong> menu <em>⋮</em> puis{' '}
              <em>« Installer l’application »</em>.
            </p>
          </div>
        )}

        {stats && (
          <div
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t pt-3 text-[11px] tabular-nums"
            style={{ borderColor: 'var(--border-soft)', color: 'var(--ink-muted)' }}
          >
            <span className="inline-flex items-center gap-1">
              <Database className="h-3.5 w-3.5" />
              IndexedDB local
            </span>
            <span>{stats.memoriesCount} souvenirs</span>
            <span>{stats.measurementsCount} mesures</span>
            <span>{stats.photoCount} photos ({formatBytes(stats.photoBytes)})</span>
            <span>{stats.audioCount} audios ({formatBytes(stats.audioBytes)})</span>
            <span>{stats.teethCount} dents</span>
            <span>{stats.firstWordsCount} mots</span>
            <span>{stats.tastesCount} goûts</span>
          </div>
        )}
      </section>

      {/* Sheets & Confirm Dialogs */}
      <ProfileEditorSheet
        open={editProfileOpen}
        profile={profile}
        onClose={() => setEditProfileOpen(false)}
      />

      <SheetModal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        title={pinStep === 'new' ? 'Choisir un code PIN' : 'Confirmer le code PIN'}
        subtitle="4 chiffres stockés localement de façon hachée (SHA-256)"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPinModalOpen(false)}
              className="btn-secondary"
            >
              Annuler
            </button>
            <button type="submit" form="pin-setup-form" className="btn-primary">
              {pinStep === 'new' ? 'Continuer' : 'Valider'}
            </button>
          </div>
        }
      >
        <form id="pin-setup-form" onSubmit={handlePinDigitSubmit} className="space-y-3">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoFocus
            value={pinStep === 'new' ? newPin : confirmPin}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
              if (pinStep === 'new') setNewPin(digits);
              else setConfirmPin(digits);
            }}
            placeholder="••••"
            className="paper-input text-center text-2xl tracking-[0.55em] tabular-nums"
          />
          {pinError && (
            <p className="text-center text-xs font-medium" style={{ color: 'var(--accent-rose)' }}>
              {pinError}
            </p>
          )}
        </form>
      </SheetModal>

      <ConfirmDialog
        open={Boolean(pendingImport)}
        title="Restaurer cette sauvegarde ?"
        message={
          pendingImport
            ? `Cette archive pour « ${pendingImport.summary.childName} » contient ${pendingImport.summary.memoriesCount} souvenirs, ${pendingImport.summary.measurementsCount} mesures, ${pendingImport.summary.guestbookCount} messages, ${pendingImport.summary.photosCount} photos, ${pendingImport.summary.audioClipsCount} notes vocales, ${pendingImport.summary.teethCount} dents, ${pendingImport.summary.firstWordsCount} mots et ${pendingImport.summary.tastesCount} goûts. Les données actuelles de cet appareil seront remplacées.`
            : ''
        }
        confirmLabel="Remplacer et restaurer"
        onConfirm={handleConfirmImport}
        onCancel={() => setPendingImport(null)}
      />

      <ConfirmDialog
        open={confirmLoadDemo}
        title="Charger les données de démonstration ?"
        message="Les données actuelles seront remplacées par un exemple complet pour Marius (1 mois, photos, souvenirs, courbes, proches et livre d’or)."
        confirmLabel="Charger la démo"
        onConfirm={handleLoadDemo}
        onCancel={() => setConfirmLoadDemo(false)}
      />

      <ConfirmDialog
        open={confirmClearDemo}
        title="Effacer tout le contenu ?"
        message="Tous les souvenirs, photos, mesures, fiches mensuelles, proches et messages seront supprimés. Le prénom restera conservé."
        confirmLabel="Tout effacer"
        danger
        onConfirm={handleClearDemo}
        onCancel={() => setConfirmClearDemo(false)}
      />

      <ConfirmDialog
        open={confirmDisablePin}
        title="Désactiver le code PIN ?"
        message="L’application s’ouvrira directement sans demander de code."
        confirmLabel="Désactiver"
        onConfirm={handleDisablePin}
        onCancel={() => setConfirmDisablePin(false)}
      />
    </div>
  );
}

function ToggleRow({
  icon: Icon,
  iconBg,
  iconColor,
  title,
  subtitle,
  checked,
  onChange,
}: {
  icon: typeof Sun;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5" style={{ borderColor: 'var(--border-soft)' }}>
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: iconBg, color: iconColor }}
        >
          <Icon className="h-4.5 w-4.5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {title}
          </p>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            {subtitle}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className="relative h-7 w-12 shrink-0 rounded-full transition-colors"
        style={{
          backgroundColor: checked ? 'var(--accent-sage)' : 'var(--border-medium)',
        }}
      >
        <span
          className="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform"
          style={{
            left: '2px',
            transform: checked ? 'translateX(20px)' : 'translateX(0)',
          }}
        />
      </button>
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}
