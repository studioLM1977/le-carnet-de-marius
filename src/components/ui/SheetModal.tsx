import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface SheetModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function SheetModal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: SheetModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="animate-fade-in fixed inset-0 bg-[#1e2423]/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        className="animate-sheet-up relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] sm:max-h-[88dvh] sm:max-w-lg sm:rounded-[1.75rem]"
        style={{
          backgroundColor: 'var(--bg-card)',
          boxShadow: 'var(--shadow-float)',
          border: '1px solid var(--border-soft)',
        }}
      >
        {/* Drag handle hint on mobile */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <div
            className="h-1 w-10 rounded-full"
            style={{ backgroundColor: 'var(--border-medium)' }}
          />
        </div>

        <div
          className="flex items-start justify-between gap-4 border-b px-5 pb-3.5 pt-3 sm:pt-5"
          style={{ borderColor: 'var(--border-soft)' }}
        >
          <div className="min-w-0">
            <h2
              className="font-serif-editorial text-xl font-medium leading-snug tracking-tight"
              style={{ color: 'var(--ink-primary)' }}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-75"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--ink-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

        {footer && (
          <div
            className="border-t px-5 py-3.5"
            style={{
              borderColor: 'var(--border-soft)',
              paddingBottom: 'max(0.875rem, var(--safe-bottom))',
              backgroundColor: 'var(--bg-card)',
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
