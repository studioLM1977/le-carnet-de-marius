import { useState } from 'react';
import { Delete, Lock } from 'lucide-react';
import { verifyPin } from '../../lib/pin';

interface PinLockScreenProps {
  firstName: string;
  pinHash: string | null;
  onUnlock: () => void;
}

export function PinLockScreen({
  firstName,
  pinHash,
  onUnlock,
}: PinLockScreenProps) {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = async (digit: string) => {
    if (digits.length >= 4) return;
    setError(false);
    const next = `${digits}${digit}`;
    setDigits(next);

    if (next.length === 4) {
      const ok = await verifyPin(next, pinHash);
      if (ok) {
        onUnlock();
      } else {
        setError(true);
        window.setTimeout(() => {
          setDigits('');
        }, 420);
      }
    }
  };

  const handleBackspace = () => {
    setError(false);
    setDigits((prev) => prev.slice(0, -1));
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div
      className="no-print stationery-bg fixed inset-0 z-[80] flex flex-col items-center justify-center px-6"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      <div className="w-full max-w-xs text-center">
        <div
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--accent-sage-soft)', color: 'var(--accent-sage)' }}
        >
          <Lock className="h-6 w-6" />
        </div>

        <h1
          className="font-serif-editorial mt-4 text-2xl font-medium"
          style={{ color: 'var(--ink-primary)' }}
        >
          Le Carnet de {firstName || 'Marius'}
        </h1>
        <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
          Entrez votre code à 4 chiffres pour ouvrir le carnet
        </p>

        {/* PIN Dots */}
        <div className="mt-6 flex items-center justify-center gap-4">
          {[0, 1, 2, 3].map((i) => {
            const filled = i < digits.length;
            return (
              <span
                key={i}
                className="h-3.5 w-3.5 rounded-full transition-all"
                style={{
                  backgroundColor: error
                    ? 'var(--accent-rose)'
                    : filled
                      ? 'var(--accent-sage)'
                      : 'transparent',
                  border: `1.5px solid ${
                    error
                      ? 'var(--accent-rose)'
                      : filled
                        ? 'var(--accent-sage)'
                        : 'var(--border-medium)'
                  }`,
                }}
              />
            );
          })}
        </div>

        {error && (
          <p className="mt-3 text-xs font-medium" style={{ color: 'var(--accent-rose)' }}>
            Code incorrect, réessayez.
          </p>
        )}

        {/* Keypad */}
        <div className="mt-8 grid grid-cols-3 gap-3">
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => handleDigit(k)}
              className="paper-card flex h-14 items-center justify-center text-xl font-medium tabular-nums transition-transform active:scale-95"
              style={{ color: 'var(--ink-primary)' }}
            >
              {k}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="paper-card flex h-14 items-center justify-center text-xl font-medium tabular-nums transition-transform active:scale-95"
            style={{ color: 'var(--ink-primary)' }}
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Effacer"
            className="flex h-14 items-center justify-center rounded-2xl transition-opacity hover:opacity-75"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
