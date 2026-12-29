import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  Feather,
  Lock,
  Mic,
  RotateCcw,
  Square,
  Upload,
  X,
} from 'lucide-react';
import { createId, db } from '../../db/database';
import { formatDuration, pickSupportedAudioMimeType } from '../../lib/audioUtils';
import { todayInputDate } from '../../lib/dates';
import { RELATION_SUGGESTIONS } from '../../lib/milestones';
import { verifyPin } from '../../lib/pin';
import { playEnvelopeSeal, playMilestoneFanfare } from '../../lib/soundEngine';
import type { AppSettings } from '../../types/models';
import { useCelebration } from '../ui/CelebrationOverlay';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { SheetModal } from '../ui/SheetModal';

interface GuestKioskModalProps {
  open: boolean;
  onClose: () => void;
  firstName: string;
  settings: AppSettings;
}

export function GuestKioskModal({
  open,
  onClose,
  firstName,
  settings,
}: GuestKioskModalProps) {
  const { celebrate } = useCelebration();
  const [mode, setMode] = useState<'write' | 'voice'>('write');
  const [submitted, setSubmitted] = useState(false);

  // Text guestbook form
  const [author, setAuthor] = useState('');
  const [relation, setRelation] = useState('');
  const [message, setMessage] = useState('');
  const [prediction, setPrediction] = useState('');
  const [sealed, setSealed] = useState(false);

  // Voice guestbook form
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioMime, setAudioMime] = useState('audio/webm');
  const [audioDuration, setAudioDuration] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [recordError, setRecordError] = useState<string | null>(null);

  // Exit confirmation / PIN gate
  const [confirmExit, setConfirmExit] = useState(false);
  const [pinExitOpen, setPinExitOpen] = useState(false);
  const [pinAttempt, setPinAttempt] = useState('');
  const [pinError, setPinError] = useState(false);

  const stopTracks = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    recorderRef.current = null;
  };

  const resetForms = () => {
    setAuthor('');
    setRelation('');
    setMessage('');
    setPrediction('');
    setSealed(false);
    setAudioBlob(null);
    setAudioDuration(0);
    setElapsedSec(0);
    setRecordError(null);
    setSubmitted(false);
    stopTracks();
    setRecording(false);
  };

  useEffect(() => {
    if (!open) {
      resetForms();
      setConfirmExit(false);
      setPinExitOpen(false);
      setPinAttempt('');
      setPinError(false);
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
      stopTracks();
    };
  }, [open]);

  useEffect(() => {
    if (!audioBlob) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(audioBlob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [audioBlob]);

  const handleRequestExit = () => {
    if (settings.pinEnabled && settings.pinHash) {
      setPinAttempt('');
      setPinError(false);
      setPinExitOpen(true);
    } else {
      setConfirmExit(true);
    }
  };

  const handlePinExitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await verifyPin(pinAttempt, settings.pinHash);
    if (ok) {
      setPinExitOpen(false);
      onClose();
    } else {
      setPinError(true);
      setPinAttempt('');
    }
  };

  const handleSubmitText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !message.trim()) return;
    await db.guestbook.put({
      id: createId('g'),
      author: author.trim(),
      relation: relation.trim(),
      message: message.trim(),
      prediction: prediction.trim(),
      sealed,
      createdAt: new Date().toISOString(),
    });
    if (sealed) {
      playEnvelopeSeal();
      celebrate('stars');
    } else {
      playMilestoneFanfare();
      celebrate('hearts');
    }
    setSubmitted(true);
  };

  const handleStartRecording = async () => {
    setRecordError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecordError('Micro indisponible ici : importez un fichier audio à la place.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = pickSupportedAudioMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;
      const started = Date.now();
      setRecording(true);
      setElapsedSec(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data?.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const finalMime = recorder.mimeType || mimeType || 'audio/webm';
        setAudioBlob(new Blob(chunksRef.current, { type: finalMime }));
        setAudioMime(finalMime);
        setAudioDuration(Math.max(1, Math.round((Date.now() - started) / 1000)));
        setRecording(false);
        stopTracks();
      };
      recorder.start(250);
      timerRef.current = window.setInterval(() => {
        setElapsedSec(Math.round((Date.now() - started) / 1000));
      }, 250);
    } catch {
      stopTracks();
      setRecording(false);
      setRecordError('Accès au micro refusé. Vous pouvez importer un vocal.');
    }
  };

  const handleStopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    } else {
      stopTracks();
      setRecording(false);
    }
  };

  const handleSubmitVoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !audioBlob) return;
    await db.audioClips.put({
      id: createId('audio'),
      blob: audioBlob,
      mimeType: audioMime || audioBlob.type || 'audio/webm',
      durationSec: audioDuration,
      title: `Message de ${author.trim()}`,
      date: todayInputDate(),
      category: 'Mot d’un proche',
      speaker: [author.trim(), relation.trim()].filter(Boolean).join(' · '),
      note: 'Enregistré depuis le mode Invité',
      createdAt: new Date().toISOString(),
    });
    setSubmitted(true);
  };

  if (!open) return null;

  return createPortal(
    <div
      className="no-print stationery-bg fixed inset-0 z-[45] flex flex-col overflow-y-auto"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--ink-primary)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Mode Invité Livre d'or"
    >
      <header
        className="flex items-center justify-between border-b px-4 py-3"
        style={{
          borderColor: 'var(--border-soft)',
          paddingTop: 'max(0.75rem, var(--safe-top))',
          backgroundColor: 'var(--bg-card)',
        }}
      >
        <div className="flex items-center gap-2">
          <Feather className="h-4.5 w-4.5" style={{ color: 'var(--accent-gold-ink)' }} />
          <span className="font-serif-editorial text-sm font-medium">
            Mode Invité · Livre d’or
          </span>
        </div>

        <button
          type="button"
          onClick={handleRequestExit}
          className="btn-secondary px-3 py-1.5 text-xs"
        >
          {settings.pinEnabled ? <Lock className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
          Quitter
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-6">
        {submitted ? (
          <div className="paper-card animate-page-reveal space-y-4 p-7 text-center">
            <CheckCircle2
              className="mx-auto h-12 w-12"
              style={{ color: 'var(--accent-sage)' }}
            />
            <h2 className="font-serif-editorial text-2xl font-medium">
              Merci pour {firstName} !
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              {mode === 'write'
                ? sealed
                  ? 'Votre lettre est précieusement scellée jusqu’à ses 18 ans.'
                  : 'Votre mot doux a bien été ajouté au livre d’or.'
                : 'Votre message vocal est précieusement gardé dans sa boîte à voix.'}
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={resetForms}
                className="btn-primary w-full text-xs"
              >
                Laisser un autre message
              </button>
              <button
                type="button"
                onClick={handleRequestExit}
                className="btn-secondary w-full text-xs"
              >
                Rendre le téléphone aux parents
              </button>
            </div>
          </div>
        ) : (
          <div className="paper-card space-y-4 p-5 sm:p-6">
            <div className="text-center">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: 'var(--accent-gold-ink)' }}
              >
                Livre d’or privé
              </p>
              <h1 className="font-serif-editorial mt-1 text-2xl font-medium">
                Un petit mot pour {firstName}
              </h1>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                Seule cette page est accessible pour préserver la confidentialité du carnet.
              </p>
            </div>

            <div
              className="grid grid-cols-2 gap-1 rounded-2xl p-1"
              style={{ backgroundColor: 'var(--bg-subtle)' }}
            >
              <button
                type="button"
                onClick={() => setMode('write')}
                className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold"
                style={{
                  backgroundColor: mode === 'write' ? 'var(--bg-card)' : 'transparent',
                  color: mode === 'write' ? 'var(--ink-primary)' : 'var(--ink-muted)',
                  boxShadow: mode === 'write' ? 'var(--shadow-card)' : 'none',
                }}
              >
                <Feather className="h-3.5 w-3.5" />
                Écrire un mot
              </button>
              <button
                type="button"
                onClick={() => setMode('voice')}
                className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold"
                style={{
                  backgroundColor: mode === 'voice' ? 'var(--bg-card)' : 'transparent',
                  color: mode === 'voice' ? 'var(--ink-primary)' : 'var(--ink-muted)',
                  boxShadow: mode === 'voice' ? 'var(--shadow-card)' : 'none',
                }}
              >
                <Mic className="h-3.5 w-3.5" />
                Laisser un vocal
              </button>
            </div>

            {mode === 'write' ? (
              <form onSubmit={handleSubmitText} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                      Votre prénom *
                    </label>
                    <input
                      type="text"
                      required
                      className="paper-input"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="Ex. Hélène"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                      Votre lien
                    </label>
                    <input
                      type="text"
                      list="kiosk-relations"
                      className="paper-input"
                      value={relation}
                      onChange={(e) => setRelation(e.target.value)}
                      placeholder="Tante, ami(e)…"
                    />
                    <datalist id="kiosk-relations">
                      {RELATION_SUGGESTIONS.map((r) => (
                        <option key={r} value={r} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                    Votre message pour {firstName} *
                  </label>
                  <textarea
                    rows={4}
                    required
                    className="paper-input resize-none"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Un vœu, un conseil de vie ou un souvenir…"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                    Une prédiction amusante ?
                  </label>
                  <input
                    type="text"
                    className="paper-input"
                    value={prediction}
                    onChange={(e) => setPrediction(e.target.value)}
                    placeholder="Métier, passion, ressemblance…"
                  />
                </div>

                <label
                  className="flex cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-2.5"
                  style={{
                    backgroundColor: sealed ? 'var(--accent-gold-soft)' : 'var(--bg-subtle)',
                    borderColor: sealed ? 'rgba(212, 168, 87, 0.5)' : 'var(--border-soft)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={sealed}
                    onChange={(e) => setSealed(e.target.checked)}
                    className="h-4 w-4 accent-[#966F26]"
                  />
                  <div>
                    <p className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                      Sceller jusqu’aux 18 ans
                    </p>
                    <p className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                      Restera caché dans une enveloppe cachetée
                    </p>
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={!author.trim() || !message.trim()}
                  className="btn-primary w-full"
                >
                  Déposer mon mot
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmitVoice} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                      Votre prénom *
                    </label>
                    <input
                      type="text"
                      required
                      className="paper-input"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="Ex. Parrain Léo"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                      Votre lien
                    </label>
                    <input
                      type="text"
                      list="kiosk-voice-relations"
                      className="paper-input"
                      value={relation}
                      onChange={(e) => setRelation(e.target.value)}
                      placeholder="Oncle, ami…"
                    />
                    <datalist id="kiosk-voice-relations">
                      {RELATION_SUGGESTIONS.map((r) => (
                        <option key={r} value={r} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div
                  className="rounded-2xl border p-4 text-center"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: recording ? 'var(--accent-rose)' : 'var(--border-soft)',
                  }}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setAudioBlob(file);
                      setAudioMime(file.type || 'audio/mpeg');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                  />

                  {recording ? (
                    <div className="flex flex-col items-center gap-2.5">
                      <span className="text-sm font-semibold" style={{ color: 'var(--accent-rose)' }}>
                        Enregistrement… <span className="tabular-nums">{formatDuration(elapsedSec)}</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleStopRecording}
                        className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
                        style={{ backgroundColor: 'var(--accent-rose)' }}
                      >
                        <Square className="h-3.5 w-3.5 fill-current" />
                        Arrêter
                      </button>
                    </div>
                  ) : previewUrl ? (
                    <div className="space-y-2.5">
                      <audio src={previewUrl} controls className="w-full" />
                      <button
                        type="button"
                        onClick={handleStartRecording}
                        className="btn-secondary px-3 py-1.5 text-[11px]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Recommencer
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleStartRecording}
                        className="btn-primary text-xs"
                      >
                        <Mic className="h-4 w-4" />
                        Enregistrer mon message
                      </button>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 text-xs"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Ou importer un audio
                      </button>
                    </div>
                  )}

                  {recordError && (
                    <p className="mt-2 text-xs" style={{ color: 'var(--accent-rose)' }}>
                      {recordError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!author.trim() || !audioBlob || recording}
                  className="btn-primary w-full"
                >
                  Envoyer mon vocal
                </button>
              </form>
            )}
          </div>
        )}
      </main>

      <ConfirmDialog
        open={confirmExit}
        title="Quitter le mode Invité ?"
        message="Vous allez revenir à l’ensemble du carnet de Marius."
        confirmLabel="Revenir au carnet"
        onConfirm={() => {
          setConfirmExit(false);
          onClose();
        }}
        onCancel={() => setConfirmExit(false)}
      />

      <SheetModal
        open={pinExitOpen}
        onClose={() => setPinExitOpen(false)}
        title="Code PIN requis"
        subtitle="Entrez le code à 4 chiffres des parents pour quitter le mode Invité"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPinExitOpen(false)}
              className="btn-secondary"
            >
              Annuler
            </button>
            <button type="submit" form="kiosk-pin-form" className="btn-primary">
              Déverrouiller
            </button>
          </div>
        }
      >
        <form id="kiosk-pin-form" onSubmit={handlePinExitSubmit} className="space-y-3">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            autoFocus
            value={pinAttempt}
            onChange={(e) => {
              setPinError(false);
              setPinAttempt(e.target.value.replace(/\D/g, '').slice(0, 4));
            }}
            placeholder="••••"
            className="paper-input text-center text-2xl tracking-[0.55em] tabular-nums"
          />
          {pinError && (
            <p className="text-center text-xs font-medium" style={{ color: 'var(--accent-rose)' }}>
              Code incorrect.
            </p>
          )}
        </form>
      </SheetModal>
    </div>,
    document.body
  );
}
