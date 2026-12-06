import {
  AlertTriangle,
  Check,
  Dices,
  Flame,
  Play,
  RotateCcw,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  getDragonCompendium,
  type EncounterChoice,
} from '../data/dragonCompendium';
import type { DragonFieldInteraction, DragonMood } from '../data/dragonInteractions';
import {
  formatMod,
  getAbilityModifier,
  type DragonAction,
  type DragonSpec,
} from '../data/dragons';
import { rollD20, rollFormula, type DiceRollResult } from '../utils/dice';
import { WorkspaceTab } from './WorkspaceTab';

export type SheetTab = 'combat' | 'lair' | 'guide' | 'encounter' | 'workspace';

interface StatBlockDrawerProps {
  dragon: DragonSpec;
  currentMood: DragonMood;
  open: boolean;
  onClose: () => void;
  onTriggerBreath: () => void;
  onTriggerSignaturePower: () => void;
  onStageReaction: (reaction: 'power' | 'breath' | 'rest' | 'none') => void;
  fieldInteractions: DragonFieldInteraction[];
  activeInteractionId: string | null;
  onTriggerFieldInteraction: (interaction: DragonFieldInteraction) => void;
  requestedTab: { tab: SheetTab; seq: number } | null;
}

interface EncounterResolution {
  choiceId: string;
  choiceLabel: string;
  passed: boolean;
  checkSummary?: string;
  outcomeText: string;
}

const ABILITY_KEYS: { key: keyof DragonSpec['abilities']; label: string }[] = [
  { key: 'str', label: 'STR' },
  { key: 'dex', label: 'DEX' },
  { key: 'con', label: 'CON' },
  { key: 'int', label: 'INT' },
  { key: 'wis', label: 'WIS' },
  { key: 'cha', label: 'CHA' },
];

const DRAWER_TABS: { id: SheetTab; label: string }[] = [
  { id: 'combat', label: 'Combat' },
  { id: 'lair', label: 'Lair' },
  { id: 'guide', label: 'Field Guide' },
  { id: 'encounter', label: 'Encounter' },
  { id: 'workspace', label: 'Workspace' },
];

export function StatBlockDrawer({
  dragon,
  currentMood,
  open,
  onClose,
  onTriggerBreath,
  onTriggerSignaturePower,
  onStageReaction,
  fieldInteractions,
  activeInteractionId,
  onTriggerFieldInteraction,
  requestedTab,
}: StatBlockDrawerProps) {
  const [tab, setTab] = useState<SheetTab>('combat');
  const [lastRoll, setLastRoll] = useState<DiceRollResult | null>(null);
  const [encounterResult, setEncounterResult] = useState<EncounterResolution | null>(null);

  const compendium = getDragonCompendium(dragon.id);
  const breathAction = dragon.actions.find((a) => a.isBreathWeapon);
  const hasActionSignaturePower = dragon.actions.some((a) => a.isSignaturePower);
  const doInteractions = fieldInteractions.filter((item) => item.kind === 'do');
  const dontInteractions = fieldInteractions.filter((item) => item.kind === 'dont');

  // Reset encounter choice state whenever the user switches dragons
  useEffect(() => {
    setEncounterResult(null);
  }, [dragon.id]);

  // Honor external tab jump requests (e.g. "Field Guide" button in Reaction Caption)
  useEffect(() => {
    if (requestedTab) {
      setTab(requestedTab.tab);
    }
  }, [requestedTab]);

  const handleRollAbility = (label: string, score: number) => {
    setLastRoll(rollD20(`${dragon.shortName} ${label} Check`, getAbilityModifier(score)));
  };

  const handleRollSave = (ability: string, bonus: number) => {
    setLastRoll(rollD20(`${dragon.shortName} ${ability} Save`, bonus));
  };

  const handleRollHP = () => {
    setLastRoll(rollFormula(`${dragon.shortName} Hit Points`, dragon.hitDice));
  };

  const handleRollAttack = (action: DragonAction) => {
    if (action.attackBonus !== undefined) {
      setLastRoll(rollD20(`${action.name} Attack`, action.attackBonus));
    }
  };

  const handleRollDamage = (action: DragonAction) => {
    if (action.isBreathWeapon) {
      onTriggerBreath();
    }
    if (action.isSignaturePower) {
      onTriggerSignaturePower();
    }
    if (action.damageDice) {
      setLastRoll(
        rollFormula(
          `${action.name}${action.damageType ? ` (${action.damageType})` : ''}`,
          action.damageDice,
        ),
      );
    }
  };

  const handleActivateSignaturePower = () => {
    onTriggerSignaturePower();
    const sp = compendium.signaturePower;
    if (sp.damageDice) {
      setLastRoll(
        rollFormula(
          `${sp.name}${sp.damageType ? ` (${sp.damageType})` : ''}`,
          sp.damageDice,
        ),
      );
    }
  };

  const handleSelectEncounterChoice = (choice: EncounterChoice) => {
    let passed = true;
    let checkSummary: string | undefined;

    if (choice.check) {
      const roll = rollD20(`${choice.check.skill} Check`, choice.check.bonus);
      setLastRoll(roll);
      passed = roll.total >= choice.check.dc;
      checkSummary = `${choice.check.skill} · Rolled ${roll.total} vs DC ${choice.check.dc}`;
    }

    const outcomeText =
      !passed && choice.failureOutcome ? choice.failureOutcome : choice.successOutcome;

    setEncounterResult({
      choiceId: choice.id,
      choiceLabel: choice.label,
      passed,
      checkSummary,
      outcomeText,
    });

    onStageReaction(choice.stageReaction);
  };

  const familyLabel =
    dragon.family === 'legendary'
      ? dragon.epicTitle || 'Legendary Dragon'
      : dragon.family === 'chromatic'
        ? 'Chromatic Dragon'
        : dragon.family === 'metallic'
          ? 'Metallic Dragon'
          : 'Gem Dragon';

  return (
    <aside
      aria-label={`${dragon.name} Stat Block`}
      aria-hidden={!open}
      className={`fixed top-14 right-0 bottom-0 z-25 w-[min(520px,100vw)] bg-[#111319]/98 border-l border-[#c89648]/25 flex flex-col transition-transform duration-200 ease-out shadow-2xl ${
        open ? 'translate-x-0' : 'translate-x-full pointer-events-none'
      }`}
    >
      {/* Header */}
      <div className="px-6 pt-5 pb-4 border-b border-white/10 shrink-0">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              className="text-xl md:text-2xl font-bold text-[#f4efe4] leading-tight"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              {dragon.name}
            </h2>
            <p className="mt-1 text-xs md:text-sm text-[#a8a399]">
              {dragon.size} dragon · {dragon.alignment} · {familyLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close stat block"
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#9e9990] hover:text-[#f4efe4] hover:bg-white/8 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 4 Single-Line Compendium Drawer Tabs */}
        <div
          role="tablist"
          aria-label="Dragon compendium sections"
          className="mt-4 flex items-center gap-1 p-1 bg-[#181b23] rounded-lg border border-white/8 w-full overflow-x-auto dragon-scroll"
        >
          {DRAWER_TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559] ${
                  active
                    ? 'bg-[#292e3d] text-[#f4efe4]'
                    : 'text-[#9a968e] hover:text-[#e6e1d7]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto dragon-scroll px-6 py-5 space-y-5 text-sm leading-relaxed text-[#dbd6cc]">
        {tab === 'combat' && (
          <>
            {/* Combat Vitals */}
            <dl className="space-y-2 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="font-semibold text-[#d4a559]">Armor Class</dt>
                <dd className="font-mono tabular-nums text-[#f3efe6]">
                  {dragon.armorClass}{' '}
                  <span className="font-sans text-[#9c978d]">({dragon.armorNote})</span>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="font-semibold text-[#d4a559]">Hit Points</dt>
                <dd className="flex items-center gap-2 font-mono tabular-nums text-[#f3efe6]">
                  <span>
                    {dragon.hitPoints}{' '}
                    <span className="text-[#9c978d]">({dragon.hitDice})</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleRollHP}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-sans font-medium text-[#d4a559] hover:text-[#f3efe6] bg-[#1b1f2a] hover:bg-[#262b38] rounded border border-[#c89648]/30 transition-colors cursor-pointer"
                  >
                    <Dices className="w-3 h-3" aria-hidden="true" />
                    <span>Roll</span>
                  </button>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="font-semibold text-[#d4a559] shrink-0">Speed</dt>
                <dd className="text-right text-[#ebe6dc]">{dragon.speed}</dd>
              </div>
            </dl>

            <div className="stat-rule" />

            {/* 6-Column Ability Score Matrix */}
            <div>
              <div className="grid grid-cols-6 gap-1.5 text-center">
                {ABILITY_KEYS.map(({ key, label }) => {
                  const score = dragon.abilities[key];
                  const mod = getAbilityModifier(score);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleRollAbility(label, score)}
                      title={`Roll ${label} ability check`}
                      className="py-2 px-1 rounded-lg bg-[#171a22] hover:bg-[#212532] border border-white/8 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559]"
                    >
                      <div className="text-[11px] font-semibold tracking-wider text-[#d4a559]">
                        {label}
                      </div>
                      <div className="mt-0.5 text-base font-semibold font-mono tabular-nums text-[#f4efe4]">
                        {score}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-[#a8a399]">
                        {formatMod(mod)}
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[#88847c]">
                Click any ability, saving throw, weapon attack, or signature power to roll.
              </p>
            </div>

            <div className="stat-rule" />

            {/* Secondary Defenses, Senses, Languages & Challenge */}
            <dl className="space-y-2 text-[13px]">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <dt className="font-semibold text-[#d4a559]">Saving Throws</dt>
                <dd className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  {dragon.savingThrows.map((st) => (
                    <button
                      key={st.ability}
                      type="button"
                      onClick={() => handleRollSave(st.ability, st.bonus)}
                      className="font-mono tabular-nums text-[#ebe6dc] hover:text-[#e6be7a] underline decoration-[#c89648]/40 underline-offset-3 cursor-pointer"
                    >
                      {st.ability} {formatMod(st.bonus)}
                    </button>
                  ))}
                </dd>
              </div>

              <div>
                <dt className="inline font-semibold text-[#d4a559]">Skills </dt>
                <dd className="inline text-[#dfd9ce]">{dragon.skills}</dd>
              </div>

              {dragon.damageResistances && (
                <div>
                  <dt className="inline font-semibold text-[#d4a559]">Damage Resistances </dt>
                  <dd className="inline text-[#dfd9ce]">{dragon.damageResistances}</dd>
                </div>
              )}

              <div>
                <dt className="inline font-semibold text-[#d4a559]">Damage Immunities </dt>
                <dd className="inline text-[#dfd9ce]">{dragon.damageImmunities}</dd>
              </div>

              {dragon.conditionImmunities && (
                <div>
                  <dt className="inline font-semibold text-[#d4a559]">Condition Immunities </dt>
                  <dd className="inline text-[#dfd9ce]">{dragon.conditionImmunities}</dd>
                </div>
              )}

              <div>
                <dt className="inline font-semibold text-[#d4a559]">Senses </dt>
                <dd className="inline text-[#dfd9ce]">{dragon.senses}</dd>
              </div>

              <div>
                <dt className="inline font-semibold text-[#d4a559]">Languages </dt>
                <dd className="inline text-[#dfd9ce]">{dragon.languages}</dd>
              </div>

              <div className="flex items-baseline justify-between gap-4 pt-1">
                <div>
                  <dt className="inline font-semibold text-[#d4a559]">Challenge </dt>
                  <dd className="inline font-mono tabular-nums text-[#f4efe4]">
                    {dragon.challengeRating} ({dragon.xp})
                  </dd>
                </div>
                <div>
                  <dt className="inline font-semibold text-[#d4a559]">Proficiency </dt>
                  <dd className="inline font-mono tabular-nums text-[#f4efe4]">
                    +{dragon.proficiencyBonus}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="stat-rule" />

            {/* Traits */}
            <section className="space-y-3">
              <h3
                className="text-base font-bold tracking-wide text-[#e2b66c]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Traits
              </h3>
              {dragon.traits.map((trait) => (
                <p key={trait.name} className="text-[13.5px] leading-relaxed text-[#d9d4ca]">
                  <strong className="font-semibold italic text-[#f4efe4]">{trait.name}.</strong>{' '}
                  {trait.description}
                </p>
              ))}
            </section>

            {/* Actions */}
            <section className="space-y-3.5">
              <h3
                className="text-base font-bold tracking-wide text-[#e2b66c] pb-1 border-b border-[#c89648]/30"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Actions
              </h3>
              {dragon.actions.map((action) => (
                <div key={action.name} className="space-y-1.5">
                  <p className="text-[13.5px] leading-relaxed text-[#d9d4ca]">
                    <strong className="font-semibold italic text-[#f4efe4]">
                      {action.name}
                      {action.recharge ? ` (${action.recharge})` : ''}.
                    </strong>{' '}
                    {action.description}
                  </p>
                  {(action.attackBonus !== undefined ||
                    action.damageDice ||
                    action.isBreathWeapon ||
                    action.isSignaturePower) && (
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {action.attackBonus !== undefined && (
                        <button
                          type="button"
                          onClick={() => handleRollAttack(action)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono tabular-nums text-[#ece7dd] bg-[#1a1e29] hover:bg-[#252a38] border border-white/12 rounded-md transition-colors cursor-pointer"
                        >
                          <Dices className="w-3 h-3 text-[#d4a559]" aria-hidden="true" />
                          <span>Hit {formatMod(action.attackBonus)}</span>
                        </button>
                      )}
                      {action.damageDice && (
                        <button
                          type="button"
                          onClick={() => handleRollDamage(action)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono tabular-nums text-[#ece7dd] bg-[#1a1e29] hover:bg-[#252a38] border border-white/12 rounded-md transition-colors cursor-pointer"
                        >
                          {action.isBreathWeapon ? (
                            <Flame className="w-3 h-3 text-[#e09f45]" aria-hidden="true" />
                          ) : action.isSignaturePower ? (
                            <Zap className="w-3 h-3 text-[#e2b66c]" aria-hidden="true" />
                          ) : (
                            <Dices className="w-3 h-3 text-[#d4a559]" aria-hidden="true" />
                          )}
                          <span>Damage {action.damageDice}</span>
                        </button>
                      )}
                      {action.isBreathWeapon && !action.damageDice && (
                        <button
                          type="button"
                          onClick={onTriggerBreath}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#ece7dd] bg-[#1a1e29] hover:bg-[#252a38] border border-white/12 rounded-md transition-colors cursor-pointer"
                        >
                          <Flame className="w-3 h-3 text-[#e09f45]" aria-hidden="true" />
                          <span>Preview Breath</span>
                        </button>
                      )}
                      {action.isSignaturePower && (
                        <button
                          type="button"
                          onClick={onTriggerSignaturePower}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#ece7dd] bg-[#1a1e29] hover:bg-[#252a38] border border-[#c89648]/40 rounded-md transition-colors cursor-pointer"
                        >
                          <Zap className="w-3 h-3 text-[#e2b66c]" aria-hidden="true" />
                          <span>Activate in 3D</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {/* Signature Lair Power quick-action for Chromatic & Metallic dragons */}
              {!hasActionSignaturePower && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[13.5px] leading-relaxed text-[#d9d4ca]">
                    <strong className="font-semibold italic text-[#f4efe4]">
                      {compendium.signaturePower.name} ({compendium.signaturePower.category}).
                    </strong>{' '}
                    {compendium.signaturePower.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={handleActivateSignaturePower}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#ece7dd] bg-[#1a1e29] hover:bg-[#252a38] border border-[#c89648]/40 rounded-md transition-colors cursor-pointer"
                    >
                      <Zap className="w-3 h-3 text-[#e2b66c]" aria-hidden="true" />
                      <span>
                        {compendium.signaturePower.damageDice
                          ? `Activate & Roll ${compendium.signaturePower.damageDice}`
                          : 'Activate in 3D'}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Legendary Actions */}
            <section className="space-y-3 pb-2">
              <h3
                className="text-base font-bold tracking-wide text-[#e2b66c] pb-1 border-b border-[#c89648]/30"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Legendary Actions
              </h3>
              <p className="text-[13px] text-[#aba69c]">{dragon.legendaryActionIntro}</p>
              <div className="space-y-2.5">
                {dragon.legendaryActions.map((la) => (
                  <p key={la.name} className="text-[13.5px] leading-relaxed text-[#d9d4ca]">
                    <strong className="font-semibold text-[#f4efe4]">
                      {la.name}
                      {la.cost > 1 ? ` (Costs ${la.cost} Actions)` : ''}.
                    </strong>{' '}
                    {la.description}
                  </p>
                ))}
              </div>
            </section>
          </>
        )}

        {tab === 'lair' && (
          <div className="space-y-6">
            <section className="space-y-2">
              <h3
                className="text-base font-bold tracking-wide text-[#e2b66c] pb-1 border-b border-[#c89648]/30"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {dragon.lairTitle}
              </h3>
              <p className="text-xs text-[#9c978d]">
                Habitat: {dragon.habitat} · Primary Element: {dragon.element}
              </p>
              <p className="text-[14px] leading-relaxed text-[#dfd9ce]">{dragon.lore}</p>
              {dragon.sizeScale && (
                <p className="pt-1 text-[13px] leading-relaxed text-[#c9c3b8]">
                  <strong className="font-semibold text-[#e2b66c]">Scale &amp; Stature.</strong>{' '}
                  {dragon.sizeScale}
                </p>
              )}
            </section>

            <section className="space-y-2.5">
              <h3
                className="text-base font-bold tracking-wide text-[#e2b66c] pb-1 border-b border-[#c89648]/30"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Lair Actions
              </h3>
              <p className="text-xs text-[#9c978d]">
                On initiative count 20 (losing initiative ties), the dragon takes a lair action:
              </p>
              <ul className="space-y-2.5 list-disc pl-5 text-[13.5px] text-[#d9d4ca]">
                {dragon.lairActions.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="space-y-2.5 pb-4">
              <h3
                className="text-base font-bold tracking-wide text-[#e2b66c] pb-1 border-b border-[#c89648]/30"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Regional Effects
              </h3>
              <ul className="space-y-2.5 list-disc pl-5 text-[13.5px] text-[#d9d4ca]">
                {dragon.regionalEffects.map((effect, idx) => (
                  <li key={idx}>{effect}</li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {tab === 'guide' && (
          <div className="space-y-6 pb-4">
            {/* Twin Special Powers Quick Reference */}
            <section className="space-y-3">
              <h3
                className="text-base font-bold tracking-wide text-[#e2b66c] pb-1 border-b border-[#c89648]/30"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Special Powers
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {breathAction && (
                  <div className="p-4 rounded-lg bg-[#161922] border border-white/10 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-[#e2b66c]">
                        {breathAction.name}
                      </div>
                      <p className="text-xs leading-relaxed text-[#cfc9be]">
                        {breathAction.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRollDamage(breathAction)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#f4efe4] bg-[#212534] hover:bg-[#2c3144] border border-white/12 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Flame className="w-3.5 h-3.5 text-[#e09f45]" aria-hidden="true" />
                      <span>Preview in 3D</span>
                    </button>
                  </div>
                )}

                <div className="p-4 rounded-lg bg-[#161922] border border-white/10 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#e2b66c]">
                      {compendium.signaturePower.name}
                    </div>
                    <p className="text-xs leading-relaxed text-[#cfc9be]">
                      {compendium.signaturePower.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleActivateSignaturePower}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#f4efe4] bg-[#212534] hover:bg-[#2c3144] border border-[#c89648]/40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-[#e2b66c]" aria-hidden="true" />
                    <span>Activate in 3D</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Adventurer's Survival Guide: Interactive Do This / Don't Do This */}
            <section className="space-y-4">
              <div className="p-4 rounded-lg bg-[#161922] border border-white/10 space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/8">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-[#6ee7b7]">
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Do This</span>
                  </h3>
                  <span className="text-[11px] text-[#8d8980]">Click to test live in 3D</span>
                </div>
                <div className="space-y-3">
                  {doInteractions.map((item) => {
                    const isActive = activeInteractionId === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-lg border transition-colors space-y-2 ${
                          isActive
                            ? 'bg-[#162721] border-[#6ee7b7]/55'
                            : 'bg-[#12151d] border-white/8'
                        }`}
                      >
                        <p className="text-[13.5px] leading-relaxed text-[#d9d4ca]">
                          <strong className="font-semibold text-[#f4efe4]">{item.title}</strong>{' '}
                          {item.detail}
                        </p>
                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span className="text-[11px] text-[#9b978f]">
                            Reaction mood: <span className="text-[#6ee7b7]">{item.mood}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onTriggerFieldInteraction(item)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#e7f7ef] bg-[#193027] hover:bg-[#203d32] border border-[#6ee7b7]/35 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559]"
                          >
                            <Play className="w-3 h-3 text-[#6ee7b7]" aria-hidden="true" />
                            <span>Try on Stage ({item.shortcut})</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#161922] border border-white/10 space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/8">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-[#fca5a5]">
                    <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Don’t Do This</span>
                  </h3>
                  <span className="text-[11px] text-[#8d8980]">Click to test live in 3D</span>
                </div>
                <div className="space-y-3">
                  {dontInteractions.map((item) => {
                    const isActive = activeInteractionId === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-lg border transition-colors space-y-2 ${
                          isActive
                            ? 'bg-[#2a171c] border-[#f87171]/55'
                            : 'bg-[#12151d] border-white/8'
                        }`}
                      >
                        <p className="text-[13.5px] leading-relaxed text-[#d9d4ca]">
                          <strong className="font-semibold text-[#f4efe4]">{item.title}</strong>{' '}
                          {item.detail}
                        </p>
                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span className="text-[11px] text-[#9b978f]">
                            Reaction mood: <span className="text-[#fca5a5]">{item.mood}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onTriggerFieldInteraction(item)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#fdecec] bg-[#321a20] hover:bg-[#412028] border border-[#f87171]/35 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559]"
                          >
                            <Play className="w-3 h-3 text-[#fca5a5]" aria-hidden="true" />
                            <span>Try on Stage ({item.shortcut})</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}

        {tab === 'encounter' && (
          <div className="space-y-5 pb-4">
            <section className="space-y-2">
              <h3
                className="text-lg font-bold tracking-wide text-[#e2b66c]"
                style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
              >
                {compendium.encounter.title}
              </h3>
              <p className="text-xs text-[#9c978d]">{compendium.encounter.setting}</p>
            </section>

            <section className="space-y-3.5 text-[14px] leading-relaxed text-[#dfd9ce]">
              {compendium.encounter.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </section>

            <div className="stat-rule" />

            <section className="space-y-3">
              <p className="text-[13.5px] font-medium text-[#f4efe4]">
                {compendium.encounter.question}
              </p>

              <div className="space-y-2.5">
                {compendium.encounter.choices.map((choice) => {
                  const isChosen = encounterResult?.choiceId === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleSelectEncounterChoice(choice)}
                      className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d4a559] ${
                        isChosen
                          ? 'bg-[#232838] border-[#c89648]/65 text-[#f5f0e6]'
                          : 'bg-[#161922] hover:bg-[#1e2230] border-white/10 text-[#dfd9ce]'
                      }`}
                    >
                      <div className="text-[13.5px] font-medium text-[#f4efe4] leading-snug">
                        {choice.label}
                      </div>
                      <div className="mt-1 text-xs text-[#a8a399] font-mono">
                        {choice.approach}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {encounterResult && (
              <section className="p-4 rounded-lg bg-[#171b26] border border-[#c89648]/40 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {encounterResult.passed ? (
                      <>
                        <Check className="w-4 h-4 text-[#6ee7b7] shrink-0" aria-hidden="true" />
                        <span className="text-[#6ee7b7]">Outcome</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle
                          className="w-4 h-4 text-[#fca5a5] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-[#fca5a5]">Complication</span>
                      </>
                    )}
                    {encounterResult.checkSummary && (
                      <>
                        <span aria-hidden="true" className="text-white/25">
                          ·
                        </span>
                        <span className="font-mono text-[#c5bfb5] font-normal">
                          {encounterResult.checkSummary}
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setEncounterResult(null)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#d4a559] hover:text-[#f4efe4] bg-[#202433] hover:bg-[#2a3044] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                </div>
                <p className="text-[13.5px] leading-relaxed text-[#e6e1d7]">
                  {encounterResult.outcomeText}
                </p>
              </section>
            )}
          </div>
        )}

        {tab === 'workspace' && <WorkspaceTab dragon={dragon} currentMood={currentMood} />}
      </div>

      {/* Interactive Dice Roll Tray (only shown once user clicks a roll) */}
      {lastRoll && (
        <div className="px-6 py-3.5 bg-[#171a23] border-t border-[#c89648]/35 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#b5b0a6]">
              <span className="truncate font-medium text-[#ede8de]">{lastRoll.label}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{lastRoll.formula}</span>
              {lastRoll.isCrit && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#f5c26b]">Critical 20</span>
                </>
              )}
              {lastRoll.isFumble && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#f87171]">Natural 1</span>
                </>
              )}
            </div>
            <div className="mt-0.5 text-xs font-mono text-[#8e8a82] truncate">
              {lastRoll.detail}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-2xl font-bold font-mono tabular-nums text-[#f3c677]">
              {lastRoll.total}
            </span>
            <button
              type="button"
              onClick={() => setLastRoll(null)}
              aria-label="Clear roll result"
              className="p-1.5 text-[#9a968e] hover:text-[#f4efe4] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
