import { FolderOpen, ScrollText, X } from 'lucide-react';
import type { DragonFamily } from '../data/dragons';

export type FamilyFilter = 'all' | DragonFamily;

interface TopBarProps {
  activeFilter: FamilyFilter;
  onFilterChange: (filter: FamilyFilter) => void;
  statBlockOpen: boolean;
  onToggleStatBlock: () => void;
  onOpenWorkspace: () => void;
}

const NAV_ITEMS: { id: FamilyFilter; label: string }[] = [
  { id: 'all', label: 'All 18' },
  { id: 'chromatic', label: 'Chromatic' },
  { id: 'metallic', label: 'Metallic' },
  { id: 'gem', label: 'Gem' },
  { id: 'legendary', label: 'Legendary' },
];

export function TopBar({
  activeFilter,
  onFilterChange,
  statBlockOpen,
  onToggleStatBlock,
  onOpenWorkspace,
}: TopBarProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-30 h-14 px-5 md:px-7 flex items-center justify-between gap-6 bg-[#0c0e13]/95 border-b border-white/10">
      {/* Zone 1: Single text element wordmark */}
      <span
        className="text-base md:text-lg font-bold tracking-[0.06em] text-[#f3efe6] whitespace-nowrap shrink-0 select-none"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Draconomicon 3D
      </span>

      {/* Zone 2: Clean single-line text navigation links */}
      <nav aria-label="Dragon family filter" className="flex items-center gap-5 md:gap-7">
        {NAV_ITEMS.map((item) => {
          const isActive = activeFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onFilterChange(item.id)}
              className={`relative py-1 text-xs md:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4a559] ${
                isActive ? 'text-[#f3efe6]' : 'text-[#9a9894] hover:text-[#e6e1d6]'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#d4a559]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Compact Workspace & Stat Block actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenWorkspace}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs md:text-sm font-medium rounded-md bg-[#171b24] text-[#dad5cb] hover:text-[#f3efe6] hover:bg-[#222736] border border-white/12 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a559]"
        >
          <FolderOpen className="w-4 h-4 text-[#d4a559]" aria-hidden="true" />
          <span className="hidden sm:inline">Workspace</span>
        </button>

        <button
          type="button"
          onClick={onToggleStatBlock}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a559] ${
            statBlockOpen
              ? 'bg-[#232732] text-[#f3efe6] hover:bg-[#2d3240] border border-white/15'
              : 'bg-[#c89648] text-[#0c0e13] hover:bg-[#d8a95d]'
          }`}
        >
          {statBlockOpen ? (
            <>
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Close Sheet</span>
            </>
          ) : (
            <>
              <ScrollText className="w-4 h-4" aria-hidden="true" />
              <span>Stat Block</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}

