import { useEffect, useState } from 'react';
import {
  Baby,
  CalendarClock,
  CheckCircle2,
  Circle,
  Milk,
  Moon,
  Plus,
  Shirt,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { createId, db } from '../../db/database';
import { formatFrenchShortDate, todayInputDate } from '../../lib/dates';
import type { DailyLogKind, PracticalData } from '../../types/models';
import { useToast } from '../ui/Toast';

interface PracticalPanelProps {
  practical: PracticalData;
}

const LOG_META: Record<
  DailyLogKind,
  { label: string; emoji: string; placeholder: string; icon: typeof Milk }
> = {
  biberon: {
    label: 'Biberon',
    emoji: '🍼',
    placeholder: 'Ex. 120 ml',
    icon: Milk,
  },
  tetee: {
    label: 'Tétée',
    emoji: '🤱',
    placeholder: 'Ex. 15 min',
    icon: Baby,
  },
  sieste: {
    label: 'Sieste',
    emoji: '😴',
    placeholder: 'Ex. 1 h 15',
    icon: Moon,
  },
  couche: {
    label: 'Couche',
    emoji: '🧷',
    placeholder: 'Ex. Change complet',
    icon: Baby,
  },
};

export function PracticalPanel({ practical }: PracticalPanelProps) {
  const { showToast } = useToast();
  const [clothingSize, setClothingSize] = useState(practical.clothingSize);
  const [diaperSize, setDiaperSize] = useState(practical.diaperSize);
  const [shoeSize, setShoeSize] = useState(practical.shoeSize);
  const [pediatricianMemo, setPediatricianMemo] = useState(
    practical.pediatricianMemo
  );

  const [newApptDate, setNewApptDate] = useState(todayInputDate());
  const [newApptTitle, setNewApptTitle] = useState('');
  const [newApptLoc, setNewApptLoc] = useState('');

  const [logKind, setLogKind] = useState<DailyLogKind>('biberon');
  const [logDetail, setLogDetail] = useState('');

  useEffect(() => {
    setClothingSize(practical.clothingSize);
    setDiaperSize(practical.diaperSize);
    setShoeSize(practical.shoeSize);
    setPediatricianMemo(practical.pediatricianMemo);
  }, [practical]);

  const handleSaveSizes = async () => {
    await db.practical.put({
      ...practical,
      clothingSize: clothingSize.trim(),
      diaperSize: diaperSize.trim(),
      shoeSize: shoeSize.trim(),
      updatedAt: new Date().toISOString(),
    });
    showToast('Tailles enregistrées');
  };

  const handleSaveMemo = async () => {
    await db.practical.put({
      ...practical,
      pediatricianMemo: pediatricianMemo.trim(),
      updatedAt: new Date().toISOString(),
    });
    showToast('Mémo pédiatre enregistré');
  };

  const handleAddAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApptTitle.trim()) return;
    const nextAppointments = [
      ...practical.appointments,
      {
        id: createId('rdv'),
        date: newApptDate || todayInputDate(),
        title: newApptTitle.trim(),
        location: newApptLoc.trim(),
        done: false,
      },
    ].sort((a, b) => a.date.localeCompare(b.date));

    await db.practical.put({
      ...practical,
      appointments: nextAppointments,
      updatedAt: new Date().toISOString(),
    });
    setNewApptTitle('');
    setNewApptLoc('');
    showToast('Rendez-vous ajouté');
  };

  const toggleAppointment = async (id: string) => {
    const next = practical.appointments.map((a) =>
      a.id === id ? { ...a, done: !a.done } : a
    );
    await db.practical.put({
      ...practical,
      appointments: next,
      updatedAt: new Date().toISOString(),
    });
  };

  const removeAppointment = async (id: string) => {
    await db.practical.put({
      ...practical,
      appointments: practical.appointments.filter((a) => a.id !== id),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const localIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')}T${String(
      now.getHours()
    ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:00`;

    const nextLogs = [
      {
        id: createId('log'),
        timestamp: localIso,
        kind: logKind,
        detail: logDetail.trim() || LOG_META[logKind].label,
      },
      ...practical.dailyLogs,
    ].slice(0, 40);

    await db.practical.put({
      ...practical,
      dailyLogs: nextLogs,
      updatedAt: now.toISOString(),
    });
    setLogDetail('');
    showToast(`${LOG_META[logKind].label} noté`);
  };

  const removeLog = async (id: string) => {
    await db.practical.put({
      ...practical,
      dailyLogs: practical.dailyLogs.filter((l) => l.id !== id),
      updatedAt: new Date().toISOString(),
    });
  };

  const formatLogTime = (iso: string) => {
    const match = iso.match(/T(\d{2}):(\d{2})/);
    const time = match ? `${match[1]} h ${match[2]}` : '';
    return `${formatFrenchShortDate(iso)}${time ? ` · ${time}` : ''}`;
  };

  return (
    <div className="space-y-4">
      {/* Sizes Card */}
      <section className="paper-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Shirt className="h-4.5 w-4.5" style={{ color: 'var(--accent-sage)' }} />
          <h2
            className="font-serif-editorial text-lg font-medium"
            style={{ color: 'var(--ink-primary)' }}
          >
            Tailles actuelles
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
              Vêtements
            </label>
            <input
              type="text"
              className="paper-input text-xs"
              value={clothingSize}
              onChange={(e) => setClothingSize(e.target.value)}
              placeholder="Ex. 1 mois (54 cm)"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
              Couches
            </label>
            <input
              type="text"
              className="paper-input text-xs"
              value={diaperSize}
              onChange={(e) => setDiaperSize(e.target.value)}
              placeholder="Ex. Taille 1 (2–5 kg)"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
              Chaussons
            </label>
            <input
              type="text"
              className="paper-input text-xs"
              value={shoeSize}
              onChange={(e) => setShoeSize(e.target.value)}
              placeholder="Ex. 0–3 mois"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSaveSizes}
            className="btn-secondary px-4 py-1.5 text-xs"
          >
            Enregistrer les tailles
          </button>
        </div>
      </section>

      {/* Daily Quick Log */}
      <section className="paper-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Milk className="h-4.5 w-4.5" style={{ color: 'var(--accent-peach-ink)' }} />
          <h2
            className="font-serif-editorial text-lg font-medium"
            style={{ color: 'var(--ink-primary)' }}
          >
            Suivi du jour
          </h2>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {(Object.keys(LOG_META) as DailyLogKind[]).map((kind) => {
            const active = logKind === kind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setLogKind(kind)}
                className="flex flex-col items-center gap-0.5 rounded-xl py-2 text-[11px] font-semibold transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--accent-peach-soft)'
                    : 'var(--bg-subtle)',
                  color: active ? 'var(--accent-peach-ink)' : 'var(--ink-secondary)',
                }}
              >
                <span className="text-base">{LOG_META[kind].emoji}</span>
                {LOG_META[kind].label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleAddLog} className="flex items-center gap-2">
          <input
            type="text"
            className="paper-input text-xs"
            value={logDetail}
            onChange={(e) => setLogDetail(e.target.value)}
            placeholder={LOG_META[logKind].placeholder}
          />
          <button
            type="submit"
            className="btn-primary shrink-0 px-3.5 py-2.5 text-xs"
            aria-label="Ajouter au suivi"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>

        {practical.dailyLogs.length > 0 && (
          <div className="divide-y pt-1" style={{ borderColor: 'var(--border-soft)' }}>
            {practical.dailyLogs.slice(0, 8).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between gap-2 py-2"
                style={{ borderColor: 'var(--border-soft)' }}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {LOG_META[log.kind].emoji} {LOG_META[log.kind].label}
                    {log.detail && log.detail !== LOG_META[log.kind].label
                      ? ` · ${log.detail}`
                      : ''}
                  </p>
                  <p className="tabular-nums text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    {formatLogTime(log.timestamp)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeLog(log.id)}
                  aria-label="Supprimer cette note"
                  className="p-1.5 opacity-60 hover:opacity-100"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Pediatrician Memo & Appointments */}
      <section className="paper-card space-y-3 p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Stethoscope className="h-4.5 w-4.5" style={{ color: 'var(--accent-slate)' }} />
          <h2
            className="font-serif-editorial text-lg font-medium"
            style={{ color: 'var(--ink-primary)' }}
          >
            Mémo pédiatre &amp; RDV
          </h2>
        </div>

        <div className="space-y-2">
          <textarea
            rows={2}
            className="paper-input resize-none text-xs"
            value={pediatricianMemo}
            onChange={(e) => setPediatricianMemo(e.target.value)}
            placeholder="Coordonnées du pédiatre, questions à poser, rappels…"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSaveMemo}
              className="btn-secondary px-4 py-1.5 text-xs"
            >
              Enregistrer le mémo
            </button>
          </div>
        </div>

        <div className="border-t pt-3" style={{ borderColor: 'var(--border-soft)' }}>
          <p
            className="mb-2 flex items-center gap-1.5 text-xs font-semibold"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <CalendarClock className="h-3.5 w-3.5" />
            Rappels de rendez-vous
          </p>

          <form onSubmit={handleAddAppointment} className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                className="paper-input tabular-nums text-xs"
                value={newApptDate}
                onChange={(e) => setNewApptDate(e.target.value)}
              />
              <input
                type="text"
                className="paper-input text-xs"
                value={newApptLoc}
                onChange={(e) => setNewApptLoc(e.target.value)}
                placeholder="Lieu (optionnel)"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                className="paper-input text-xs"
                value={newApptTitle}
                onChange={(e) => setNewApptTitle(e.target.value)}
                placeholder="Ex. Visite pédiatre des 2 mois"
              />
              <button
                type="submit"
                disabled={!newApptTitle.trim()}
                className="btn-primary shrink-0 px-3.5 py-2.5 text-xs"
                aria-label="Ajouter le rendez-vous"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </form>

          {practical.appointments.length > 0 && (
            <div className="mt-3 space-y-2">
              {practical.appointments.map((appt) => (
                <div
                  key={appt.id}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                >
                  <button
                    type="button"
                    onClick={() => toggleAppointment(appt.id)}
                    aria-label={appt.done ? 'Marquer à faire' : 'Marquer fait'}
                    className="shrink-0"
                  >
                    {appt.done ? (
                      <CheckCircle2 className="h-4.5 w-4.5" style={{ color: 'var(--accent-sage)' }} />
                    ) : (
                      <Circle className="h-4.5 w-4.5" style={{ color: 'var(--ink-muted)' }} />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-semibold ${appt.done ? 'line-through opacity-60' : ''}`}
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {appt.title}
                    </p>
                    <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      {formatFrenchShortDate(appt.date)}
                      {appt.location ? ` · ${appt.location}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAppointment(appt.id)}
                    aria-label="Supprimer ce rendez-vous"
                    className="p-1 opacity-60 hover:opacity-100"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
