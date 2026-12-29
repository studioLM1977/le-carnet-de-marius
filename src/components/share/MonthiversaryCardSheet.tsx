import { useEffect, useState } from 'react';
import { Download, Loader2, Share2 } from 'lucide-react';
import {
  renderShareCardToBlob,
  type ShareCardFormat,
  type ShareCardTheme,
} from '../../lib/shareCardCanvas';
import { formatFrenchShortDate, formatHeightCm, formatWeightKg } from '../../lib/dates';
import { playCameraShutter } from '../../lib/soundEngine';
import type {
  BabyProfile,
  GrowthMeasurement,
  MonthlyCard,
} from '../../types/models';
import { useCelebration } from '../ui/CelebrationOverlay';
import { SheetModal } from '../ui/SheetModal';
import { useToast } from '../ui/Toast';

interface MonthiversaryCardSheetProps {
  open: boolean;
  onClose: () => void;
  profile: BabyProfile;
  measurements: GrowthMeasurement[];
  monthlyCards: MonthlyCard[];
  initialBadgeText?: string;
  initialSubtitle?: string;
  initialCaption?: string;
  initialPhotoId?: string;
}

const THEME_OPTIONS: Array<{ id: ShareCardTheme; label: string; swatch: string }> = [
  { id: 'sage', label: 'Sauge', swatch: '#6B9080' },
  { id: 'slate', label: 'Ardoise', swatch: '#5C85A3' },
  { id: 'peach', label: 'Pêche', swatch: '#D4957A' },
];

export function MonthiversaryCardSheet({
  open,
  onClose,
  profile,
  measurements,
  monthlyCards,
  initialBadgeText = '1 mois aujourd’hui',
  initialSubtitle = '',
  initialCaption = '',
  initialPhotoId,
}: MonthiversaryCardSheetProps) {
  const { showToast } = useToast();
  const { celebrate } = useCelebration();
  const [format, setFormat] = useState<ShareCardFormat>('square');
  const [theme, setTheme] = useState<ShareCardTheme>('sage');
  const [badgeText, setBadgeText] = useState(initialBadgeText);
  const [subtitle, setSubtitle] = useState(initialSubtitle);
  const [caption, setCaption] = useState(initialCaption);
  const [showMetrics, setShowMetrics] = useState(true);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | undefined>(
    initialPhotoId ?? profile.photoId
  );

  const [rendering, setRendering] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [renderedBlob, setRenderedBlob] = useState<Blob | null>(null);
  const [renderedFileName, setRenderedFileName] = useState('carte-marius.png');

  useEffect(() => {
    if (!open) return;
    setBadgeText(initialBadgeText);
    setSubtitle(initialSubtitle);
    setCaption(initialCaption);
    setSelectedPhotoId(initialPhotoId ?? profile.photoId);
  }, [
    open,
    initialBadgeText,
    initialSubtitle,
    initialCaption,
    initialPhotoId,
    profile.photoId,
  ]);

  const sortedMeasurements = [...measurements].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  const latest = sortedMeasurements[0];
  const weightText = formatWeightKg(latest?.weightG ?? profile.birthWeightG);
  const heightText = formatHeightCm(latest?.heightCm ?? profile.birthHeightCm);
  const dateText = formatFrenchShortDate(latest?.date || new Date());

  const photoChoices = [
    ...(profile.photoId ? [{ id: profile.photoId, label: 'Portrait' }] : []),
    ...monthlyCards
      .filter((c) => c.photoId && c.photoId !== profile.photoId)
      .sort((a, b) => a.monthIndex - b.monthIndex)
      .map((c) => ({ id: c.photoId!, label: `Photo M${c.monthIndex}` })),
  ];

  useEffect(() => {
    if (!open) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      setRendering(true);
      try {
        const res = await renderShareCardToBlob({
          format,
          theme,
          childName: profile.firstName || 'Marius',
          badgeText,
          subtitle,
          caption,
          showMetrics,
          weightText,
          heightText,
          dateText,
          photoId: selectedPhotoId,
        });
        if (!active) return;
        setPreviewUrl(res.dataUrl);
        setRenderedBlob(res.blob);
        setRenderedFileName(res.fileName);
      } catch {
        if (active) showToast('Impossible de générer l’aperçu', 'error');
      } finally {
        if (active) setRendering(false);
      }
    }, 120);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [
    open,
    format,
    theme,
    profile.firstName,
    badgeText,
    subtitle,
    caption,
    showMetrics,
    weightText,
    heightText,
    dateText,
    selectedPhotoId,
    showToast,
  ]);

  const handleDownload = () => {
    if (!renderedBlob) return;
    const url = URL.createObjectURL(renderedBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = renderedFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    playCameraShutter();
    celebrate('stars');
    showToast('Carte PNG téléchargée');
  };

  const handleShare = async () => {
    if (!renderedBlob) return;
    const file = new File([renderedBlob], renderedFileName, { type: 'image/png' });
    if (
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: `Le Carnet de ${profile.firstName}`,
          text: `${profile.firstName} — ${badgeText}`,
        });
        playCameraShutter();
        celebrate('stars');
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
      }
    }
    handleDownload();
  };

  return (
    <SheetModal
      open={open}
      onClose={onClose}
      title="Carte « Moisiversaire »"
      subtitle="Prête à partager en PNG sur WhatsApp, SMS ou en story"
      footer={
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            disabled={!renderedBlob || rendering}
            className="btn-secondary text-xs"
          >
            <Download className="h-4 w-4" />
            Télécharger PNG
          </button>
          <button
            type="button"
            onClick={handleShare}
            disabled={!renderedBlob || rendering}
            className="btn-primary text-xs"
          >
            <Share2 className="h-4 w-4" />
            Partager
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Live Preview */}
        <div
          className="relative flex items-center justify-center overflow-hidden rounded-2xl border p-3"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-soft)',
          }}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Aperçu carte moisiversaire"
              className={`rounded-xl shadow-md transition-opacity ${
                format === 'story' ? 'max-h-[300px]' : 'max-h-[260px]'
              } ${rendering ? 'opacity-65' : 'opacity-100'}`}
            />
          ) : (
            <div className="flex h-52 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'var(--accent-sage)' }} />
            </div>
          )}
        </div>

        {/* Format & Theme */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Format
            </p>
            <div className="grid grid-cols-2 gap-1 rounded-xl p-1" style={{ backgroundColor: 'var(--bg-subtle)' }}>
              {(
                [
                  { id: 'square', label: 'Carré 1:1' },
                  { id: 'story', label: 'Story 9:16' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFormat(opt.id)}
                  className="rounded-lg py-1.5 text-[11px] font-semibold transition-all"
                  style={{
                    backgroundColor: format === opt.id ? 'var(--bg-card)' : 'transparent',
                    color: format === opt.id ? 'var(--ink-primary)' : 'var(--ink-muted)',
                    boxShadow: format === opt.id ? 'var(--shadow-card)' : 'none',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Thème
            </p>
            <div className="flex items-center gap-2 pt-1">
              {THEME_OPTIONS.map((opt) => {
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme(opt.id)}
                    title={opt.label}
                    aria-label={`Thème ${opt.label}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform hover:scale-105"
                    style={{
                      backgroundColor: opt.swatch,
                      borderColor: active ? 'var(--ink-primary)' : 'transparent',
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Fields */}
        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Badge d’âge / titre
          </label>
          <input
            type="text"
            className="paper-input text-xs"
            value={badgeText}
            onChange={(e) => setBadgeText(e.target.value)}
            placeholder="Ex. 1 mois aujourd’hui"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Petit mot / citation (optionnel)
          </label>
          <textarea
            rows={2}
            className="paper-input resize-none text-xs"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Ex. Déjà un mois de câlins et son tout premier vrai sourire…"
          />
        </div>

        {photoChoices.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Photo
            </p>
            <div className="flex flex-wrap gap-1.5">
              {photoChoices.map((choice) => {
                const active = selectedPhotoId === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => setSelectedPhotoId(choice.id)}
                    className="rounded-full px-3 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor: active ? 'var(--accent-sage)' : 'var(--bg-subtle)',
                      color: active ? '#ffffff' : 'var(--ink-secondary)',
                    }}
                  >
                    {choice.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setSelectedPhotoId(undefined)}
                className="rounded-full px-3 py-1 text-[11px] font-semibold"
                style={{
                  backgroundColor: !selectedPhotoId ? 'var(--accent-sage)' : 'var(--bg-subtle)',
                  color: !selectedPhotoId ? '#ffffff' : 'var(--ink-secondary)',
                }}
              >
                Monogramme
              </button>
            </div>
          </div>
        )}

        <label
          className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium"
          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-primary)' }}
        >
          <input
            type="checkbox"
            checked={showMetrics}
            onChange={(e) => setShowMetrics(e.target.checked)}
            className="h-4 w-4 accent-[#6B9080]"
          />
          Afficher les dernières mensurations ({weightText} · {heightText})
        </label>
      </div>
    </SheetModal>
  );
}
