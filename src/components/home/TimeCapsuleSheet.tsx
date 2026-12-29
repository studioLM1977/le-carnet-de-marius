import { useEffect, useState } from 'react';
import { db } from '../../db/database';
import type { BabyProfile } from '../../types/models';
import { SheetModal } from '../ui/SheetModal';
import { useToast } from '../ui/Toast';

interface TimeCapsuleSheetProps {
  open: boolean;
  profile: BabyProfile;
  onClose: () => void;
}

export function TimeCapsuleSheet({
  open,
  profile,
  onClose,
}: TimeCapsuleSheetProps) {
  const { showToast } = useToast();
  const [weather, setWeather] = useState('');
  const [news, setNews] = useState('');
  const [song, setSong] = useState('');
  const [breadPrice, setBreadPrice] = useState('');
  const [anecdote, setAnecdote] = useState('');

  useEffect(() => {
    if (!open) return;
    setWeather(profile.timeCapsule?.weather || '');
    setNews(profile.timeCapsule?.news || '');
    setSong(profile.timeCapsule?.song || '');
    setBreadPrice(profile.timeCapsule?.breadPrice || '');
    setAnecdote(profile.timeCapsule?.anecdote || '');
  }, [open, profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.profile.put({
      ...profile,
      timeCapsule: {
        weather: weather.trim(),
        news: news.trim(),
        song: song.trim(),
        breadPrice: breadPrice.trim(),
        anecdote: anecdote.trim(),
      },
      updatedAt: new Date().toISOString(),
    });
    showToast('Capsule temporelle enregistrée');
    onClose();
  };

  return (
    <SheetModal
      open={open}
      onClose={onClose}
      title="Le monde à sa naissance"
      subtitle="Une petite capsule temporelle qu’il adorera relire plus grand"
      footer={
        <div className="flex items-center justify-end gap-2.5">
          <button type="button" onClick={onClose} className="btn-secondary">
            Annuler
          </button>
          <button type="submit" form="capsule-form" className="btn-primary">
            Enregistrer
          </button>
        </div>
      }
    >
      <form id="capsule-form" onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Météo du jour
          </label>
          <input
            type="text"
            className="paper-input"
            value={weather}
            onChange={(e) => setWeather(e.target.value)}
            placeholder="Ex. Grand soleil, brise légère, 12 °C"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Actualité marquante
          </label>
          <textarea
            rows={2}
            className="paper-input resize-none"
            value={news}
            onChange={(e) => setNews(e.target.value)}
            placeholder="Ce qui faisait la une ce jour-là…"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Chanson / Musique du moment
          </label>
          <input
            type="text"
            className="paper-input"
            value={song}
            onChange={(e) => setSong(e.target.value)}
            placeholder="La chanson écoutée en boucle à la maison"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Prix d’une baguette
          </label>
          <input
            type="text"
            className="paper-input"
            value={breadPrice}
            onChange={(e) => setBreadPrice(e.target.value)}
            placeholder="Ex. 1,25 € la tradition"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Anecdote de naissance
          </label>
          <textarea
            rows={3}
            className="paper-input resize-none"
            value={anecdote}
            onChange={(e) => setAnecdote(e.target.value)}
            placeholder="Un détail drôle, tendre ou inoubliable de ce premier jour…"
          />
        </div>
      </form>
    </SheetModal>
  );
}
