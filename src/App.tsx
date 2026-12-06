import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomDock } from './components/BottomDock';
import { StatBlockDrawer, type SheetTab } from './components/StatBlockDrawer';
import { TopBar, type FamilyFilter } from './components/TopBar';
import { DRAGONS, type DragonSpec } from './data/dragons';
import { getDragonCompendium } from './data/dragonCompendium';
import {
  getDragonFieldInteractions,
  POSITIVE_MOODS,
  type DragonFieldInteraction,
  type DragonMood,
} from './data/dragonInteractions';
import {
  DragonStage,
  type CameraPresetId,
  type RestHoverInfo,
  type RestState,
} from './three/DragonStage';
import { getRestingObjectLabel } from './three/restingObjectBuilder';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<DragonStage | null>(null);

  const [familyFilter, setFamilyFilter] = useState<FamilyFilter>('all');
  const [selectedDragonId, setSelectedDragonId] = useState<string>(DRAGONS[0].id);
  const [statBlockOpen, setStatBlockOpen] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('hero');
  const [wingSpread, setWingSpread] = useState<boolean>(false);
  const [turntable, setTurntable] = useState<boolean>(false);
  const [webglLost, setWebglLost] = useState<boolean>(false);
  const [restState, setRestState] = useState<RestState>('dais');
  const [restLabel, setRestLabel] = useState<string>(getRestingObjectLabel(DRAGONS[0].id));
  const [restHover, setRestHover] = useState<RestHoverInfo>({
    hovered: false,
    label: getRestingObjectLabel(DRAGONS[0].id),
    screenX: 0,
    screenY: 0,
  });
  const [dragonMood, setDragonMood] = useState<DragonMood>('Neutral');
  const [activeInteractionId, setActiveInteractionId] = useState<string | null>(null);
  const [activeReaction, setActiveReaction] = useState<DragonFieldInteraction | null>(null);
  const [drawerTabRequest, setDrawerTabRequest] = useState<{ tab: SheetTab; seq: number } | null>(
    null,
  );

  const filteredDragons = useMemo(() => {
    if (familyFilter === 'all') return DRAGONS;
    return DRAGONS.filter((d) => d.family === familyFilter);
  }, [familyFilter]);

  const selectedDragon: DragonSpec = useMemo(() => {
    return (
      filteredDragons.find((d) => d.id === selectedDragonId) ||
      filteredDragons[0] ||
      DRAGONS[0]
    );
  }, [filteredDragons, selectedDragonId]);

  // Keep selectedDragonId synchronized when family filter changes
  useEffect(() => {
    if (!filteredDragons.some((d) => d.id === selectedDragonId) && filteredDragons.length > 0) {
      setSelectedDragonId(filteredDragons[0].id);
    }
  }, [filteredDragons, selectedDragonId]);

  // Initialize Three.js WebGL stage once inside isolated container ref
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    let stage: DragonStage | null = null;
    try {
      stage = new DragonStage(mount, {
        onContextStateChange: (lost) => setWebglLost(lost),
        onRestStateChange: (state, label) => {
          setRestState(state);
          setRestLabel(label);
        },
        onRestHoverChange: (info) => setRestHover(info),
      });
      stageRef.current = stage;
      stage.setDragon(DRAGONS[0]);
    } catch {
      setWebglLost(true);
    }

    return () => {
      stage?.dispose();
      stageRef.current = null;
    };
  }, []);

  // Update active 3D dragon and reset behavioral mood/reaction whenever selection changes
  useEffect(() => {
    stageRef.current?.setDragon(selectedDragon);
    setDragonMood('Neutral');
    setActiveInteractionId(null);
    setActiveReaction(null);
  }, [selectedDragon]);

  // Sync interactive stage controls
  useEffect(() => {
    stageRef.current?.setWingSpread(wingSpread);
  }, [wingSpread]);

  useEffect(() => {
    stageRef.current?.setTurntable(turntable);
  }, [turntable]);

  useEffect(() => {
    stageRef.current?.setDrawerOffset(statBlockOpen ? 520 : 0);
  }, [statBlockOpen]);

  const handleSelectPreset = useCallback((preset: CameraPresetId) => {
    setActivePreset(preset);
    stageRef.current?.setCameraPreset(preset);
  }, []);

  const handleTriggerBreath = useCallback(() => {
    stageRef.current?.triggerBreathWeapon();
  }, []);

  const handleTriggerSignaturePower = useCallback(() => {
    stageRef.current?.triggerSignaturePower();
  }, []);

  const handleToggleRest = useCallback(() => {
    stageRef.current?.toggleRest();
  }, []);

  const handleStageReaction = useCallback((reaction: 'power' | 'breath' | 'rest' | 'none') => {
    if (reaction === 'power') {
      stageRef.current?.triggerSignaturePower();
    } else if (reaction === 'breath') {
      stageRef.current?.triggerBreathWeapon();
    } else if (reaction === 'rest') {
      stageRef.current?.goToRest();
    }
  }, []);

  const fieldInteractions = useMemo(
    () => getDragonFieldInteractions(selectedDragon.id),
    [selectedDragon.id],
  );

  const handleTriggerFieldInteraction = useCallback((interaction: DragonFieldInteraction) => {
    setDragonMood(interaction.mood);
    setActiveInteractionId(interaction.id);
    setActiveReaction(interaction);
    stageRef.current?.triggerFieldInteraction(interaction);
  }, []);

  const handleOpenFieldGuide = useCallback(() => {
    setStatBlockOpen(true);
    setDrawerTabRequest((prev) => ({ tab: 'guide', seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const handleOpenWorkspace = useCallback(() => {
    setStatBlockOpen(true);
    setDrawerTabRequest((prev) => ({ tab: 'workspace', seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const handleStepDragon = useCallback(
    (dir: -1 | 1) => {
      const idx = filteredDragons.findIndex((d) => d.id === selectedDragon.id);
      if (idx === -1) return;
      const nextIdx = (idx + dir + filteredDragons.length) % filteredDragons.length;
      setSelectedDragonId(filteredDragons[nextIdx].id);
    },
    [filteredDragons, selectedDragon.id],
  );

  // Keyboard shortcuts for effortless tabletop browsing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowRight') {
        handleStepDragon(1);
      } else if (e.key === 'ArrowLeft') {
        handleStepDragon(-1);
      } else if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        const idx = Number(e.key) - 1;
        const target = fieldInteractions[idx];
        if (target) {
          handleTriggerFieldInteraction(target);
        }
      } else if (e.key === 's' || e.key === 'S') {
        setStatBlockOpen((prev) => !prev);
      } else if (e.key === 'b' || e.key === 'B') {
        handleTriggerBreath();
      } else if (e.key === 'p' || e.key === 'P') {
        handleTriggerSignaturePower();
      } else if (e.key === 'r' || e.key === 'R') {
        handleToggleRest();
      } else if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (statBlockOpen) {
          setStatBlockOpen(false);
        } else if (activeReaction) {
          setActiveReaction(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleStepDragon,
    handleTriggerBreath,
    handleTriggerSignaturePower,
    handleToggleRest,
    handleTriggerFieldInteraction,
    fieldInteractions,
    statBlockOpen,
    activeReaction,
  ]);

  const familyKicker =
    selectedDragon.family === 'legendary'
      ? selectedDragon.epicTitle || 'Legendary Dragon'
      : selectedDragon.family === 'chromatic'
        ? 'Chromatic True Dragon'
        : selectedDragon.family === 'metallic'
          ? 'Metallic True Dragon'
          : 'Gem True Dragon';

  const currentIndex = filteredDragons.findIndex((d) => d.id === selectedDragon.id) + 1;
  const activeCompendium = useMemo(
    () => getDragonCompendium(selectedDragon.id),
    [selectedDragon.id],
  );

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0d11] text-[#f0ede6]">
      {/* Isolated Full-Viewport WebGL 3D Canvas Container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D model of ${selectedDragon.name}`}
      />

      {/* Graceful WebGL Fallback Surface */}
      {webglLost && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-8 text-center bg-[#0d0f15]">
          <h2
            className="text-2xl font-bold text-[#f4efe4]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {selectedDragon.name}
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#a6a197]">
            WebGL rendering is currently unavailable or suspended. You can still inspect all 18
            dragon stat blocks using the Stat Block sheet.
          </p>
        </div>
      )}

      {/* Strict 3-Zone Top Bar */}
      <TopBar
        activeFilter={familyFilter}
        onFilterChange={setFamilyFilter}
        statBlockOpen={statBlockOpen}
        onToggleStatBlock={() => setStatBlockOpen((prev) => !prev)}
        onOpenWorkspace={handleOpenWorkspace}
      />

      {/* Minimal Top-Left Subject Title & Quiet Unboxed Metadata (Zero Viewport Occlusion) */}
      <div className="fixed top-20 left-5 md:left-7 z-10 pointer-events-none max-w-md">
        <p className="text-xs text-[#9e9990] font-mono tabular-nums">
          {String(currentIndex).padStart(2, '0')} / {String(filteredDragons.length).padStart(2, '0')}
          <span aria-hidden="true" className="mx-2 text-white/25">
            ·
          </span>
          <span className="font-sans">{familyKicker}</span>
        </p>
        <h1
          className="mt-1 text-2xl md:text-3xl font-bold tracking-wide text-[#f5f0e6] leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          {selectedDragon.name}
        </h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#bfb9ae] font-mono tabular-nums">
          <span>CR {selectedDragon.challengeRating}</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span>AC {selectedDragon.armorClass}</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span>HP {selectedDragon.hitPoints}</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span className="font-sans">{selectedDragon.element}</span>
          {dragonMood !== 'Neutral' && (
            <>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span
                className={`font-sans font-medium ${
                  POSITIVE_MOODS.has(dragonMood) ? 'text-[#6ee7b7]' : 'text-[#fca5a5]'
                }`}
              >
                Mood: {dragonMood}
              </span>
            </>
          )}
        </div>
        <p className="mt-1 text-xs text-[#d4a559]/90 font-medium">
          Lair: {selectedDragon.lairTitle}
          <span aria-hidden="true" className="mx-1.5 text-white/25">
            ·
          </span>
          <span className="text-[#c5bfb5] font-normal">Perch: {restLabel}</span>
        </p>
        <p className="mt-1 text-xs text-[#8f8a81] hidden sm:block">
          Drag to orbit · 1–4 for Do/Don’t · R to rest · B for breath · P for{' '}
          {activeCompendium.signaturePower.name} · S for sheet
        </p>
      </div>

      {/* 3D-Projected Hover Label over the Interactable Resting Object */}
      {restHover.hovered && (
        <div
          className="fixed z-20 pointer-events-none px-3 py-1.5 rounded-lg bg-[#11131a]/95 border border-[#c89648]/55 shadow-xl text-xs whitespace-nowrap -translate-x-1/2 -translate-y-full"
          style={{
            left: `${Math.round(restHover.screenX)}px`,
            top: `${Math.round(restHover.screenY)}px`,
          }}
        >
          <div className="font-semibold text-[#f4efe4]">{restHover.label}</div>
          <div className="text-[11px] text-[#c8b99c]">
            {restState === 'resting' || restState === 'to-rest'
              ? 'Click to return to dais'
              : selectedDragon.family === 'legendary'
                ? `Click to rest ${selectedDragon.shortName} here`
                : `Click to rest ${selectedDragon.shortName} dragon here`}
          </div>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <BottomDock
        dragons={filteredDragons}
        selectedDragon={selectedDragon}
        onSelectDragon={(d) => setSelectedDragonId(d.id)}
        onStepDragon={handleStepDragon}
        activePreset={activePreset}
        onSelectPreset={handleSelectPreset}
        wingSpread={wingSpread}
        onToggleWingSpread={() => setWingSpread((prev) => !prev)}
        turntable={turntable}
        onToggleTurntable={() => setTurntable((prev) => !prev)}
        onTriggerBreath={handleTriggerBreath}
        signaturePowerName={activeCompendium.signaturePower.name}
        onTriggerSignaturePower={handleTriggerSignaturePower}
        restState={restState}
        restLabel={restLabel}
        onToggleRest={handleToggleRest}
        fieldInteractions={fieldInteractions}
        activeInteractionId={activeInteractionId}
        activeReaction={activeReaction}
        onTriggerFieldInteraction={handleTriggerFieldInteraction}
        onDismissReaction={() => setActiveReaction(null)}
        onOpenFieldGuide={handleOpenFieldGuide}
        collapsed={dockCollapsed}
        onToggleCollapsed={() => setDockCollapsed((prev) => !prev)}
        statBlockOpen={statBlockOpen}
      />

      {/* Full D&D 5e Stat Block & Compendium Slide-Over Sheet */}
      <StatBlockDrawer
        dragon={selectedDragon}
        currentMood={dragonMood}
        open={statBlockOpen}
        onClose={() => setStatBlockOpen(false)}
        onTriggerBreath={handleTriggerBreath}
        onTriggerSignaturePower={handleTriggerSignaturePower}
        onStageReaction={handleStageReaction}
        fieldInteractions={fieldInteractions}
        activeInteractionId={activeInteractionId}
        onTriggerFieldInteraction={handleTriggerFieldInteraction}
        requestedTab={drawerTabRequest}
      />
    </div>
  );
}
