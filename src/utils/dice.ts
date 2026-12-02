export interface DiceRollResult {
  id: number;
  label: string;
  formula: string;
  total: number;
  detail: string;
  isCrit?: boolean;
  isFumble?: boolean;
}

let rollCounter = 1;

export function rollD20(label: string, modifier: number): DiceRollResult {
  const nat = Math.floor(Math.random() * 20) + 1;
  const total = nat + modifier;
  const sign = modifier >= 0 ? `+ ${modifier}` : `- ${Math.abs(modifier)}`;
  return {
    id: rollCounter++,
    label,
    formula: `1d20 ${sign}`,
    total,
    detail: `[${nat}] ${sign}`,
    isCrit: nat === 20,
    isFumble: nat === 1,
  };
}

/**
 * Parses and rolls standard D&D dice expressions such as:
 * "2d10 + 10 + 4d6", "26d6", "28d20 + 252"
 */
export function rollFormula(label: string, expression: string): DiceRollResult {
  const cleaned = expression.replace(/\s+/g, '');
  const tokens = cleaned.match(/[+-]?[^+-]+/g) || [];
  let total = 0;
  const parts: string[] = [];

  for (const token of tokens) {
    const sign = token.startsWith('-') ? -1 : 1;
    const raw = token.replace(/^[+-]/, '');
    const diceMatch = raw.match(/^(\d+)d(\d+)$/i);

    if (diceMatch) {
      const count = parseInt(diceMatch[1], 10);
      const sides = parseInt(diceMatch[2], 10);
      let subSum = 0;
      const rolls: number[] = [];
      for (let i = 0; i < count; i++) {
        const r = Math.floor(Math.random() * sides) + 1;
        subSum += r;
        rolls.push(r);
      }
      total += sign * subSum;
      const preview =
        rolls.length <= 6
          ? `[${rolls.join(', ')}]`
          : `[${rolls.slice(0, 5).join(', ')}, … (${rolls.length}d${sides}=${subSum})]`;
      parts.push(`${sign < 0 ? '- ' : parts.length > 0 ? '+ ' : ''}${preview}`);
    } else {
      const flat = parseInt(raw, 10);
      if (!Number.isNaN(flat)) {
        total += sign * flat;
        parts.push(`${sign < 0 ? '- ' : parts.length > 0 ? '+ ' : ''}${flat}`);
      }
    }
  }

  return {
    id: rollCounter++,
    label,
    formula: expression,
    total,
    detail: parts.join(' '),
  };
}
