import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  Maximize2,
  Moon,
  RotateCw,
  X,
  Zap,
} from 'lucide-react';
import type { DragonSpec } from '../data/dragons';
import type { DragonFieldInteraction } from '../data/dragonInteractions';
import type { CameraPresetId, RestState } from '../three/DragonStage';

interface BottomDockProps {
  dragons: DragonSpec[];
  selectedDragon: DragonSpec;
  onSelectDragon: (dragon: DragonSpec) => void;
  onStepDragon: (dir: -1 | 1) => void;
  activePreset: CameraPresetId;
  onSelectPreset: (preset: CameraPresetId) => void;
  wingSpread: boolean;
  onToggleWingSpread: () => void;
  turntable: boolean;
  onToggleTurntable: () => void;
  onTriggerBreath: () => void;
  signaturePowerName: string;
  onTriggerSignaturePower: () => void;
  restState: RestState;
  restLabel: string;
  onToggleRest: () => void;
  fieldInteractions: DragonFieldInteraction[];
  activeInteractionId: string | null;
  activeReaction: DragonFieldInteraction | null;
  onTriggerFieldInteraction: (interaction: DragonFieldInteraction) => void;
  onDismissReaction: () => void;
  onOpenFieldGuide: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  statBlockOpen: boolean;
}

const CAMERA_OPTIONS: { id: CameraPresetId; label: string }[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'lair', label: 'Lair' },
  { id: 'head', label: 'Head' },
  { id: 'wings', label: 'Wings' },
  { id: 'profile', label: 'Profile' },
  { id: 'top', label: 'Top' },
];

export function BottomDock({
  dragons,
  selectedDragon,
  onSelectDragon,
  onStepDragon,
  activePreset,
  onSelectPreset,
  wingSpread,
  onToggleWingSpread,
  turntable,
  onToggleTurntable,
  onTriggerBreath,
  signaturePowerName,
  onTriggerSignaturePower,
  restState,
  restLabel,
  onToggleRest,
  fieldInteractions,
  activeInteractionId,
  activeReaction,
  onTriggerFieldInteraction,
  onDismissReaction,
  onOpenFieldGuide,
  collapsed,
  onToggleCollapsed,
  statBlockOpen,
}: BottomDockProps) {
  const isRestingOrGoing = restState === 'resting' || restState === 'to-rest';
  const isPositiveReaction = activeReaction?.kind === 'do';

  return (
    <div
      className={`fixed bottom-4 z-20 transition-all duration-200 ease-out pointer-events-none ${
        statBlockOpen
          ? 'left-4 lg:left-[calc((100vw-520px)/2)] lg:-translate-x-1/2 w-[min(860px,calc(100vw-32px))] lg:w-[min(780px,calc(100vw-560px))]'
          : 'left-1/2 -translate-x-1/2 w-[min(940px,94vw)]'
      }`}
    >
      {/* Non-occluding Reaction Caption anchored cleanly above the dock */}
      {activeReaction && (
        <div className="flex justify-center mb-2 pointer-events-auto">
          <div
            role="status"
            aria-live="polite"
            className={`w-[min(640px,100%)] bg-[#11131a]/96 rounded-xl px-4 py-3 shadow-2xl border ${
              isPositiveReaction ? 'border-[#6ee7b7]/35' : 'border-[#f87171]/40'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0 text-xs">
                {isPositiveReaction ? (
                  <Check className="w-3.5 h-3.5 text-[#6ee7b7] shrink-0" aria-hidden="true" />
                ) : (
                  <AlertTriangle
                    className="w-3.5 h-3.5 text-[#fca5a5] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`font-semibold uppercase tracking-wider shrink-0 ${
                    isPositiveReaction ? 'text-[#6ee7b7]' : 'text-[#fca5a5]'
                  }`}
                >
                  {isPositiveReaction ? 'Do' : "Don't"}
                </span>
                <span aria-hidden="true" className="text-white/25 shrink-0">
                  ·
                </span>
                <span className="font-medium text-[#f4efe4] truncate">{activeReaction.title}</span>
                <span aria-hidden="true" className="text-white/25 hidden sm:inline shrink-0">
                  ·
                </span>
                <span className="text-[#a8a399] hidden sm:inline whitespace-nowrap shrink-0">
                  Mood: {activeReaction.mood}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onOpenFieldGuide}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#d4a559] hover:text-[#f4efe4] bg-[#1a1e29] hover:bg-[#252a38] rounded-md border border-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559]"
                >
                  <BookOpen className="w-3 h-3" aria-hidden="true" />
                  <span>Field Guide</span>
                </button>
                <button
                  type="button"
                  onClick={onDismissReaction}
                  aria-label="Dismiss dragon reaction"
                  className="w-7 h-7 flex items-center justify-center rounded-md text-[#9e9990] hover:text-[#f4efe4] hover:bg-white/8 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p className="mt-1.5 text-[13px] leading-relaxed text-[#dbd6cc]">
              {activeReaction.reactionCaption}
            </p>
          </div>
        </div>
      )}

      {/* Attached collapse/expand handle on top edge of dock */}
      <div className="flex justify-center mb-1.5 pointer-events-auto">
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-expanded={!collapsed}
          className="inline-flex items-center gap-1.5 px-3.5 py-1 text-xs font-medium text-[#b9b4aa] hover:text-[#f3efe6] bg-[#12141b]/95 border border-white/12 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a559]"
        >
          {collapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          )}
        </button>
      </div>

      {/* Collapsible unified dock body */}
      <div
        className={`pointer-events-auto overflow-hidden transition-all duration-200 ease-out ${
          collapsed
            ? 'max-h-0 opacity-0 translate-y-4 pointer-events-none'
            : 'max-h-[420px] opacity-100 translate-y-0'
        }`}
      >
        <div className="bg-[#11131a]/96 border border-white/12 rounded-xl p-3.5 space-y-2.5 shadow-2xl">
          {/* Row 1: Dragon Switcher Rail */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onStepDragon(-1)}
              aria-label="Previous dragon"
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#1a1d27] hover:bg-[#242836] text-[#d6d1c7] border border-white/10 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559]"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex-1 flex items-center gap-1.5 overflow-x-auto dragon-scroll pb-1">
              {dragons.map((d) => {
                const active = d.id === selectedDragon.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onSelectDragon(d)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559] ${
                      active
                        ? 'bg-[#252936] text-[#f6f2ea] border border-[#c89648]/70'
                        : 'bg-[#171a23] text-[#a7a39b] hover:text-[#ede8de] hover:bg-[#1e222e] border border-transparent'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-xs shrink-0 border border-white/25"
                      style={{ backgroundColor: d.visual.primaryColor }}
                    />
                    <span>{d.shortName}</span>
                    <span className="font-mono text-[11px] text-[#8d8980] tabular-nums">
                      CR {d.challengeRating}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onStepDragon(1)}
              aria-label="Next dragon"
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#1a1d27] hover:bg-[#242836] text-[#d6d1c7] border border-white/10 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559]"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Row 2: Camera Presets & Interactive Dragon Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-white/8">
            {/* Camera Presets */}
            <div className="flex items-center gap-1 bg-[#181b24] p-1 rounded-lg border border-white/8">
              {CAMERA_OPTIONS.map((cam) => {
                const isActive = activePreset === cam.id;
                return (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => onSelectPreset(cam.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559] ${
                      isActive
                        ? 'bg-[#2b3040] text-[#f5f1e8]'
                        : 'text-[#9b978f] hover:text-[#ebe6dc]'
                    }`}
                  >
                    {cam.label}
                  </button>
                );
              })}
            </div>

            {/* Interactive Pose & Breath Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onTriggerBreath}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#c89648] text-[#0c0e13] hover:bg-[#d9a95c] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a559]"
              >
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Breath Weapon</span>
              </button>

              <button
                type="button"
                onClick={onTriggerSignaturePower}
                title={`Activate ${signaturePowerName} (P)`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#1d2230] text-[#f3efe6] hover:bg-[#272d40] border border-[#c89648]/45 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559]"
              >
                <Zap className="w-3.5 h-3.5 text-[#e2b66c]" aria-hidden="true" />
                <span>Signature Power</span>
              </button>

              <button
                type="button"
                onClick={onToggleRest}
                aria-pressed={isRestingOrGoing}
                title={restLabel}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559] ${
                  isRestingOrGoing
                    ? 'bg-[#252a38] text-[#f3efe6] border-[#c89648]/60'
                    : 'bg-[#181b24] text-[#b4b0a6] hover:text-[#f3efe6] border-white/10'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isRestingOrGoing ? 'Return to Dais' : 'Rest on Perch'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleWingSpread}
                aria-pressed={wingSpread}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559] ${
                  wingSpread
                    ? 'bg-[#252a38] text-[#f3efe6] border-[#c89648]/60'
                    : 'bg-[#181b24] text-[#b4b0a6] hover:text-[#f3efe6] border-white/10'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Wing Spread</span>
              </button>

              <button
                type="button"
                onClick={onToggleTurntable}
                aria-pressed={turntable}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559] ${
                  turntable
                    ? 'bg-[#252a38] text-[#f3efe6] border-[#c89648]/60'
                    : 'bg-[#181b24] text-[#b4b0a6] hover:text-[#f3efe6] border-white/10'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Turntable</span>
              </button>
            </div>
          </div>

          {/* Row 3: Dragon-Specific Do & Don't Primary Behavioral Interactions */}
          <div
            role="group"
            aria-label={`${selectedDragon.name} Do and Don't interactions`}
            className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 pt-2.5 border-t border-white/8"
          >
            {fieldInteractions.map((item) => {
              const isDo = item.kind === 'do';
              const isActive = activeInteractionId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTriggerFieldInteraction(item)}
                  aria-pressed={isActive}
                  title={`${isDo ? 'Do' : "Don't"} (${item.shortcut}): ${item.title} ${item.detail}`}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-colors min-w-0 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559] ${
                    isDo
                      ? isActive
                        ? 'bg-[#162821] border-[#6ee7b7]/65 text-[#f4efe4]'
                        : 'bg-[#141c1d] hover:bg-[#182522] border-[#6ee7b7]/22 hover:border-[#6ee7b7]/45 text-[#dad5cb]'
                      : isActive
                        ? 'bg-[#2b171d] border-[#f87171]/65 text-[#f4efe4]'
                        : 'bg-[#1d161b] hover:bg-[#261920] border-[#f87171]/24 hover:border-[#f87171]/45 text-[#dad5cb]'
                  }`}
                >
                  {isDo ? (
                    <Check className="w-3.5 h-3.5 text-[#6ee7b7] shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertTriangle
                      className="w-3.5 h-3.5 text-[#fca5a5] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`text-[11px] font-semibold shrink-0 ${
                      isDo ? 'text-[#6ee7b7]' : 'text-[#fca5a5]'
                    }`}
                  >
                    {isDo ? 'Do:' : "Don't:"}
                  </span>
                  <span className="truncate font-medium">{item.dockLabel}</span>
                  <span className="ml-auto pl-1 font-mono text-[10px] text-[#7c7870] hidden sm:inline shrink-0">
                    {item.shortcut}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

