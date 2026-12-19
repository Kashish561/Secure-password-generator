export type PasswordOptions = {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeSimilar: boolean;
};

export const MIN_LENGTH = 6;
export const MAX_LENGTH = 64;

const SETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/",
} as const;

const SIMILAR = new Set("0O1lI|".split(""));

export type CharSetKey = keyof typeof SETS;
export const SET_KEYS: CharSetKey[] = ["uppercase", "lowercase", "numbers", "symbols"];

function activeSets(options: PasswordOptions): string[] {
  return SET_KEYS.filter((key) => options[key]).map((key) => {
    const chars = SETS[key];
    return options.excludeSimilar
      ? chars
          .split("")
          .filter((c) => !SIMILAR.has(c))
          .join("")
      : chars;
  });
}

/** Unbiased random integer in [0, max) from the secure random source. */
function randomInt(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    const value = buf[0] ?? 0;
    if (value < limit) return value % max;
  }
}

function pick(chars: string): string {
  return chars.charAt(randomInt(chars.length));
}

export function generatePassword(options: PasswordOptions): string {
  const sets = activeSets(options);
  if (sets.length === 0) return "";
  const length = Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, Math.round(options.length)));
  const pool = sets.join("");

  // One character from every chosen group, then fill from the whole pool.
  const chars = sets.map(pick);
  while (chars.length < length) chars.push(pick(pool));

  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    const a = chars[i] ?? "";
    chars[i] = chars[j] ?? "";
    chars[j] = a;
  }
  return chars.join("");
}

export type Strength = { label: "Weak" | "Fair" | "Strong" | "Very strong"; level: 1 | 2 | 3 | 4; bits: number };

export function getStrength(options: PasswordOptions): Strength {
  const poolSize = activeSets(options).join("").length;
  const bits = poolSize > 0 ? Math.round(options.length * Math.log2(poolSize)) : 0;
  if (bits < 45) return { label: "Weak", level: 1, bits };
  if (bits < 65) return { label: "Fair", level: 2, bits };
  if (bits < 90) return { label: "Strong", level: 3, bits };
  return { label: "Very strong", level: 4, bits };
}
