const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  normalizeStoredTheme,
  resolveEffectiveTheme,
  getNextTheme,
} = require("../app.js");

describe("normalizeStoredTheme", () => {
  it("accepts valid light and dark strings with surrounding whitespace or mixed case", () => {
    assert.equal(normalizeStoredTheme("light"), "light");
    assert.equal(normalizeStoredTheme("dark"), "dark");
    assert.equal(normalizeStoredTheme(" light "), "light");
    assert.equal(normalizeStoredTheme("  DARK\n"), "dark");
    assert.equal(normalizeStoredTheme("Light"), "light");
    assert.equal(normalizeStoredTheme("DaRk"), "dark");
    assert.equal(normalizeStoredTheme("\tlight\r\n"), "light");
    assert.equal(normalizeStoredTheme("  dark  "), "dark");
  });

  it("returns null for empty, whitespace, unknown, Spanish, and non-string values", () => {
    const invalidValues = [
      "",
      "   ",
      "\n\t",
      "system",
      "sistema",
      "auto",
      "sepia",
      "claro",
      "oscuro",
      "true",
      "false",
      "light dark",
      true,
      false,
      0,
      1,
      NaN,
      null,
      undefined,
      [],
      ["dark"],
      { theme: "dark" },
      {},
    ];

    for (const rawValue of invalidValues) {
      assert.equal(
        normalizeStoredTheme(rawValue),
        null,
        `Expected ${String(rawValue)} (${typeof rawValue}) to normalize to null`
      );
    }
  });

  it("does not mutate object or array inputs", () => {
    const obj = { theme: "dark" };
    const arr = ["dark"];
    assert.equal(normalizeStoredTheme(obj), null);
    assert.equal(normalizeStoredTheme(arr), null);
    assert.deepEqual(obj, { theme: "dark" });
    assert.deepEqual(arr, ["dark"]);
  });
});

describe("resolveEffectiveTheme", () => {
  it("falls back to system preference (or light when unavailable) without a valid manual choice", () => {
    const missingOrCorrupt = [
      null,
      undefined,
      "",
      "   ",
      "auto",
      "sistema",
      "system",
      "claro",
      "oscuro",
      "sepia",
      { theme: "dark" },
      ["dark"],
      1,
      true,
      false,
    ];

    for (const stored of missingOrCorrupt) {
      assert.equal(
        resolveEffectiveTheme(stored, true),
        "dark",
        `Expected stored=${String(stored)} with system dark to resolve to dark`
      );
      assert.equal(
        resolveEffectiveTheme(stored, false),
        "light",
        `Expected stored=${String(stored)} with system light to resolve to light`
      );
      assert.equal(
        resolveEffectiveTheme(stored, undefined),
        "light",
        `Expected stored=${String(stored)} with system undefined to resolve to light`
      );
      assert.equal(
        resolveEffectiveTheme(stored, null),
        "light",
        `Expected stored=${String(stored)} with system null to resolve to light`
      );
      assert.equal(
        resolveEffectiveTheme(stored, "true"),
        "light",
        `Expected stored=${String(stored)} with non-boolean truthy system flag to resolve to light`
      );
    }
  });

  it("always lets a valid manual preference override the system preference", () => {
    const lightChoices = ["light", " Light ", "\tLIGHT\n"];
    const darkChoices = ["dark", " DARK ", "\tdArK\n"];
    const systemValues = [true, false, null, undefined];

    for (const choice of lightChoices) {
      for (const systemDark of systemValues) {
        assert.equal(
          resolveEffectiveTheme(choice, systemDark),
          "light",
          `Expected manual choice ${JSON.stringify(choice)} to override system=${String(systemDark)}`
        );
      }
    }

    for (const choice of darkChoices) {
      for (const systemDark of systemValues) {
        assert.equal(
          resolveEffectiveTheme(choice, systemDark),
          "dark",
          `Expected manual choice ${JSON.stringify(choice)} to override system=${String(systemDark)}`
        );
      }
    }
  });
});

describe("getNextTheme", () => {
  it("toggles between light and dark and normalizes whitespace/casing", () => {
    assert.equal(getNextTheme("light"), "dark");
    assert.equal(getNextTheme("dark"), "light");
    assert.equal(getNextTheme(" DARK "), "light");
    assert.equal(getNextTheme(" Light "), "dark");
    assert.equal(getNextTheme("Dark\n"), "light");
  });

  it("returns dark for missing or unexpected current theme values", () => {
    const unexpected = [null, undefined, "", "   ", "auto", "oscuro", 0, 1, false, {}];
    for (const value of unexpected) {
      assert.equal(
        getNextTheme(value),
        "dark",
        `Expected getNextTheme(${String(value)}) to return dark`
      );
    }
  });
});
