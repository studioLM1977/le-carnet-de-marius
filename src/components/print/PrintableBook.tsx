import { useAllPhotoUrls } from '../../hooks/usePhotoUrl';
import { formatDuration } from '../../lib/audioUtils';
import {
  calculateBabyAge,
  formatFrenchDate,
  formatFrenchShortDate,
  formatHeightCm,
  formatTimeFromIso,
  formatWeightKg,
} from '../../lib/dates';
import { computeTeethOrder } from '../../lib/teethData';
import type {
  BabyProfile,
  FirstWordEntry,
  GrowthMeasurement,
  GuestbookEntry,
  MemoryEntry,
  MonthlyCard,
  RelativeCard,
  StoredAudioClip,
  TasteDiscoveryEntry,
  ToothRecord,
} from '../../types/models';

interface PrintableBookProps {
  profile: BabyProfile;
  measurements: GrowthMeasurement[];
  memories: MemoryEntry[];
  monthlyCards: MonthlyCard[];
  relatives: RelativeCard[];
  guestbook: GuestbookEntry[];
  teeth: ToothRecord[];
  audioClips: StoredAudioClip[];
  firstWords: FirstWordEntry[];
  tastes: TasteDiscoveryEntry[];
}

export function PrintableBook({
  profile,
  measurements,
  memories,
  monthlyCards,
  relatives,
  guestbook,
  teeth,
  audioClips,
  firstWords,
  tastes,
}: PrintableBookProps) {
  const orderedTeeth = computeTeethOrder(teeth);
  const sortedAudio = [...audioClips].sort((a, b) => a.date.localeCompare(b.date));
  const sortedWords = [...firstWords].sort((a, b) => a.date.localeCompare(b.date));
  const sortedTastes = [...tastes].sort((a, b) => a.date.localeCompare(b.date));
  const photoUrls = useAllPhotoUrls(true);
  const age = calculateBabyAge(profile.birthDate);
  const birthTime = formatTimeFromIso(profile.birthDate);

  const heroPhoto = profile.photoId ? photoUrls.get(profile.photoId) : undefined;
  const sortedMemories = [...memories].sort((a, b) => a.date.localeCompare(b.date));
  const sortedMeasurements = [...measurements].sort((a, b) => a.date.localeCompare(b.date));
  const sortedMonthly = [...monthlyCards].sort((a, b) => a.monthIndex - b.monthIndex);
  const sortedRelatives = [...relatives].sort((a, b) => a.order - b.order);

  return (
    <div className="print-only">
      {/* Cover Page */}
      <section className="print-cover">
        <p
          style={{
            fontSize: '11pt',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#6B9080',
            fontWeight: 600,
          }}
        >
          Carnet de naissance &amp; souvenirs
        </p>
        <h1
          className="font-serif-editorial"
          style={{ fontSize: '36pt', marginTop: '10px', color: '#2E3436' }}
        >
          Le Carnet de {profile.firstName || 'Marius'}
        </h1>

        {heroPhoto && (
          <img
            src={heroPhoto}
            alt={profile.firstName}
            style={{
              width: '180px',
              height: '180px',
              objectFit: 'cover',
              borderRadius: '9999px',
              margin: '28px auto',
              border: '4px solid #FFFFFF',
              boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
            }}
          />
        )}

        <div style={{ fontSize: '12pt', color: '#5F6A6C', lineHeight: 1.7, marginTop: '12px' }}>
          {profile.birthDate && (
            <p>
              Né le {formatFrenchDate(profile.birthDate)}
              {birthTime ? ` à ${birthTime.replace(':', ' h ')}` : ''}
            </p>
          )}
          {profile.birthPlace && <p>{profile.birthPlace}</p>}
          {(profile.birthWeightG || profile.birthHeightCm || profile.birthHeadCm) && (
            <p style={{ marginTop: '6px', color: '#2E3436', fontWeight: 600 }}>
              {formatWeightKg(profile.birthWeightG)} · {formatHeightCm(profile.birthHeightCm)} · PC{' '}
              {formatHeightCm(profile.birthHeadCm)}
            </p>
          )}
          {age.valid && (
            <p style={{ marginTop: '16px', fontSize: '10pt', color: '#6B9080' }}>
              Édition du {formatFrenchDate(new Date())} ({age.formattedAge})
            </p>
          )}
        </div>
      </section>

      {/* Time Capsule */}
      {(profile.timeCapsule.weather ||
        profile.timeCapsule.news ||
        profile.timeCapsule.song ||
        profile.timeCapsule.breadPrice ||
        profile.timeCapsule.anecdote) && (
        <section className="print-section">
          <h2 className="font-serif-editorial" style={{ fontSize: '18pt', marginBottom: '10px', color: '#2E3436' }}>
            Le monde à sa naissance
          </h2>
          <div className="print-card" style={{ fontSize: '10.5pt', lineHeight: 1.6 }}>
            {profile.timeCapsule.weather && (
              <p><strong>Météo :</strong> {profile.timeCapsule.weather}</p>
            )}
            {profile.timeCapsule.news && (
              <p><strong>Actualité :</strong> {profile.timeCapsule.news}</p>
            )}
            {profile.timeCapsule.song && (
              <p><strong>Chanson du moment :</strong> {profile.timeCapsule.song}</p>
            )}
            {profile.timeCapsule.breadPrice && (
              <p><strong>Prix d’une baguette :</strong> {profile.timeCapsule.breadPrice}</p>
            )}
            {profile.timeCapsule.anecdote && (
              <p style={{ marginTop: '8px', fontStyle: 'italic' }}>
                « {profile.timeCapsule.anecdote} »
              </p>
            )}
          </div>
        </section>
      )}

      {/* Monthly Gallery */}
      {sortedMonthly.length > 0 && (
        <section className="print-section">
          <h2 className="font-serif-editorial" style={{ fontSize: '18pt', marginBottom: '10px', color: '#2E3436' }}>
            Mois par mois
          </h2>
          {sortedMonthly.map((card) => {
            const url = card.photoId ? photoUrls.get(card.photoId) : undefined;
            return (
              <div key={card.monthIndex} className="print-card" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                {url && (
                  <img
                    src={url}
                    alt={`M${card.monthIndex}`}
                    style={{ width: '105px', height: '105px', objectFit: 'cover', borderRadius: '10px', flexShrink: 0 }}
                  />
                )}
                <div>
                  <h3 className="font-serif-editorial" style={{ fontSize: '13pt', color: '#2E3436' }}>
                    {card.monthIndex === 0 ? 'M0 — Naissance' : `M${card.monthIndex} — ${card.monthIndex} mois`}
                  </h3>
                  {card.summary && (
                    <p style={{ fontSize: '10pt', color: '#4A5254', marginTop: '4px', lineHeight: 1.5 }}>
                      {card.summary}
                    </p>
                  )}
                  {card.highlights && (
                    <p style={{ fontSize: '9.5pt', color: '#6B9080', marginTop: '4px', fontWeight: 600 }}>
                      {card.highlights}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Memories */}
      {sortedMemories.length > 0 && (
        <section className="print-section print-page-break">
          <h2 className="font-serif-editorial" style={{ fontSize: '18pt', marginBottom: '10px', color: '#2E3436' }}>
            Journal des souvenirs
          </h2>
          {sortedMemories.map((m) => {
            const url = m.photoId ? photoUrls.get(m.photoId) : undefined;
            return (
              <div key={m.id} className="print-card">
                <p style={{ fontSize: '9pt', color: '#6B9080', fontWeight: 600 }}>
                  {formatFrenchDate(m.date)} · {m.category}
                  {m.isMilestone ? ' · Première fois' : ''}
                </p>
                <h3 className="font-serif-editorial" style={{ fontSize: '13pt', marginTop: '2px', color: '#2E3436' }}>
                  {m.moodEmoji ? `${m.moodEmoji} ` : ''}{m.title}
                </h3>
                {m.note && (
                  <p style={{ fontSize: '10pt', color: '#4A5254', marginTop: '4px', lineHeight: 1.5 }}>
                    {m.note}
                  </p>
                )}
                {url && (
                  <img
                    src={url}
                    alt={m.title}
                    style={{ maxHeight: '180px', borderRadius: '10px', marginTop: '8px', objectFit: 'cover' }}
                  />
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Growth Table */}
      {sortedMeasurements.length > 0 && (
        <section className="print-section">
          <h2 className="font-serif-editorial" style={{ fontSize: '18pt', marginBottom: '10px', color: '#2E3436' }}>
            Mesures souvenir
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt' }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid #D9D3C9', textAlign: 'left' }}>
                <th style={{ padding: '6px 8px' }}>Date</th>
                <th style={{ padding: '6px 8px' }}>Poids</th>
                <th style={{ padding: '6px 8px' }}>Taille</th>
                <th style={{ padding: '6px 8px' }}>PC</th>
                <th style={{ padding: '6px 8px' }}>Note</th>
              </tr>
            </thead>
            <tbody>
              {sortedMeasurements.map((m) => (
                <tr key={m.id} style={{ borderBottom: '1px solid #EAE5DD' }}>
                  <td style={{ padding: '6px 8px' }}>{formatFrenchShortDate(m.date)}</td>
                  <td style={{ padding: '6px 8px' }}>{formatWeightKg(m.weightG)}</td>
                  <td style={{ padding: '6px 8px' }}>{formatHeightCm(m.heightCm)}</td>
                  <td style={{ padding: '6px 8px' }}>{formatHeightCm(m.headCm)}</td>
                  <td style={{ padding: '6px 8px', color: '#5F6A6C' }}>{m.note || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ fontSize: '8.5pt', color: '#889395', marginTop: '6px' }}>
            Ce suivi est purement souvenir et ne remplace pas le carnet de santé médical.
          </p>
        </section>
      )}

      {/* Family */}
      {sortedRelatives.length > 0 && (
        <section className="print-section">
          <h2 className="font-serif-editorial" style={{ fontSize: '18pt', marginBottom: '10px', color: '#2E3436' }}>
            Sa famille &amp; ses proches
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {sortedRelatives.map((r) => (
              <div key={r.id} className="print-card" style={{ marginBottom: 0 }}>
                <p style={{ fontWeight: 700, fontSize: '11pt', color: '#2E3436' }}>{r.name}</p>
                <p style={{ fontSize: '9pt', color: '#6B9080', fontWeight: 600 }}>{r.relation}</p>
                {r.note && (
                  <p style={{ fontSize: '9.5pt', color: '#5F6A6C', marginTop: '3px' }}>« {r.note} »</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Guestbook */}
      {guestbook.length > 0 && (
        <section className="print-section print-page-break">
          <h2 className="font-serif-editorial" style={{ fontSize: '18pt', marginBottom: '10px', color: '#2E3436' }}>
            Livre d’or &amp; Vœux pour ses 18 ans
          </h2>
          {guestbook.map((g) => (
            <div key={g.id} className="print-card">
              <p style={{ fontSize: '11pt', fontWeight: 700, color: '#2E3436' }}>
                {g.author} {g.relation ? `· ${g.relation}` : ''}
              </p>
              {g.sealed ? (
                <p style={{ fontSize: '10pt', fontStyle: 'italic', color: '#966F26', marginTop: '4px' }}>
                  [Lettre scellée — à ouvrir pour ses 18 ans]
                </p>
              ) : (
                <>
                  <p style={{ fontSize: '10pt', color: '#4A5254', marginTop: '4px', lineHeight: 1.5 }}>
                    « {g.message} »
                  </p>
                  {g.prediction && (
                    <p style={{ fontSize: '9.5pt', color: '#6B9080', marginTop: '4px' }}>
                      Prédiction : {g.prediction}
                    </p>
                  )}
                </>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Baby Teeth */}
      {orderedTeeth.length > 0 && (
        <section className="print-section">
          <h2 className="font-serif-editorial" style={{ fontSize: '18pt', marginBottom: '10px', color: '#2E3436' }}>
            Dents de lait ({orderedTeeth.length} / 20)
          </h2>
          <div className="print-card" style={{ fontSize: '10pt', lineHeight: 1.6 }}>
            {orderedTeeth.map(({ spec, record, orderNumber }) => (
              <p key={spec.toothId}>
                <strong>#{orderNumber} {spec.frenchName}</strong> — {formatFrenchShortDate(record.eruptedDate)}
                {record.note ? ` · ${record.note}` : ''}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* Voice Notes Index */}
      {sortedAudio.length > 0 && (
        <section className="print-section">
          <h2 className="font-serif-editorial" style={{ fontSize: '18pt', marginBottom: '10px', color: '#2E3436' }}>
            Boîte à voix ({sortedAudio.length})
          </h2>
          <div className="print-card" style={{ fontSize: '10pt', lineHeight: 1.6 }}>
            {sortedAudio.map((clip) => (
              <p key={clip.id}>
                <strong>{clip.title}</strong> ({clip.category}, {formatDuration(clip.durationSec)}) —{' '}
                {formatFrenchShortDate(clip.date)}
                {clip.speaker ? ` · ${clip.speaker}` : ''}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* First Words */}
      {sortedWords.length > 0 && (
        <section className="print-section">
          <h2 className="font-serif-editorial" style={{ fontSize: '18pt', marginBottom: '10px', color: '#2E3436' }}>
            Premiers mots ({sortedWords.length})
          </h2>
          <div className="print-card" style={{ fontSize: '10pt', lineHeight: 1.6 }}>
            {sortedWords.map((w) => (
              <p key={w.id}>
                <strong>« {w.spoken} »</strong>
                {w.meaning ? ` — ${w.meaning}` : ''} ({formatFrenchShortDate(w.date)})
              </p>
            ))}
          </div>
        </section>
      )}

      {/* Taste Discoveries */}
      {sortedTastes.length > 0 && (
        <section className="print-section">
          <h2 className="font-serif-editorial" style={{ fontSize: '18pt', marginBottom: '10px', color: '#2E3436' }}>
            Découverte des goûts ({sortedTastes.length})
          </h2>
          <div className="print-card" style={{ fontSize: '10pt', lineHeight: 1.6 }}>
            {sortedTastes.map((t) => {
              const label =
                t.reaction === 'loved' ? 'Adoré' : t.reaction === 'grimace' ? 'Grimace' : 'Curieux';
              return (
                <p key={t.id}>
                  <strong>{t.food}</strong> ({t.category}, {label}) — {formatFrenchShortDate(t.date)}
                </p>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
