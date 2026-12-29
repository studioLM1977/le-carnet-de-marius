import { BookHeart, Home, LineChart, Settings, SlidersHorizontal, Users } from 'lucide-react';
import { playTap } from '../../lib/soundEngine';
import type { AppTab } from '../../types/models';

interface BottomNavProps {
  activeTab: AppTab;
  onSelect: (tab: AppTab) => void;
  practicalModeEnabled: boolean;
}

export function BottomNav({
  activeTab,
  onSelect,
  practicalModeEnabled,
}: BottomNavProps) {
  const items: Array<{
    id: AppTab;
    label: string;
    icon: typeof Home;
  }> = [
    { id: 'home', label: 'Accueil', icon: Home },
    { id: 'journal', label: 'Journal', icon: BookHeart },
    { id: 'evolution', label: 'Évolution', icon: LineChart },
    { id: 'family', label: 'Proches', icon: Users },
    {
      id: 'settings',
      label: practicalModeEnabled ? 'Utiles' : 'Réglages',
      icon: practicalModeEnabled ? SlidersHorizontal : Settings,
    },
  ];

  return (
    <nav
      aria-label="Navigation principale"
      className="no-print fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-card) 92%, transparent)',
        borderColor: 'var(--border-soft)',
        paddingBottom: 'var(--safe-bottom)',
      }}
    >
      <div className="mx-auto grid max-w-xl grid-cols-5 px-1.5 py-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (!active) playTap();
                onSelect(item.id);
              }}
              aria-current={active ? 'page' : undefined}
              className="flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 transition-all"
              style={{
                backgroundColor: active ? 'var(--accent-sage-soft)' : 'transparent',
                color: active ? 'var(--accent-sage)' : 'var(--ink-muted)',
              }}
            >
              <Icon
                key={active ? `${item.id}-active` : item.id}
                className={`h-[1.2rem] w-[1.2rem] ${active ? 'animate-nav-pop' : ''}`}
                strokeWidth={active ? 2.2 : 1.8}
              />
              <span
                className="text-[11px] leading-tight"
                style={{ fontWeight: active ? 600 : 500 }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
