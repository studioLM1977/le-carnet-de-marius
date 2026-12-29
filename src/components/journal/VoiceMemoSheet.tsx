import { useEffect, useRef, useState } from 'react';
import { Mic, RotateCcw, Square, Trash2, Upload } from 'lucide-react';
import { createId, db } from '../../db/database';
import { formatDuration, pickSupportedAudioMimeType } from '../../lib/audioUtils';
import { todayInputDate } from '../../lib/dates';
import {
  AUDIO_CATEGORIES,
  type AudioCategory,
  type StoredAudioClip,
} from '../../types/models';
import { useMusicBox } from '../audio/MusicBoxProvider';
import { SheetModal } from '../ui/SheetModal';
import { useToast } from '../ui/Toast';

interface VoiceMemoSheetProps {
  open: boolean;
  editing: StoredAudioClip | null;
  onClose: () => void;
  onRequestDelete?: (clip: StoredAudioClip) => void;
}

export function VoiceMemoSheet({
  open,
  editing,
  onClose,
  onRequestDelete,
}: VoiceMemoSheetProps) {
  const { showToast } = useToast();
  const { pauseForVoice } = useMusicBox();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayInputDate());
  const [category, setCategory] = useState<AudioCategory>('Gazouillis');
  const [speaker, setSpeaker] = useState('');
  const [note, setNote] = useState('');

  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioMime, setAudioMime] = useState('audio/webm');
  const [audioDuration, setAudioDuration] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [recordError, setRecordError] = useState<string | null>(null);

  const stopTracks = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    recorderRef.current = null;
  };

  useEffect(() => {
    if (!open) {
      stopTracks();
      setRecording(false);
      return;
    }

    setRecordError(null);
    setElapsedSec(0);
    if (editing) {
      setTitle(editing.title);
      setDate(editing.date);
      setCategory(editing.category);
      setSpeaker(editing.speaker || '');
      setNote(editing.note || '');
      setAudioBlob(editing.blob);
      setAudioMime(editing.mimeType);
      setAudioDuration(editing.durationSec);
    } else {
      setTitle('');
      setDate(todayInputDate());
      setCategory('Gazouillis');
      setSpeaker('');
      setNote('');
      setAudioBlob(null);
      setAudioMime('audio/webm');
      setAudioDuration(0);
    }
  }, [open, editing]);

  useEffect(() => {
    if (!audioBlob) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(audioBlob);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [audioBlob]);

  useEffect(() => {
    return () => stopTracks();
  }, []);

  const handleStartRecording = async () => {
    setRecordError(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setRecordError(
        'L’enregistrement direct n’est pas disponible sur ce navigateur. Utilisez l’import de fichier audio.'
      );
      return;
    }

    pauseForVoice();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = pickSupportedAudioMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;

      const startedAt = Date.now();
      setElapsedSec(0);
      setRecording(true);

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalMime });
        const duration = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
        setAudioBlob(blob);
        setAudioMime(finalMime);
        setAudioDuration(duration);
        setRecording(false);
        stopTracks();
      };

      recorder.start(250);
      timerRef.current = window.setInterval(() => {
        setElapsedSec(Math.round((Date.now() - startedAt) / 1000));
      }, 250);
    } catch {
      stopTracks();
      setRecording(false);
      setRecordError(
        'Accès au micro refusé ou indisponible. Vous pouvez importer un fichier audio à la place.'
      );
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

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRecordError(null);
    setAudioBlob(file);
    setAudioMime(file.type || 'audio/mpeg');
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, ''));
    }

    const tempUrl = URL.createObjectURL(file);
    const audioEl = new Audio();
    audioEl.preload = 'metadata';
    audioEl.onloadedmetadata = () => {
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        setAudioDuration(Math.round(audioEl.duration));
      }
      URL.revokeObjectURL(tempUrl);
    };
    audioEl.onerror = () => {
      URL.revokeObjectURL(tempUrl);
    };
    audioEl.src = tempUrl;

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !audioBlob) return;

    const record: StoredAudioClip = {
      id: editing?.id || createId('audio'),
      blob: audioBlob,
      mimeType: audioMime || audioBlob.type || 'audio/webm',
      durationSec: audioDuration,
      title: title.trim(),
      date: date || todayInputDate(),
      category,
      speaker: speaker.trim(),
      note: note.trim(),
      createdAt: editing?.createdAt || new Date().toISOString(),
    };

    await db.audioClips.put(record);
    showToast(editing ? 'Note vocale mise à jour' : 'Son enregistré dans la Boîte à voix');
    onClose();
  };

  return (
    <SheetModal
      open={open}
      onClose={onClose}
      title={editing ? 'Modifier la note vocale' : 'Nouvelle note vocale'}
      subtitle="Conservée localement dans IndexedDB (100 % privé)"
      footer={
        <div className="flex items-center justify-between gap-2">
          {editing && onRequestDelete ? (
            <button
              type="button"
              onClick={() => onRequestDelete(editing)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold"
              style={{ color: 'var(--accent-rose)', backgroundColor: 'var(--accent-rose-soft)' }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Supprimer
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Annuler
            </button>
            <button
              type="submit"
              form="voice-memo-form"
              disabled={!title.trim() || !audioBlob || recording}
              className="btn-primary"
            >
              Enregistrer
            </button>
          </div>
        </div>
      }
    >
      <form id="voice-memo-form" onSubmit={handleSave} className="space-y-4">
        {/* Recorder / Importer Area */}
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
            onChange={handleFileImport}
          />

          {recording ? (
            <div className="flex flex-col items-center gap-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--accent-rose)' }}>
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-current" />
                Enregistrement… <span className="tabular-nums">{formatDuration(elapsedSec)}</span>
              </div>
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
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  data-voice-audio="true"
                  onClick={handleStartRecording}
                  className="btn-secondary px-3 py-1.5 text-[11px]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Ré-enregistrer
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary px-3 py-1.5 text-[11px]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Remplacer
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                data-voice-audio="true"
                onClick={handleStartRecording}
                className="btn-primary text-xs"
              >
                <Mic className="h-4 w-4" />
                Enregistrer un son
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-75"
                style={{ color: 'var(--ink-secondary)' }}
              >
                <Upload className="h-3.5 w-3.5" />
                Ou importer un fichier audio (MP3, M4A, WAV…)
              </button>
            </div>
          )}

          {recordError && (
            <p className="mt-2.5 text-xs leading-snug" style={{ color: 'var(--accent-rose)' }}>
              {recordError}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Titre *
          </label>
          <input
            type="text"
            required
            className="paper-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. Premiers gazouillis du matin"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Catégorie
            </label>
            <select
              className="paper-input"
              value={category}
              onChange={(e) => setCategory(e.target.value as AudioCategory)}
            >
              {AUDIO_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Date
            </label>
            <input
              type="date"
              className="paper-input tabular-nums"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Qui parle / chante ? (optionnel)
          </label>
          <input
            type="text"
            className="paper-input"
            value={speaker}
            onChange={(e) => setSpeaker(e.target.value)}
            placeholder="Ex. Marius, Maman, Mamie Hélène…"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Petit mot (optionnel)
          </label>
          <textarea
            rows={2}
            className="paper-input resize-none"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Contexte de ce joli son…"
          />
        </div>
      </form>
    </SheetModal>
  );
}
