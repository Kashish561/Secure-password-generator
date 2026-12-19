import { describe, expect, it } from "vitest";
import { generatePassword, getStrength, type PasswordOptions } from "@/lib/password";

const base: PasswordOptions = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeSimilar: false,
};

describe("generatePassword", () => {
  it("returns the requested length", () => {
    for (const length of [6, 16, 64]) {
      expect(generatePassword({ ...base, length })).toHaveLength(length);
    }
  });

  it("includes every chosen character group", () => {
    for (let i = 0; i < 200; i++) {
      const pw = generatePassword({ ...base, length: 6 });
      expect(pw).toMatch(/[A-Z]/);
      expect(pw).toMatch(/[a-z]/);
      expect(pw).toMatch(/[0-9]/);
      expect(pw).toMatch(/[^A-Za-z0-9]/);
    }
  });

  it("uses only the chosen character groups", () => {
    for (let i = 0; i < 100; i++) {
      const pw = generatePassword({ ...base, uppercase: false, lowercase: false, symbols: false });
      expect(pw).toMatch(/^[0-9]+$/);
    }
  });

  it("leaves out look-alike characters when asked", () => {
    for (let i = 0; i < 200; i++) {
      expect(generatePassword({ ...base, length: 64, excludeSimilar: true })).not.toMatch(/[0O1lI|]/);
    }
  });
});

describe("getStrength", () => {
  it("rates short digit-only passwords weak and long mixed ones very strong", () => {
    expect(
      getStrength({ ...base, length: 6, uppercase: false, lowercase: false, symbols: false }).label,
    ).toBe("Weak");
    expect(getStrength({ ...base, length: 24 }).label).toBe("Very strong");
  });
});
