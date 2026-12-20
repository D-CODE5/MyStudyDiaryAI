const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  obtenerFechaLocal,
  cleanTopicDisplay,
  normalizeTopicKey,
  getTopicPeriodRange,
  getComputableSessionForBreakdown,
  normalizeExactMinutes,
  calculateTopicPercent,
  compareTopicItems,
  formatSessionCountSpanish,
  formatTopicCountSpanish,
  formatTopicBreakdownSummary,
  buildTopicBreakdown,
  buildSessionRecords,
  filterSessionRecordsByTopic,
  resolveFilterTopicDisplayName,
  wouldSessionRemainVisibleUnderFilter,
  formatPeriodChangeAnnouncement,
  formatFilterChangeAnnouncement,
  buildNoteKeysByRawIndex,
} = require("../app.js");

describe("cleanTopicDisplay", () => {
  it("returns empty string for non-string values", () => {
    for (const value of [null, undefined, 0, 42, true, false, {}, [], Symbol("x")]) {
      assert.equal(cleanTopicDisplay(value), "");
    }
  });

  it("removes zero-width invisible characters and trims/collapses all whitespace", () => {
    assert.equal(
      cleanTopicDisplay("  \u200B\u200CMatemáticas\u200D\t\n\u00A0 básicos\u2060\uFEFF  "),
      "Matemáticas básicos"
    );
    assert.equal(cleanTopicDisplay("   \t\n\u00A0\u200B\u200C\u200D\u2060\uFEFF  "), "");
    assert.equal(cleanTopicDisplay("HTML\u00A0\u00A0y\n\tCSS"), "HTML y CSS");
    assert.equal(cleanTopicDisplay("<b>JS</b>"), "<b>JS</b>");
  });

  it("preserves original casing, accents, emojis, numbers, symbols, and reserved words", () => {
    assert.equal(cleanTopicDisplay("  Cañón  "), "Cañón");
    assert.equal(cleanTopicDisplay("  📚  "), "📚");
    assert.equal(cleanTopicDisplay("  2026  "), "2026");
    assert.equal(cleanTopicDisplay("  +++  "), "+++");
    assert.equal(cleanTopicDisplay("  __proto__  "), "__proto__");
    assert.equal(cleanTopicDisplay("  constructor  "), "constructor");
    assert.equal(cleanTopicDisplay("  toString  "), "toString");
    assert.equal(cleanTopicDisplay("  hasOwnProperty  "), "hasOwnProperty");
  });
});

describe("normalizeTopicKey", () => {
  it("returns empty string for non-strings, whitespace, or invisible-only topics", () => {
    for (const value of [null, undefined, 123, true, {}, [], "", "   ", "\t\n\u00A0", "\u200B\u200C\u200D\u2060\uFEFF"]) {
      assert.equal(normalizeTopicKey(value), "");
    }
  });

  it("ignores casing, extra whitespace, invisibles, and precomposed/decomposed diacritics", () => {
    const base = normalizeTopicKey("Matemáticas básicas");
    assert.equal(base, "matematicas basicas");
    assert.equal(normalizeTopicKey("  MATEMÁTICAS\t\nBÁSICAS  "), base);
    assert.equal(normalizeTopicKey("matematicas\u00A0\u00A0basicas"), base);
    assert.equal(normalizeTopicKey("matema\u0301ticas\u200B ba\u0301sicas\uFEFF"), base);
    assert.equal(normalizeTopicKey("A\u0301E\u0301I\u0301O\u0301U\u0301U\u0308C\u0327"), "aeiouuc");
    assert.equal(normalizeTopicKey("áéíóúüç"), "aeiouuc");
  });

  it("strictly distinguishes ñ/Ñ from n/N in both precomposed and NFD forms", () => {
    assert.notEqual(normalizeTopicKey("Año"), normalizeTopicKey("Ano"));
    assert.equal(normalizeTopicKey("Año"), "año");
    assert.equal(normalizeTopicKey("Ano"), "ano");

    assert.notEqual(normalizeTopicKey("Ñandú"), normalizeTopicKey("nandu"));
    assert.equal(normalizeTopicKey("Ñandú"), "ñandu");
    assert.equal(normalizeTopicKey("nandu"), "nandu");

    assert.notEqual(normalizeTopicKey("Cañón"), normalizeTopicKey("canon"));
    const canonWithN = normalizeTopicKey("Cañón");
    assert.equal(canonWithN, "cañon");
    assert.equal(normalizeTopicKey("cañon"), canonWithN);
    assert.equal(normalizeTopicKey("CAÑÓN"), canonWithN);
    assert.equal(normalizeTopicKey("ca\u006e\u0303on"), canonWithN);
    assert.equal(normalizeTopicKey("ca\u004e\u0303on"), canonWithN);
    assert.equal(normalizeTopicKey("canon"), "canon");
  });

  it("handles reserved property names, emojis, numbers, and symbols safely", () => {
    assert.equal(normalizeTopicKey("__proto__"), "__proto__");
    assert.equal(normalizeTopicKey("constructor"), "constructor");
    assert.equal(normalizeTopicKey("toString"), "tostring");
    assert.equal(normalizeTopicKey("hasOwnProperty"), "hasownproperty");
    assert.equal(normalizeTopicKey("📚"), "📚");
    assert.equal(normalizeTopicKey("2026"), "2026");
    assert.equal(normalizeTopicKey("+++"), "+++");
  });
});

describe("getTopicPeriodRange", () => {
  it("returns null when today is not a valid local ISO date", () => {
    for (const invalidToday of ["", "2026-02-31", "2026-13-01", "29/03/2026", null, undefined, 20260329]) {
      assert.equal(getTopicPeriodRange("month", invalidToday), null);
    }
  });

  it("computes week, month, 3months, and all ranges and defaults unknown periods to month", () => {
    assert.deepEqual(getTopicPeriodRange("week", "2026-04-15"), {
      startDate: "2026-04-13",
      endDate: "2026-04-15",
    });
    assert.deepEqual(getTopicPeriodRange("month", "2026-04-15"), {
      startDate: "2026-04-01",
      endDate: "2026-04-15",
    });
    assert.deepEqual(getTopicPeriodRange("3months", "2026-04-15"), {
      startDate: "2026-02-01",
      endDate: "2026-04-15",
    });
    assert.deepEqual(getTopicPeriodRange("all", "2026-04-15"), {
      startDate: null,
      endDate: "2026-04-15",
    });
    assert.deepEqual(getTopicPeriodRange("unknown-period", "2026-04-15"), {
      startDate: "2026-04-01",
      endDate: "2026-04-15",
    });
    assert.deepEqual(getTopicPeriodRange(null, "2026-04-15"), {
      startDate: "2026-04-01",
      endDate: "2026-04-15",
    });
  });

  it("handles Sunday 00:30 local time and 01/01 00:30 across year boundaries", () => {
    const sundayEarly = obtenerFechaLocal(new Date(2026, 2, 22, 0, 30, 0));
    assert.equal(sundayEarly, "2026-03-22");
    assert.deepEqual(getTopicPeriodRange("week", sundayEarly), {
      startDate: "2026-03-16",
      endDate: "2026-03-22",
    });

    const newYearEarly = obtenerFechaLocal(new Date(2026, 0, 1, 0, 30, 0));
    assert.equal(newYearEarly, "2026-01-01");
    assert.deepEqual(getTopicPeriodRange("week", newYearEarly), {
      startDate: "2025-12-29",
      endDate: "2026-01-01",
    });
    assert.deepEqual(getTopicPeriodRange("month", newYearEarly), {
      startDate: "2026-01-01",
      endDate: "2026-01-01",
    });
    assert.deepEqual(getTopicPeriodRange("3months", newYearEarly), {
      startDate: "2025-11-01",
      endDate: "2026-01-01",
    });

    assert.deepEqual(getTopicPeriodRange("3months", "2025-12-31"), {
      startDate: "2025-10-01",
      endDate: "2025-12-31",
    });
  });

  it("handles month-end overflow dates (31/03, 31/05) and leap day (29/02/2024)", () => {
    assert.deepEqual(getTopicPeriodRange("3months", "2026-03-31"), {
      startDate: "2026-01-01",
      endDate: "2026-03-31",
    });
    assert.deepEqual(getTopicPeriodRange("3months", "2024-03-31"), {
      startDate: "2024-01-01",
      endDate: "2024-03-31",
    });
    assert.deepEqual(getTopicPeriodRange("3months", "2026-05-31"), {
      startDate: "2026-03-01",
      endDate: "2026-05-31",
    });
    assert.deepEqual(getTopicPeriodRange("month", "2024-02-29"), {
      startDate: "2024-02-01",
      endDate: "2024-02-29",
    });
    assert.deepEqual(getTopicPeriodRange("3months", "2024-02-29"), {
      startDate: "2023-12-01",
      endDate: "2024-02-29",
    });
  });

  it("handles DST transition Sundays (last Sunday of March and October) without shifting limits", () => {
    // 2026-03-29 (02:00 -> 03:00 in Europe/Madrid)
    assert.deepEqual(getTopicPeriodRange("week", "2026-03-29"), {
      startDate: "2026-03-23",
      endDate: "2026-03-29",
    });
    assert.deepEqual(getTopicPeriodRange("month", "2026-03-29"), {
      startDate: "2026-03-01",
      endDate: "2026-03-29",
    });
    assert.deepEqual(getTopicPeriodRange("3months", "2026-03-29"), {
      startDate: "2026-01-01",
      endDate: "2026-03-29",
    });

    // 2026-10-25 (03:00 -> 02:00 in Europe/Madrid)
    assert.deepEqual(getTopicPeriodRange("week", "2026-10-25"), {
      startDate: "2026-10-19",
      endDate: "2026-10-25",
    });
    assert.deepEqual(getTopicPeriodRange("month", "2026-10-25"), {
      startDate: "2026-10-01",
      endDate: "2026-10-25",
    });
    assert.deepEqual(getTopicPeriodRange("3months", "2026-10-25"), {
      startDate: "2026-08-01",
      endDate: "2026-10-25",
    });
  });

  it("keeps dates older than 12 weeks eligible in 3months (when in window) and all", () => {
    const threeMonthsRange = getTopicPeriodRange("3months", "2026-03-31");
    assert.equal("2026-01-01" >= threeMonthsRange.startDate, true);
    assert.equal("2026-01-01" <= threeMonthsRange.endDate, true);

    const allRange = getTopicPeriodRange("all", "2026-03-31");
    assert.equal(allRange.startDate, null);
    assert.equal(allRange.endDate, "2026-03-31");
  });
});

describe("getComputableSessionForBreakdown", () => {
  const today = "2026-03-29";

  it("accepts valid standard and legacy session objects with numeric minutes >= 0.01", () => {
    assert.deepEqual(
      getComputableSessionForBreakdown(
        { date: "2026-03-29", topic: "  Matemáticas\t\n ", minutes: 0.01 },
        today
      ),
      {
        date: "2026-03-29",
        displayName: "Matemáticas",
        key: "matematicas",
        minutes: 0.01,
      }
    );

    assert.deepEqual(
      getComputableSessionForBreakdown(
        { fecha: "2026-01-01", tema: "  Cañón\u200B  ", minutos: 45.5 },
        today
      ),
      {
        date: "2026-01-01",
        displayName: "Cañón",
        key: "cañon",
        minutes: 45.5,
      }
    );
  });

  it("excludes non-objects, arrays, invalid today, future dates, and invalid dates", () => {
    const cases = [
      [null, today],
      [undefined, today],
      ["session", today],
      [123, today],
      [[], today],
      [{ date: "2026-03-29", topic: "JS", minutes: 30 }, "invalid-today"],
      [{ date: "2026-03-30", topic: "JS", minutes: 30 }, today],
      [{ date: "2026-02-31", topic: "JS", minutes: 30 }, today],
      [{ date: "2026-3-5", topic: "JS", minutes: 30 }, today],
      [{ date: "", topic: "JS", minutes: 30 }, today],
      [{ date: 20260329, topic: "JS", minutes: 30 }, today],
    ];

    for (const [rawSession, refToday] of cases) {
      assert.equal(getComputableSessionForBreakdown(rawSession, refToday), null);
    }
  });

  it("excludes non-string, empty, whitespace-only, or invisible-only topics", () => {
    const invalidTopics = [
      undefined,
      null,
      123,
      true,
      false,
      [],
      {},
      "",
      "   ",
      "\t\n\u00A0",
      "\u200B\u200C\u200D\u2060\uFEFF",
    ];

    for (const topic of invalidTopics) {
      assert.equal(
        getComputableSessionForBreakdown(
          { date: "2026-03-20", topic, minutes: 30 },
          today
        ),
        null
      );
    }
  });

  it("excludes string numeric minutes, non-finite, zero, negative, and positive values below 0.01", () => {
    const invalidMinutes = [
      "30",
      "0.01",
      "45.5",
      "",
      null,
      undefined,
      true,
      NaN,
      Infinity,
      -Infinity,
      0,
      -1,
      -0.01,
      0.004,
      0.009,
      0.009999,
    ];

    for (const minutes of invalidMinutes) {
      assert.equal(
        getComputableSessionForBreakdown(
          { date: "2026-03-20", topic: "JS", minutes },
          today
        ),
        null,
        `Expected minutes=${String(minutes)} (${typeof minutes}) to be excluded`
      );
    }
  });

  it("does not fall back to legacy minutos when minutes is explicitly defined and invalid", () => {
    assert.equal(
      getComputableSessionForBreakdown(
        { date: "2026-03-20", topic: "JS", minutes: "30", minutos: 30 },
        today
      ),
      null
    );
    assert.equal(
      getComputableSessionForBreakdown(
        { date: "2026-03-20", topic: "JS", minutes: 0.004, minutos: 30 },
        today
      ),
      null
    );
  });
});

describe("normalizeExactMinutes", () => {
  it("returns 0 for non-finite, zero, or negative values", () => {
    for (const value of [0, -0, -1, -0.01, NaN, Infinity, -Infinity]) {
      assert.equal(normalizeExactMinutes(value), 0);
    }
  });

  it("removes binary floating-point drift without prematurely rounding hundredths", () => {
    assert.equal(normalizeExactMinutes(0.1 + 0.2), 0.3);
    assert.equal(normalizeExactMinutes(0.014 + 0.014), 0.028);
    assert.equal(normalizeExactMinutes(15.5 + 14.5), 30);
    assert.equal(normalizeExactMinutes(10.25 + 5), 15.25);
  });
});

describe("calculateTopicPercent", () => {
  it("returns zero percent state for invalid or non-positive inputs", () => {
    assert.deepEqual(calculateTopicPercent(0, 100), {
      isLessThanOne: false,
      percent: 0,
      text: "0 %",
      barPercent: 0,
    });
    assert.deepEqual(calculateTopicPercent(10, 0), {
      isLessThanOne: false,
      percent: 0,
      text: "0 %",
      barPercent: 0,
    });
    assert.deepEqual(calculateTopicPercent(NaN, 100), {
      isLessThanOne: false,
      percent: 0,
      text: "0 %",
      barPercent: 0,
    });
  });

  it("formats < 1 % for positive shares below 0.5 % while keeping barPercent > 0", () => {
    const result = calculateTopicPercent(1, 1000);
    assert.equal(result.isLessThanOne, true);
    assert.equal(result.percent, 0);
    assert.equal(result.text, "< 1 %");
    assert.equal(result.barPercent > 0, true);
    assert.equal(Math.abs(result.barPercent - 0.1) < 1e-12, true);
  });

  it("rounds exact 0.5 % half-up to 1 % without < 1 %", () => {
    const result = calculateTopicPercent(1, 200);
    assert.equal(result.isLessThanOne, false);
    assert.equal(result.percent, 1);
    assert.equal(result.text, "1 %");
    assert.equal(result.barPercent, 0.5);

    const decimalBoundary = calculateTopicPercent(0.1, 20);
    assert.equal(decimalBoundary.isLessThanOne, false);
    assert.equal(decimalBoundary.percent, 1);
    assert.equal(decimalBoundary.text, "1 %");
  });

  it("rounds independent shares (3x30/90 -> 33 %) and gives single topic 100 %", () => {
    const third = calculateTopicPercent(30, 90);
    assert.equal(third.isLessThanOne, false);
    assert.equal(third.percent, 33);
    assert.equal(third.text, "33 %");

    const single = calculateTopicPercent(45, 45);
    assert.equal(single.isLessThanOne, false);
    assert.equal(single.percent, 100);
    assert.equal(single.text, "100 %");
    assert.equal(single.barPercent, 100);
  });

  it("handles half-up rounding at .5 % boundaries without drift", () => {
    assert.equal(calculateTopicPercent(5, 200).text, "3 %");
    assert.equal(calculateTopicPercent(3, 200).text, "2 %");
    assert.equal(calculateTopicPercent(25, 200).text, "13 %");
  });
});

describe("compareTopicItems", () => {
  it("sorts by exactMinutes desc, then sessionsCount desc, then Spanish collator asc, then key asc", () => {
    const items = [
      { key: "ao", displayName: "ao", exactMinutes: 30, sessionsCount: 1 },
      { key: "año", displayName: "año", exactMinutes: 30, sessionsCount: 1 },
      { key: "ano", displayName: "ano", exactMinutes: 30, sessionsCount: 1 },
      { key: "fisica", displayName: "Física", exactMinutes: 30, sessionsCount: 2 },
      { key: "js", displayName: "JS", exactMinutes: 60, sessionsCount: 1 },
      { key: "css", displayName: "CSS", exactMinutes: 30, sessionsCount: 1 },
      { key: "css_alt", displayName: "css", exactMinutes: 30, sessionsCount: 1 },
    ];

    const sorted = items.slice().sort(compareTopicItems);
    assert.deepEqual(
      sorted.map((item) => item.key),
      ["js", "fisica", "ano", "año", "ao", "css", "css_alt"]
    );
  });

  it("orders Tema 2 vs Tema 10, emojis, numbers, and symbols deterministically", () => {
    const collatorItems = [
      { key: "tema 2", displayName: "Tema 2", exactMinutes: 10, sessionsCount: 1 },
      { key: "tema 10", displayName: "Tema 10", exactMinutes: 10, sessionsCount: 1 },
      { key: "+++", displayName: "+++", exactMinutes: 10, sessionsCount: 1 },
      { key: "2026", displayName: "2026", exactMinutes: 10, sessionsCount: 1 },
      { key: "📚", displayName: "📚", exactMinutes: 10, sessionsCount: 1 },
    ];

    const firstPass = collatorItems.slice().sort(compareTopicItems).map((i) => i.key);
    const secondPass = collatorItems.slice().reverse().sort(compareTopicItems).map((i) => i.key);
    assert.deepEqual(firstPass, secondPass);
    assert.equal(firstPass.length, 5);
    assert.equal(firstPass.indexOf("tema 10") < firstPass.indexOf("tema 2"), true);
  });
});

describe("Spanish count and summary formatters", () => {
  it("formats singular and plural session/topic counts in Spanish", () => {
    assert.equal(formatSessionCountSpanish(0), "0 sesiones");
    assert.equal(formatSessionCountSpanish(1), "1 sesión");
    assert.equal(formatSessionCountSpanish(4), "4 sesiones");

    assert.equal(formatTopicCountSpanish(0), "0 temas");
    assert.equal(formatTopicCountSpanish(1), "1 tema");
    assert.equal(formatTopicCountSpanish(5), "5 temas");
  });

  it("formats breakdown summary with Spanish comma decimals and no trailing zeros", () => {
    assert.equal(formatTopicBreakdownSummary(0, 0), "0 min · 0 sesiones");
    assert.equal(formatTopicBreakdownSummary(22.5, 1), "22,5 min · 1 sesión");
    assert.equal(formatTopicBreakdownSummary(120, 4), "120 min · 4 sesiones");
    assert.equal(formatTopicBreakdownSummary(0.1 + 0.2, 2), "0,3 min · 2 sesiones");
    assert.equal(formatTopicBreakdownSummary(0.014 + 0.014, 2), "0,03 min · 2 sesiones");
  });
});

describe("buildTopicBreakdown", () => {
  const today = "2026-04-15";

  it("returns no-sessions empty state when there are no sessions at all", () => {
    const result = buildTopicBreakdown([], "month", today);
    assert.equal(result.period, "month");
    assert.equal(result.periodLabel, "Mes actual");
    assert.deepEqual(result.range, { startDate: "2026-04-01", endDate: today });
    assert.equal(result.totalMinutes, 0);
    assert.equal(result.totalSessions, 0);
    assert.equal(result.summaryText, "0 min · 0 sesiones");
    assert.equal(result.emptyState, "no-sessions");
    assert.equal(result.emptyMessage, "Todavía no hay sesiones para desglosar.");
    assert.deepEqual(result.items, []);
  });

  it("returns no-sessions-period when sessions exist outside the selected window", () => {
    const rawSessions = [{ date: "2026-02-10", topic: "JS", minutes: 30 }];
    const result = buildTopicBreakdown(rawSessions, "month", today);
    assert.equal(result.emptyState, "no-sessions-period");
    assert.equal(result.emptyMessage, "No hay sesiones registradas en este periodo.");
    assert.equal(result.summaryText, "0 min · 0 sesiones");
    assert.deepEqual(result.items, []);
  });

  it("returns no-computable-all when period is all and only future or invalid sessions exist", () => {
    const rawSessions = [
      { date: "2026-04-16", topic: "Futuro", minutes: 30 },
      { date: "2026-02-31", topic: "Fecha mala", minutes: 30 },
      { date: "2026-04-15", topic: "   ", minutes: 30 },
      { date: "2026-04-15", topic: "Texto", minutes: "30" },
      { date: "2026-04-15", topic: "Diminuto", minutes: 0.004 },
    ];
    const result = buildTopicBreakdown(rawSessions, "all", today);
    assert.equal(result.emptyState, "no-computable-all");
    assert.equal(
      result.emptyMessage,
      "Las sesiones registradas no se pueden computar porque tienen fecha futura o datos no válidos."
    );
    assert.equal(result.summaryText, "0 min · 0 sesiones");
    assert.deepEqual(result.items, []);
  });

  it("handles exact decimal sums, grouping, ñ vs n, reserved keys, and latest display name", () => {
    const rawSessions = [
      { date: "2026-04-02", topic: "matematicas", minutes: 0.1 },
      { date: "2026-04-10", topic: "  Matemáticas\u200B ", minutes: 0.2 },
      { date: "2026-04-10", topic: "MATEMÁTICAS", minutes: 0.014 },
      { date: "2026-04-10", topic: "matema\u0301ticas", minutes: 0.014 },
      { date: "2026-04-12", topic: "Año", minutes: 10.25 },
      { date: "2026-04-12", topic: "Ano", minutes: 5 },
      { date: "2026-04-13", topic: "__proto__", minutes: 15.5 },
      { date: "2026-04-13", topic: "constructor", minutes: 14.5 },
      { date: "2026-04-13", topic: "toString", minutes: 1 },
      { date: "2026-04-13", topic: "hasOwnProperty", minutes: 1 },
      { date: "2026-04-14", topic: "__proto__", minutes: 14.5 },
      { date: "2026-04-15", topic: "constructor", minutes: 15.5 },
      { date: "2026-04-16", topic: "matematicas futuras", minutes: 999 },
    ];

    const result = buildTopicBreakdown(rawSessions, "month", today);
    assert.equal(result.emptyState, "none");
    assert.equal(result.emptyMessage, "");

    const byKey = new Map(result.items.map((item) => [item.key, item]));
    assert.equal(
      byKey.get("matematicas").displayName,
      "matema\u0301ticas"
    );
    assert.equal(byKey.get("matematicas").minutesText, "0,33 min");
    assert.equal(byKey.get("matematicas").sessionsCount, 4);
    assert.equal(byKey.has("año"), true);
    assert.equal(byKey.has("ano"), true);
    assert.equal(byKey.get("__proto__").minutesText, "30 min");
    assert.equal(byKey.get("constructor").minutesText, "30 min");
    assert.equal(byKey.get("tostring").displayName, "toString");
    assert.equal(byKey.get("hasownproperty").displayName, "hasOwnProperty");
    assert.equal(byKey.has("matematicas futuras"), false);
  });

  it("formats exact decimal totals 0.1+0.2, 0.014+0.014, 15.5+14.5, and 10.25+5 cleanly", () => {
    const r1 = buildTopicBreakdown(
      [
        { date: "2026-04-15", topic: "A", minutes: 0.1 },
        { date: "2026-04-15", topic: "A", minutes: 0.2 },
      ],
      "month",
      today
    );
    assert.equal(r1.items[0].minutesText, "0,3 min");
    assert.equal(r1.summaryText, "0,3 min · 2 sesiones");

    const r2 = buildTopicBreakdown(
      [
        { date: "2026-04-15", topic: "B", minutes: 0.014 },
        { date: "2026-04-15", topic: "B", minutes: 0.014 },
      ],
      "month",
      today
    );
    assert.equal(r2.items[0].minutesText, "0,03 min");
    assert.equal(r2.items[0].percentText, "100 %");

    const r3 = buildTopicBreakdown(
      [
        { date: "2026-04-15", topic: "C", minutes: 15.5 },
        { date: "2026-04-15", topic: "C", minutes: 14.5 },
      ],
      "month",
      today
    );
    assert.equal(r3.items[0].minutesText, "30 min");

    const r4 = buildTopicBreakdown(
      [
        { date: "2026-04-15", topic: "D", minutes: 10.25 },
        { date: "2026-04-15", topic: "D", minutes: 5 },
      ],
      "month",
      today
    );
    assert.equal(r4.items[0].minutesText, "15,25 min");
  });

  it("promotes and reverts display name when the most recent session changes date or is removed", () => {
    const base = [
      { date: "2026-04-05", topic: "matematicas", minutes: 20 },
      { date: "2026-04-12", topic: "Matemáticas", minutes: 20 },
    ];
    assert.equal(
      buildTopicBreakdown(base, "month", today).items[0].displayName,
      "Matemáticas"
    );

    const afterDelete = [base[0]];
    assert.equal(
      buildTopicBreakdown(afterDelete, "month", today).items[0].displayName,
      "matematicas"
    );

    const afterMoveOlder = [
      base[0],
      { date: "2026-04-01", topic: "Matemáticas", minutes: 20 },
    ];
    assert.equal(
      buildTopicBreakdown(afterMoveOlder, "month", today).items[0].displayName,
      "matematicas"
    );
  });

  it("keeps all 40 topics without grouping into an 'Otros' bucket", () => {
    const rawSessions = [];
    for (let i = 1; i <= 40; i += 1) {
      rawSessions.push({
        date: "2026-04-10",
        topic: `Tema ${String(i).padStart(2, "0")}`,
        minutes: i,
      });
    }

    const result = buildTopicBreakdown(rawSessions, "month", today);
    assert.equal(result.items.length, 40);
    assert.equal(
      result.items.some((item) => item.displayName === "Otros"),
      false
    );
    assert.equal(result.items[0].displayName, "Tema 40");
    assert.equal(result.items[39].displayName, "Tema 01");
  });

  it("includes sessions older than 12 weeks in 3months (when inside window) and all", () => {
    const rawSessions = [
      { date: "2026-01-01", topic: "Antiguo en 3 meses", minutes: 30 },
      { date: "2025-05-01", topic: "Muy antiguo", minutes: 45 },
    ];
    const threeMonths = buildTopicBreakdown(rawSessions, "3months", "2026-03-31");
    assert.equal(threeMonths.items.length, 1);
    assert.equal(threeMonths.items[0].displayName, "Antiguo en 3 meses");

    const all = buildTopicBreakdown(rawSessions, "all", "2026-03-31");
    assert.equal(all.items.length, 2);
  });
});

describe("filterSessionRecordsByTopic", () => {
  it("returns all records when topicKey is null and matches future/invalid sessions when filtering", () => {
    const rawSessions = [
      { date: "2026-04-10", topic: "Matemáticas", minutes: 30 },
      { date: "2026-04-20", topic: "matematicas", minutes: 15 },
      { date: "2026-02-31", topic: "MATEMÁTICAS", minutes: "20" },
      { date: "2026-04-10", topic: "Física", minutes: 40 },
    ];
    const records = buildSessionRecords(rawSessions);
    assert.equal(filterSessionRecordsByTopic(records, null).length, 4);

    const filtered = filterSessionRecordsByTopic(records, "matematicas");
    assert.equal(filtered.length, 3);
    assert.deepEqual(
      filtered.map((r) => r.rawIndex).sort(),
      [0, 1, 2]
    );
  });
});

describe("resolveFilterTopicDisplayName", () => {
  const today = "2026-04-15";

  it("prioritizes computable sessions across full history over future/invalid ones", () => {
    const rawSessions = [
      { date: "2026-04-05", topic: "matematicas", minutes: 20 },
      { date: "2026-04-12", topic: "Matemáticas", minutes: 20 },
      { date: "2026-04-25", topic: "MATEMÁTICAS FUTURA", minutes: 10 },
      { date: "2026-04-25", topic: "MATEMÁTICAS", minutes: 10 },
      { date: "2026-04-15", topic: "mAtEmÁtIcAs", minutes: 0.004 },
    ];
    assert.equal(
      resolveFilterTopicDisplayName(rawSessions, "matematicas", today, "fallback"),
      "Matemáticas"
    );
  });

  it("falls back to most recent valid-date then rawIndex non-computable match when none are computable", () => {
    const rawSessions = [
      { date: "bad-date", topic: "historia antigua", minutes: 10 },
      { date: "2026-04-20", topic: "Historia", minutes: 10 },
      { date: "2026-04-20", topic: "HISTORIA", minutes: "10" },
    ];
    assert.equal(
      resolveFilterTopicDisplayName(rawSessions, "historia", today, "fallback"),
      "HISTORIA"
    );
  });

  it("reverts on removal/date change and returns fallbackDisplayName when no match remains", () => {
    const rawSessions = [
      { date: "2026-04-05", topic: "javascript", minutes: 30 },
      { date: "2026-04-10", topic: "JavaScript", minutes: 30 },
    ];
    assert.equal(
      resolveFilterTopicDisplayName(rawSessions, "javascript", today, "fallback"),
      "JavaScript"
    );
    assert.equal(
      resolveFilterTopicDisplayName([rawSessions[0]], "javascript", today, "fallback"),
      "javascript"
    );
    assert.equal(
      resolveFilterTopicDisplayName(
        [rawSessions[0], { date: "2026-04-01", topic: "JavaScript", minutes: 30 }],
        "javascript",
        today,
        "fallback"
      ),
      "javascript"
    );
    assert.equal(
      resolveFilterTopicDisplayName([], "matematicas", today, "Matemáticas"),
      "Matemáticas"
    );
  });
});

describe("wouldSessionRemainVisibleUnderFilter", () => {
  it("evaluates visibility using the saved original topic", () => {
    const original = { date: "2026-04-10", topic: "  Matemáticas  ", minutes: 30 };
    assert.equal(wouldSessionRemainVisibleUnderFilter(original, null), true);
    assert.equal(wouldSessionRemainVisibleUnderFilter(original, "matematicas"), true);
    assert.equal(wouldSessionRemainVisibleUnderFilter(original, "fisica"), false);
    assert.equal(wouldSessionRemainVisibleUnderFilter(null, "matematicas"), false);
    assert.equal(wouldSessionRemainVisibleUnderFilter({ topic: 123 }, "123"), false);
  });
});

describe("formatPeriodChangeAnnouncement and formatFilterChangeAnnouncement", () => {
  it("formats period change announcements for empty, singular, and plural results", () => {
    assert.equal(
      formatPeriodChangeAnnouncement({
        periodLabel: "1 semana",
        totalMinutes: 0,
        totalSessions: 0,
        items: [],
      }),
      "Periodo: 1 semana. 0 min en 0 sesiones."
    );
    assert.equal(
      formatPeriodChangeAnnouncement({
        periodLabel: "Mes actual",
        totalMinutes: 22.5,
        totalSessions: 1,
        items: [{}],
      }),
      "Periodo: Mes actual. 22,5 min en 1 sesión, 1 tema."
    );
    assert.equal(
      formatPeriodChangeAnnouncement({
        periodLabel: "3 meses",
        totalMinutes: 120,
        totalSessions: 4,
        items: [{}, {}],
      }),
      "Periodo: 3 meses. 120 min en 4 sesiones, 2 temas."
    );
  });

  it("formats filter activation and clear announcements", () => {
    assert.equal(
      formatFilterChangeAnnouncement("set", "Matemáticas", 0),
      "Filtrando historial por Matemáticas. 0 sesiones."
    );
    assert.equal(
      formatFilterChangeAnnouncement("set", "Matemáticas", 1),
      "Filtrando historial por Matemáticas. 1 sesión."
    );
    assert.equal(
      formatFilterChangeAnnouncement("set", "Matemáticas", 3),
      "Filtrando historial por Matemáticas. 3 sesiones."
    );
    assert.equal(
      formatFilterChangeAnnouncement("clear", "", 0),
      "Filtro quitado. No hay sesiones registradas."
    );
    assert.equal(
      formatFilterChangeAnnouncement("clear", "", 1),
      "Filtro quitado. Mostrando todas las sesiones (1 sesión)."
    );
    assert.equal(
      formatFilterChangeAnnouncement("clear", "", 5),
      "Filtro quitado. Mostrando todas las sesiones (5 sesiones)."
    );
  });
});

describe("buildNoteKeysByRawIndex compatibility with topic filtering", () => {
  it("keeps duplicate note occurrence keys identical when computed on full rawSessions before filtering", () => {
    const rawSessions = [
      { date: "2026-04-10", topic: "JS", minutes: 30, note: "Nota larga repetida" },
      { date: "2026-04-10", topic: "Física", minutes: 20, note: "Otra nota" },
      { date: "2026-04-10", topic: "JS", minutes: 30, note: "Nota larga repetida" },
    ];
    const fullKeys = buildNoteKeysByRawIndex(rawSessions);
    const records = buildSessionRecords(rawSessions);
    const filteredRecords = filterSessionRecordsByTopic(records, "js");

    assert.equal(filteredRecords.length, 2);
    const keysViaFull = filteredRecords.map((r) => fullKeys.get(r.rawIndex));
    assert.deepEqual(keysViaFull, [
      "2026-04-10|JS|30|Nota larga repetida|2",
      "2026-04-10|JS|30|Nota larga repetida|1",
    ]);
  });
});
