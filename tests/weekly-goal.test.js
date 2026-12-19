const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  obtenerFechaLocal,
  normalizarSesion,
  parseWeeklyGoalInput,
  normalizeStoredWeeklyGoal,
  getWeekStartDate,
  toHundredths,
  calculateWeeklyMinutes,
  calcularMinutosSemana,
  formatSpanishNumber,
  formatMinutesSpanish,
  calculateWeeklyGoalProgress,
} = require("../app.js");

describe("normalizarSesion", () => {
  it("accepts numeric and numeric-string durations in current and legacy schemas", () => {
    assert.deepEqual(
      normalizarSesion({ date: "2026-12-18", topic: "  JS  ", minutes: 30 }),
      { date: "2026-12-18", topic: "JS", minutes: 30 }
    );
    assert.deepEqual(
      normalizarSesion({ fecha: "2026-12-18", tema: "CSS", minutos: "29.5" }),
      { date: "2026-12-18", topic: "CSS", minutes: 29.5 }
    );
  });

  it("rejects non-number and non-string durations that Number() would coerce (booleans, arrays, objects)", () => {
    const invalidMinutes = [true, false, [30], ["30"], { valueOf: () => 30 }, null, undefined];

    for (const badMinutes of invalidMinutes) {
      assert.equal(
        normalizarSesion({ date: "2026-12-18", topic: "Tema", minutes: badMinutes }),
        null,
        `Expected minutes=${JSON.stringify(badMinutes)} to be rejected`
      );
      assert.equal(
        normalizarSesion({ fecha: "2026-12-18", tema: "Tema", minutos: badMinutes }),
        null,
        `Expected legacy minutos=${JSON.stringify(badMinutes)} to be rejected`
      );
    }
  });
});

describe("parseWeeklyGoalInput", () => {
  it("accepts valid integer strings in [1, 10080] and normalizes spaces and leading zeros", () => {
    assert.equal(parseWeeklyGoalInput("1"), 1);
    assert.equal(parseWeeklyGoalInput("120"), 120);
    assert.equal(parseWeeklyGoalInput("10080"), 10080);
    assert.equal(parseWeeklyGoalInput(" 120 "), 120);
    assert.equal(parseWeeklyGoalInput("060"), 60);
    assert.equal(parseWeeklyGoalInput("00120"), 120);
    assert.equal(parseWeeklyGoalInput(" 00001 "), 1);
  });

  it("rejects empty, zero, signed, spaced, decimal, scientific, non-numeric, and out-of-range strings", () => {
    const invalidInputs = [
      "",
      "   ",
      "0",
      "000",
      "-30",
      "+60",
      "1 200",
      "120.0",
      "90.5",
      "90,5",
      "1e2",
      "abc",
      "120 min",
      "10081",
      "99999999999999999999",
    ];

    for (const input of invalidInputs) {
      assert.equal(
        parseWeeklyGoalInput(input),
        null,
        `Expected ${JSON.stringify(input)} to be rejected`
      );
    }
  });

  it("rejects non-string inputs", () => {
    const nonStrings = [120, 1, 0, null, undefined, true, false, [120], { goal: 120 }];

    for (const input of nonStrings) {
      assert.equal(parseWeeklyGoalInput(input), null);
    }
  });
});

describe("normalizeStoredWeeklyGoal", () => {
  it("accepts valid stored integers and normalized numeric strings in [1, 10080]", () => {
    assert.equal(normalizeStoredWeeklyGoal(1), 1);
    assert.equal(normalizeStoredWeeklyGoal(120), 120);
    assert.equal(normalizeStoredWeeklyGoal(10080), 10080);
    assert.equal(normalizeStoredWeeklyGoal("1"), 1);
    assert.equal(normalizeStoredWeeklyGoal("120"), 120);
    assert.equal(normalizeStoredWeeklyGoal("10080"), 10080);
    assert.equal(normalizeStoredWeeklyGoal(" 120 "), 120);
    assert.equal(normalizeStoredWeeklyGoal("060"), 60);
    assert.equal(normalizeStoredWeeklyGoal("00120"), 120);
  });

  it("returns null for corrupt, non-integer, out-of-range, or wrong-type stored values", () => {
    const corruptValues = [
      0,
      -0,
      -15,
      45.5,
      10081,
      20000,
      NaN,
      Infinity,
      -Infinity,
      "",
      "   ",
      "0",
      "000",
      "-30",
      "+60",
      "1 200",
      "120.0",
      "90.5",
      "90,5",
      "1e2",
      "abc",
      "10081",
      "99999999999999999999",
      true,
      false,
      [120],
      { goal: 120 },
      null,
      undefined,
    ];

    for (const value of corruptValues) {
      assert.equal(
        normalizeStoredWeeklyGoal(value),
        null,
        `Expected ${String(value)} to normalize to null`
      );
    }
  });
});

describe("getWeekStartDate", () => {
  it("returns Monday for Monday, midweek, Sunday, and 00:30 local time", () => {
    // 2026-12-14 is Monday; 2026-12-20 is Sunday
    assert.equal(getWeekStartDate("2026-12-14"), "2026-12-14");
    assert.equal(getWeekStartDate("2026-12-18"), "2026-12-14");
    assert.equal(getWeekStartDate("2026-12-20"), "2026-12-14");

    const mondayAfterMidnight = new Date(2026, 11, 14, 0, 30, 0);
    assert.equal(obtenerFechaLocal(mondayAfterMidnight), "2026-12-14");
    assert.equal(getWeekStartDate(obtenerFechaLocal(mondayAfterMidnight)), "2026-12-14");
  });

  it("handles DST transitions, leap years, and year boundaries in local time", () => {
    // DST spring: last Sunday of March 2026-03-29
    assert.equal(getWeekStartDate("2026-03-29"), "2026-03-23");
    assert.equal(getWeekStartDate("2026-03-30"), "2026-03-30");

    // DST autumn: last Sunday of October 2026-10-25
    assert.equal(getWeekStartDate("2026-10-25"), "2026-10-19");
    assert.equal(getWeekStartDate("2026-10-26"), "2026-10-26");

    // Leap year: 2024-02-29 is Thursday, week Monday is 2024-02-26
    assert.equal(getWeekStartDate("2024-02-29"), "2024-02-26");
    assert.equal(getWeekStartDate("2024-03-03"), "2024-02-26");

    // Non-leap month boundary: 2026-03-30 (Monday) .. 2026-04-05 (Sunday)
    assert.equal(getWeekStartDate("2026-03-30"), "2026-03-30");
    assert.equal(getWeekStartDate("2026-03-31"), "2026-03-30");
    assert.equal(getWeekStartDate("2026-04-01"), "2026-03-30");
    assert.equal(getWeekStartDate("2026-04-05"), "2026-03-30");

    // Year boundary: 2024-12-30 (Monday) .. 2025-01-05 (Sunday)
    assert.equal(getWeekStartDate("2024-12-30"), "2024-12-30");
    assert.equal(getWeekStartDate("2025-01-01"), "2024-12-30");
    assert.equal(getWeekStartDate("2025-01-05"), "2024-12-30");
  });
});

describe("toHundredths", () => {
  it("rounds non-negative minutes half-up to exact hundredths without binary drift", () => {
    assert.equal(toHundredths(0.1 + 0.2 + 0.7), 100);
    assert.equal(toHundredths(0.29), 29);
    assert.equal(toHundredths(119.994), 11999);
    assert.equal(toHundredths(119.995), 12000);
    assert.equal(toHundredths(119.999), 12000);
    assert.equal(toHundredths(120.004), 12000);
    assert.equal(toHundredths(120.005), 12001);
    assert.equal(toHundredths(119.001), 11900);
    assert.equal(toHundredths(119.005), 11901);
    assert.equal(toHundredths(29.999), 3000);
    assert.equal(toHundredths(29.5), 2950);
  });

  it("returns 0 for zero, negative, non-finite, or non-numeric values", () => {
    const nonPositive = [0, -0, -5, -0.01, NaN, Infinity, -Infinity, "30", null, undefined];
    for (const value of nonPositive) {
      assert.equal(toHundredths(value), 0);
    }
  });
});

describe("calculateWeeklyMinutes", () => {
  it("excludes previous Sunday on Monday and sums Monday..Sunday when today is Sunday", () => {
    const sessions = [
      { date: "2026-12-13", topic: "Domingo anterior", minutes: 60 },
      { date: "2026-12-14", topic: "Lunes", minutes: 30 },
      { date: "2026-12-14", topic: "Lunes tarde", minutes: 15 },
      { date: "2026-12-17", topic: "Jueves", minutes: 20 },
      { date: "2026-12-20", topic: "Domingo", minutes: 25 },
      { date: "2026-12-21", topic: "Lunes futuro", minutes: 90 },
    ];

    // Monday: previous Sunday excluded, future days excluded
    assert.equal(calculateWeeklyMinutes(sessions, "2026-12-14"), 45);
    assert.equal(
      calculateWeeklyMinutes([{ date: "2026-12-13", topic: "Ayer", minutes: 50 }], "2026-12-14"),
      0
    );

    // Sunday: Monday..Sunday included, previous Sunday and next Monday excluded
    assert.equal(calculateWeeklyMinutes(sessions, "2026-12-20"), 90);
  });

  it("counts sessions logged at 00:30 local time on Monday in the new week", () => {
    const mondayEarlyIso = obtenerFechaLocal(new Date(2026, 11, 14, 0, 30, 0));
    const sessions = [
      { date: "2026-12-13", topic: "Domingo noche", minutes: 50 },
      { date: mondayEarlyIso, topic: "Madrugada lunes", minutes: 35 },
    ];

    assert.equal(mondayEarlyIso, "2026-12-14");
    assert.equal(calculateWeeklyMinutes(sessions, mondayEarlyIso), 35);
  });

  it("maintains exact Monday..Sunday intervals across DST, leap year, and year boundaries", () => {
    // DST spring (2026-03-29 is Sunday; Monday is 2026-03-23)
    const dstSpringSessions = [
      { date: "2026-03-22", topic: "Semana anterior", minutes: 40 },
      { date: "2026-03-23", topic: "Lunes", minutes: 20 },
      { date: "2026-03-29", topic: "Domingo DST", minutes: 30 },
      { date: "2026-03-30", topic: "Futuro", minutes: 50 },
    ];
    assert.equal(calculateWeeklyMinutes(dstSpringSessions, "2026-03-29"), 50);

    // DST autumn (2026-10-25 is Sunday; Monday is 2026-10-19)
    const dstAutumnSessions = [
      { date: "2026-10-18", topic: "Semana anterior", minutes: 40 },
      { date: "2026-10-19", topic: "Lunes", minutes: 15 },
      { date: "2026-10-25", topic: "Domingo DST", minutes: 25 },
      { date: "2026-10-26", topic: "Futuro", minutes: 50 },
    ];
    assert.equal(calculateWeeklyMinutes(dstAutumnSessions, "2026-10-25"), 40);

    // Leap year (2024-02-29 is Thursday; Monday is 2024-02-26)
    const leapSessions = [
      { date: "2024-02-25", topic: "Domingo previo", minutes: 45 },
      { date: "2024-02-26", topic: "Lunes", minutes: 20 },
      { date: "2024-02-29", topic: "Bisiesto", minutes: 35 },
      { date: "2024-03-01", topic: "Futuro respecto al 29", minutes: 10 },
    ];
    assert.equal(calculateWeeklyMinutes(leapSessions, "2024-02-29"), 55);
    assert.equal(calculateWeeklyMinutes(leapSessions, "2024-03-03"), 65);

    // Non-leap month boundary (2026-03-30 Monday .. 2026-04-05 Sunday)
    const monthBoundarySessions = [
      { date: "2026-03-29", topic: "Domingo marzo previo", minutes: 60 },
      { date: "2026-03-30", topic: "Lunes marzo", minutes: 20 },
      { date: "2026-03-31", topic: "Fin de marzo", minutes: 15 },
      { date: "2026-04-01", topic: "Inicio abril", minutes: 25 },
      { date: "2026-04-05", topic: "Domingo abril", minutes: 30 },
      { date: "2026-04-06", topic: "Lunes siguiente", minutes: 50 },
    ];
    assert.equal(calculateWeeklyMinutes(monthBoundarySessions, "2026-04-01"), 60);
    assert.equal(calculateWeeklyMinutes(monthBoundarySessions, "2026-04-05"), 90);

    // Year boundary (2024-12-30 Monday .. 2025-01-01 Wednesday)
    const yearBoundarySessions = [
      { date: "2024-12-29", topic: "Domingo previo", minutes: 60 },
      { date: "2024-12-30", topic: "Lunes dic", minutes: 25 },
      { date: "2024-12-31", topic: "Martes dic", minutes: 30 },
      { date: "2025-01-01", topic: "Año nuevo", minutes: 45 },
      { date: "2025-01-02", topic: "Futuro", minutes: 20 },
    ];
    assert.equal(calculateWeeklyMinutes(yearBoundarySessions, "2025-01-01"), 100);
  });

  it("supports legacy Spanish schema and silently ignores invalid entries, future dates, and malformed collections", () => {
    const legacyEntry = { fecha: "2026-12-15", tema: "Legacy entero", minutos: "30" };
    const legacyDecimal = { fecha: "2026-12-16", tema: "Legacy decimal", minutos: "29.5" };
    const mixedSessions = [
      legacyEntry,
      legacyDecimal,
      { date: "2026-12-17", topic: "Actual", minutes: 10.5 },
      { date: "2026-12-18", topic: "", minutes: 40 },
      { date: "2026-12-18", topic: "   ", minutes: 40 },
      { date: "2026-12-18", minutes: 40 },
      { date: "2026-12-19", topic: "Futura", minutes: 100 },
      { date: "2026-02-31", topic: "Fecha inexistente", minutes: 50 },
      { date: "15/02/2026", topic: "Formato español", minutes: 50 },
      { date: "2026-2-5", topic: "Sin ceros", minutes: 50 },
      { date: "2026-12-18", topic: "Cero", minutes: 0 },
      { date: "2026-12-18", topic: "Negativa", minutes: -15 },
      { date: "2026-12-18", topic: "Texto", minutes: "abc" },
      { date: "2026-12-18", topic: "NaN", minutes: NaN },
      { date: "2026-12-18", topic: "Infinito", minutes: Infinity },
      { date: "2026-12-18", topic: "Menos infinito", minutes: -Infinity },
      { date: "2026-12-18", topic: "Booleano true", minutes: true },
      { date: "2026-12-18", topic: "Booleano false", minutes: false },
      { date: "2026-12-18", topic: "Array numérico", minutes: [30] },
      null,
      undefined,
      "corrupto",
      42,
      {},
    ];

    assert.equal(calculateWeeklyMinutes(mixedSessions, "2026-12-18"), 70);
    // Original legacy objects remain untouched
    assert.deepEqual(legacyEntry, { fecha: "2026-12-15", tema: "Legacy entero", minutos: "30" });
    assert.deepEqual(legacyDecimal, { fecha: "2026-12-16", tema: "Legacy decimal", minutos: "29.5" });

    // Malformed collections and invalid today
    assert.equal(calculateWeeklyMinutes(null, "2026-12-18"), 0);
    assert.equal(calculateWeeklyMinutes("texto", "2026-12-18"), 0);
    assert.equal(calculateWeeklyMinutes({}, "2026-12-18"), 0);
    assert.equal(calculateWeeklyMinutes(undefined, "2026-12-18"), 0);
    assert.equal(calculateWeeklyMinutes([legacyEntry], "2026-02-31"), 0);
    assert.equal(calculateWeeklyMinutes([legacyEntry], "15/02/2026"), 0);
    assert.equal(calculateWeeklyMinutes([legacyEntry], ""), 0);
  });

  it("includes backdated sessions from the current week and ignores those from previous weeks", () => {
    const baseSessions = [{ date: "2026-12-18", topic: "Viernes", minutes: 40 }];
    assert.equal(calculateWeeklyMinutes(baseSessions, "2026-12-18"), 40);

    const withCurrentWeekBackdated = [
      ...baseSessions,
      { date: "2026-12-15", topic: "Martes atrasado", minutes: 25 },
    ];
    assert.equal(calculateWeeklyMinutes(withCurrentWeekBackdated, "2026-12-18"), 65);

    const withPreviousWeekBackdated = [
      ...withCurrentWeekBackdated,
      { date: "2026-12-11", topic: "Viernes semana pasada", minutes: 90 },
    ];
    assert.equal(calculateWeeklyMinutes(withPreviousWeekBackdated, "2026-12-18"), 65);
  });

  it("applies half-up rounding to exact hundredths on summed session minutes", () => {
    assert.equal(
      calculateWeeklyMinutes(
        [
          { date: "2026-12-14", topic: "A", minutes: 0.1 },
          { date: "2026-12-15", topic: "B", minutes: 0.2 },
          { date: "2026-12-16", topic: "C", minutes: 0.7 },
        ],
        "2026-12-18"
      ),
      1
    );

    const boundaryCases = [
      [0.29, 0.29],
      [119.994, 119.99],
      [119.995, 120],
      [119.999, 120],
      [120.004, 120],
      [120.005, 120.01],
      [119.001, 119],
      [119.005, 119.01],
      [29.999, 30],
    ];

    for (const [minutes, expected] of boundaryCases) {
      assert.equal(
        calculateWeeklyMinutes(
          [{ date: "2026-12-18", topic: "Frontera", minutes }],
          "2026-12-18"
        ),
        expected,
        `Expected ${minutes} to round to ${expected}`
      );
    }
  });

  it("is delegated to by calcularMinutosSemana for full consistency", () => {
    const sessions = [
      { fecha: "2026-12-15", tema: "Legacy", minutos: "29.999" },
      { date: "2026-12-19", topic: "Futuro", minutes: 50 },
      null,
    ];
    assert.equal(calcularMinutosSemana(sessions, "2026-12-18"), 30);
    assert.equal(calcularMinutosSemana(null, "2026-12-18"), 0);
  });
});

describe("formatSpanishNumber and formatMinutesSpanish", () => {
  it("formats integers without thousands separators and decimals with Spanish comma without trailing zeros", () => {
    assert.equal(formatSpanishNumber(0), "0");
    assert.equal(formatSpanishNumber(45), "45");
    assert.equal(formatSpanishNumber(10080), "10080");
    assert.equal(formatSpanishNumber(9999), "9999");
    assert.equal(formatSpanishNumber(29.5), "29,5");
    assert.equal(formatSpanishNumber(0.5), "0,5");
    assert.equal(formatSpanishNumber(0.1), "0,1");
    assert.equal(formatSpanishNumber(0.29), "0,29");
    assert.equal(formatSpanishNumber(0.01), "0,01");
    assert.equal(formatSpanishNumber(0.99), "0,99");

    // Half-up rounding boundaries
    assert.equal(formatSpanishNumber(0.1 + 0.2 + 0.7), "1");
    assert.equal(formatSpanishNumber(119.994), "119,99");
    assert.equal(formatSpanishNumber(119.995), "120");
    assert.equal(formatSpanishNumber(119.999), "120");
    assert.equal(formatSpanishNumber(120.004), "120");
    assert.equal(formatSpanishNumber(120.005), "120,01");
    assert.equal(formatSpanishNumber(119.001), "119");
    assert.equal(formatSpanishNumber(119.005), "119,01");
    assert.equal(formatSpanishNumber(29.999), "30");

    // Invalid or non-positive values normalize to "0"
    assert.equal(formatSpanishNumber(-5), "0");
    assert.equal(formatSpanishNumber(NaN), "0");
    assert.equal(formatSpanishNumber(Infinity), "0");
  });

  it("appends ' min' using Spanish decimal formatting", () => {
    assert.equal(formatMinutesSpanish(0), "0 min");
    assert.equal(formatMinutesSpanish(45), "45 min");
    assert.equal(formatMinutesSpanish(10080), "10080 min");
    assert.equal(formatMinutesSpanish(29.5), "29,5 min");
    assert.equal(formatMinutesSpanish(29.999), "30 min");
    assert.equal(formatMinutesSpanish(119.994), "119,99 min");
    assert.equal(formatMinutesSpanish(120.005), "120,01 min");
    assert.equal(formatMinutesSpanish(0.5), "0,5 min");
  });
});

describe("calculateWeeklyGoalProgress", () => {
  const TODAY = "2026-12-18"; // Friday of week 2026-12-14..2026-12-20
  const sessionWith = (minutes, date = TODAY) => [{ date, topic: "Estudio", minutes }];

  it("returns status 'none' with Spanish formatted summary when there is no goal or goal is corrupt", () => {
    assert.deepEqual(calculateWeeklyGoalProgress([], null, TODAY), {
      hasGoal: false,
      goalMinutes: null,
      studiedMinutes: 0,
      status: "none",
      percent: null,
      barFillPercent: 0,
      remainingMinutes: null,
      extraMinutes: null,
      summaryText: "0 min",
      percentText: "",
      statusText: "",
      ariaValueNow: 0,
      ariaValueText: "",
    });

    assert.equal(calculateWeeklyGoalProgress(sessionWith(45), null, TODAY).summaryText, "45 min");
    assert.equal(calculateWeeklyGoalProgress(sessionWith(29.5), null, TODAY).summaryText, "29,5 min");

    const roundedNoGoal = calculateWeeklyGoalProgress(sessionWith(29.999), null, TODAY);
    assert.equal(roundedNoGoal.hasGoal, false);
    assert.equal(roundedNoGoal.studiedMinutes, 30);
    assert.equal(roundedNoGoal.summaryText, "30 min");

    const corruptGoals = [
      "abc",
      0,
      10081,
      true,
      false,
      45.5,
      -15,
      "120.0",
      [120],
      { goal: 120 },
      undefined,
    ];
    for (const corruptGoal of corruptGoals) {
      const progress = calculateWeeklyGoalProgress(sessionWith(29.5), corruptGoal, TODAY);
      assert.deepEqual(
        progress,
        {
          hasGoal: false,
          goalMinutes: null,
          studiedMinutes: 29.5,
          status: "none",
          percent: null,
          barFillPercent: 0,
          remainingMinutes: null,
          extraMinutes: null,
          summaryText: "29,5 min",
          percentText: "",
          statusText: "",
          ariaValueNow: 0,
          ariaValueText: "",
        },
        `Expected corrupt goal ${String(corruptGoal)} to produce status 'none'`
      );
    }
  });

  it("handles valid goals with 0 studied minutes, empty/malformed sessions, and normalized stored string goals", () => {
    const emptyProgress = calculateWeeklyGoalProgress([], 120, TODAY);
    assert.deepEqual(emptyProgress, {
      hasGoal: true,
      goalMinutes: 120,
      studiedMinutes: 0,
      status: "pending",
      percent: 0,
      barFillPercent: 0,
      remainingMinutes: 120,
      extraMinutes: 0,
      summaryText: "0 / 120 min",
      percentText: "0 %",
      statusText: "Faltan 120 min",
      ariaValueNow: 0,
      ariaValueText: "0 de 120 min, 0 %, Faltan 120 min",
    });

    const malformedProgress = calculateWeeklyGoalProgress(null, " 0120 ", TODAY);
    assert.deepEqual(malformedProgress, emptyProgress);
  });

  it("handles minimum goal (1 min) across pending, achieved, and exceeded states", () => {
    assert.deepEqual(calculateWeeklyGoalProgress([], 1, TODAY), {
      hasGoal: true,
      goalMinutes: 1,
      studiedMinutes: 0,
      status: "pending",
      percent: 0,
      barFillPercent: 0,
      remainingMinutes: 1,
      extraMinutes: 0,
      summaryText: "0 / 1 min",
      percentText: "0 %",
      statusText: "Falta 1 min",
      ariaValueNow: 0,
      ariaValueText: "0 de 1 min, 0 %, Falta 1 min",
    });

    assert.deepEqual(calculateWeeklyGoalProgress(sessionWith(1), 1, TODAY), {
      hasGoal: true,
      goalMinutes: 1,
      studiedMinutes: 1,
      status: "achieved",
      percent: 100,
      barFillPercent: 100,
      remainingMinutes: 0,
      extraMinutes: 0,
      summaryText: "1 / 1 min",
      percentText: "100 %",
      statusText: "¡Objetivo cumplido!",
      ariaValueNow: 100,
      ariaValueText: "1 de 1 min, 100 %, ¡Objetivo cumplido!",
    });

    assert.deepEqual(calculateWeeklyGoalProgress(sessionWith(2), 1, TODAY), {
      hasGoal: true,
      goalMinutes: 1,
      studiedMinutes: 2,
      status: "exceeded",
      percent: 200,
      barFillPercent: 100,
      remainingMinutes: 0,
      extraMinutes: 1,
      summaryText: "2 / 1 min",
      percentText: "200 %",
      statusText: "¡Objetivo cumplido! (+1 min)",
      ariaValueNow: 100,
      ariaValueText: "2 de 1 min, 200 %, ¡Objetivo cumplido! (+1 min)",
    });
  });

  it("handles maximum goal (1 / 10080 min) and extreme overflow (10000 / 1 min)", () => {
    const maxGoal = calculateWeeklyGoalProgress(sessionWith(1), 10080, TODAY);
    assert.equal(maxGoal.hasGoal, true);
    assert.equal(maxGoal.goalMinutes, 10080);
    assert.equal(maxGoal.studiedMinutes, 1);
    assert.equal(maxGoal.status, "pending");
    assert.equal(maxGoal.percent, 0);
    assert.equal(maxGoal.barFillPercent, 100 / 10080);
    assert.equal(maxGoal.remainingMinutes, 10079);
    assert.equal(maxGoal.extraMinutes, 0);
    assert.equal(maxGoal.summaryText, "1 / 10080 min");
    assert.equal(maxGoal.percentText, "0 %");
    assert.equal(maxGoal.statusText, "Faltan 10079 min");
    assert.equal(maxGoal.ariaValueNow, 0);
    assert.equal(maxGoal.ariaValueText, "1 de 10080 min, 0 %, Faltan 10079 min");

    const extremeExceeded = calculateWeeklyGoalProgress(sessionWith(10000), 1, TODAY);
    assert.deepEqual(extremeExceeded, {
      hasGoal: true,
      goalMinutes: 1,
      studiedMinutes: 10000,
      status: "exceeded",
      percent: 1000000,
      barFillPercent: 100,
      remainingMinutes: 0,
      extraMinutes: 9999,
      summaryText: "10000 / 1 min",
      percentText: "1000000 %",
      statusText: "¡Objetivo cumplido! (+9999 min)",
      ariaValueNow: 100,
      ariaValueText: "10000 de 1 min, 1000000 %, ¡Objetivo cumplido! (+9999 min)",
    });
  });

  it("truncates pending ariaValueNow to 2 decimals so 10079,99 / 10080 stays 99.99 and 0,29 / 100 stays 0.29", () => {
    const nearMaxGoal = calculateWeeklyGoalProgress(sessionWith(10079.99), 10080, TODAY);
    assert.equal(nearMaxGoal.hasGoal, true);
    assert.equal(nearMaxGoal.goalMinutes, 10080);
    assert.equal(nearMaxGoal.studiedMinutes, 10079.99);
    assert.equal(nearMaxGoal.status, "pending");
    assert.equal(nearMaxGoal.percent, 99);
    assert.equal(nearMaxGoal.barFillPercent, 1007999 / 10080);
    assert.equal(nearMaxGoal.remainingMinutes, 0.01);
    assert.equal(nearMaxGoal.extraMinutes, 0);
    assert.equal(nearMaxGoal.summaryText, "10079,99 / 10080 min");
    assert.equal(nearMaxGoal.percentText, "99 %");
    assert.equal(nearMaxGoal.statusText, "Faltan 0,01 min");
    assert.equal(nearMaxGoal.ariaValueNow, 99.99);
    assert.equal(nearMaxGoal.ariaValueText, "10079,99 de 10080 min, 99 %, Faltan 0,01 min");

    const exactSmallFraction = calculateWeeklyGoalProgress(sessionWith(0.29), 100, TODAY);
    assert.equal(exactSmallFraction.status, "pending");
    assert.equal(exactSmallFraction.percent, 0);
    assert.equal(exactSmallFraction.ariaValueNow, 0.29);
  });

  it("evaluates all decimal precision and rounding boundaries from spec.md consistently", () => {
    // 0.1 + 0.2 + 0.7 with goal 1 -> 1 / 1 min, 100 %, achieved
    const floatSum = calculateWeeklyGoalProgress(
      [
        { date: "2026-12-14", topic: "A", minutes: 0.1 },
        { date: "2026-12-15", topic: "B", minutes: 0.2 },
        { date: "2026-12-16", topic: "C", minutes: 0.7 },
      ],
      1,
      TODAY
    );
    assert.deepEqual(floatSum, {
      hasGoal: true,
      goalMinutes: 1,
      studiedMinutes: 1,
      status: "achieved",
      percent: 100,
      barFillPercent: 100,
      remainingMinutes: 0,
      extraMinutes: 0,
      summaryText: "1 / 1 min",
      percentText: "100 %",
      statusText: "¡Objetivo cumplido!",
      ariaValueNow: 100,
      ariaValueText: "1 de 1 min, 100 %, ¡Objetivo cumplido!",
    });

    const cases = [
      {
        label: "0.29 / 1",
        minutes: 0.29,
        goal: 1,
        studied: 0.29,
        status: "pending",
        percent: 29,
        barFillPercent: 29,
        remaining: 0.71,
        extra: 0,
        summaryText: "0,29 / 1 min",
        percentText: "29 %",
        statusText: "Faltan 0,71 min",
        ariaValueNow: 29,
        ariaValueText: "0,29 de 1 min, 29 %, Faltan 0,71 min",
      },
      {
        label: "29 / 100",
        minutes: 29,
        goal: 100,
        studied: 29,
        status: "pending",
        percent: 29,
        barFillPercent: 29,
        remaining: 71,
        extra: 0,
        summaryText: "29 / 100 min",
        percentText: "29 %",
        statusText: "Faltan 71 min",
        ariaValueNow: 29,
        ariaValueText: "29 de 100 min, 29 %, Faltan 71 min",
      },
      {
        label: "57 / 100",
        minutes: 57,
        goal: 100,
        studied: 57,
        status: "pending",
        percent: 57,
        barFillPercent: 57,
        remaining: 43,
        extra: 0,
        summaryText: "57 / 100 min",
        percentText: "57 %",
        statusText: "Faltan 43 min",
        ariaValueNow: 57,
        ariaValueText: "57 de 100 min, 57 %, Faltan 43 min",
      },
      {
        label: "599 / 600",
        minutes: 599,
        goal: 600,
        studied: 599,
        status: "pending",
        percent: 99,
        barFillPercent: 59900 / 600,
        remaining: 1,
        extra: 0,
        summaryText: "599 / 600 min",
        percentText: "99 %",
        statusText: "Falta 1 min",
        ariaValueNow: 99.83,
        ariaValueText: "599 de 600 min, 99 %, Falta 1 min",
      },
      {
        label: "119.994 / 120",
        minutes: 119.994,
        goal: 120,
        studied: 119.99,
        status: "pending",
        percent: 99,
        barFillPercent: 11999 / 120,
        remaining: 0.01,
        extra: 0,
        summaryText: "119,99 / 120 min",
        percentText: "99 %",
        statusText: "Faltan 0,01 min",
        ariaValueNow: 99.99,
        ariaValueText: "119,99 de 120 min, 99 %, Faltan 0,01 min",
      },
      {
        label: "119.995 / 120",
        minutes: 119.995,
        goal: 120,
        studied: 120,
        status: "achieved",
        percent: 100,
        barFillPercent: 100,
        remaining: 0,
        extra: 0,
        summaryText: "120 / 120 min",
        percentText: "100 %",
        statusText: "¡Objetivo cumplido!",
        ariaValueNow: 100,
        ariaValueText: "120 de 120 min, 100 %, ¡Objetivo cumplido!",
      },
      {
        label: "119.999 / 120",
        minutes: 119.999,
        goal: 120,
        studied: 120,
        status: "achieved",
        percent: 100,
        barFillPercent: 100,
        remaining: 0,
        extra: 0,
        summaryText: "120 / 120 min",
        percentText: "100 %",
        statusText: "¡Objetivo cumplido!",
        ariaValueNow: 100,
        ariaValueText: "120 de 120 min, 100 %, ¡Objetivo cumplido!",
      },
      {
        label: "120.004 / 120",
        minutes: 120.004,
        goal: 120,
        studied: 120,
        status: "achieved",
        percent: 100,
        barFillPercent: 100,
        remaining: 0,
        extra: 0,
        summaryText: "120 / 120 min",
        percentText: "100 %",
        statusText: "¡Objetivo cumplido!",
        ariaValueNow: 100,
        ariaValueText: "120 de 120 min, 100 %, ¡Objetivo cumplido!",
      },
      {
        label: "120.005 / 120",
        minutes: 120.005,
        goal: 120,
        studied: 120.01,
        status: "exceeded",
        percent: 100,
        barFillPercent: 100,
        remaining: 0,
        extra: 0.01,
        summaryText: "120,01 / 120 min",
        percentText: "100 %",
        statusText: "¡Objetivo cumplido! (+0,01 min)",
        ariaValueNow: 100,
        ariaValueText: "120,01 de 120 min, 100 %, ¡Objetivo cumplido! (+0,01 min)",
      },
      {
        label: "119.001 / 120",
        minutes: 119.001,
        goal: 120,
        studied: 119,
        status: "pending",
        percent: 99,
        barFillPercent: 11900 / 120,
        remaining: 1,
        extra: 0,
        summaryText: "119 / 120 min",
        percentText: "99 %",
        statusText: "Falta 1 min",
        ariaValueNow: 99.16,
        ariaValueText: "119 de 120 min, 99 %, Falta 1 min",
      },
      {
        label: "119.005 / 120",
        minutes: 119.005,
        goal: 120,
        studied: 119.01,
        status: "pending",
        percent: 99,
        barFillPercent: 11901 / 120,
        remaining: 0.99,
        extra: 0,
        summaryText: "119,01 / 120 min",
        percentText: "99 %",
        statusText: "Faltan 0,99 min",
        ariaValueNow: 99.17,
        ariaValueText: "119,01 de 120 min, 99 %, Faltan 0,99 min",
      },
      {
        label: "29.5 / 120",
        minutes: 29.5,
        goal: 120,
        studied: 29.5,
        status: "pending",
        percent: 24,
        barFillPercent: 2950 / 120,
        remaining: 90.5,
        extra: 0,
        summaryText: "29,5 / 120 min",
        percentText: "24 %",
        statusText: "Faltan 90,5 min",
        ariaValueNow: 24.58,
        ariaValueText: "29,5 de 120 min, 24 %, Faltan 90,5 min",
      },
      {
        label: "120.5 / 120",
        minutes: 120.5,
        goal: 120,
        studied: 120.5,
        status: "exceeded",
        percent: 100,
        barFillPercent: 100,
        remaining: 0,
        extra: 0.5,
        summaryText: "120,5 / 120 min",
        percentText: "100 %",
        statusText: "¡Objetivo cumplido! (+0,5 min)",
        ariaValueNow: 100,
        ariaValueText: "120,5 de 120 min, 100 %, ¡Objetivo cumplido! (+0,5 min)",
      },
      {
        label: "120 / 120",
        minutes: 120,
        goal: 120,
        studied: 120,
        status: "achieved",
        percent: 100,
        barFillPercent: 100,
        remaining: 0,
        extra: 0,
        summaryText: "120 / 120 min",
        percentText: "100 %",
        statusText: "¡Objetivo cumplido!",
        ariaValueNow: 100,
        ariaValueText: "120 de 120 min, 100 %, ¡Objetivo cumplido!",
      },
      {
        label: "121 / 120",
        minutes: 121,
        goal: 120,
        studied: 121,
        status: "exceeded",
        percent: 100,
        barFillPercent: 100,
        remaining: 0,
        extra: 1,
        summaryText: "121 / 120 min",
        percentText: "100 %",
        statusText: "¡Objetivo cumplido! (+1 min)",
        ariaValueNow: 100,
        ariaValueText: "121 de 120 min, 100 %, ¡Objetivo cumplido! (+1 min)",
      },
      {
        label: "150 / 120",
        minutes: 150,
        goal: 120,
        studied: 150,
        status: "exceeded",
        percent: 125,
        barFillPercent: 100,
        remaining: 0,
        extra: 30,
        summaryText: "150 / 120 min",
        percentText: "125 %",
        statusText: "¡Objetivo cumplido! (+30 min)",
        ariaValueNow: 100,
        ariaValueText: "150 de 120 min, 125 %, ¡Objetivo cumplido! (+30 min)",
      },
    ];

    for (const c of cases) {
      const actual = calculateWeeklyGoalProgress(sessionWith(c.minutes), c.goal, TODAY);
      assert.deepEqual(
        actual,
        {
          hasGoal: true,
          goalMinutes: c.goal,
          studiedMinutes: c.studied,
          status: c.status,
          percent: c.percent,
          barFillPercent: c.barFillPercent,
          remainingMinutes: c.remaining,
          extraMinutes: c.extra,
          summaryText: c.summaryText,
          percentText: c.percentText,
          statusText: c.statusText,
          ariaValueNow: c.ariaValueNow,
          ariaValueText: c.ariaValueText,
        },
        `Boundary mismatch for ${c.label}`
      );
    }
  });

  it("handles setting a first goal already achieved/exceeded and raising or lowering an active goal", () => {
    const existing120 = [
      { date: "2026-12-14", topic: "Lunes", minutes: 60 },
      { date: "2026-12-16", topic: "Miércoles", minutes: 60 },
    ];

    const firstGoalAchieved = calculateWeeklyGoalProgress(existing120, 120, TODAY);
    assert.equal(firstGoalAchieved.status, "achieved");
    assert.equal(firstGoalAchieved.summaryText, "120 / 120 min");
    assert.equal(firstGoalAchieved.percentText, "100 %");
    assert.equal(firstGoalAchieved.statusText, "¡Objetivo cumplido!");

    const firstGoalExceeded = calculateWeeklyGoalProgress(existing120, 90, TODAY);
    assert.equal(firstGoalExceeded.status, "exceeded");
    assert.equal(firstGoalExceeded.summaryText, "120 / 90 min");
    assert.equal(firstGoalExceeded.percent, 133);
    assert.equal(firstGoalExceeded.percentText, "133 %");
    assert.equal(firstGoalExceeded.barFillPercent, 100);
    assert.equal(firstGoalExceeded.statusText, "¡Objetivo cumplido! (+30 min)");
    assert.equal(firstGoalExceeded.ariaValueNow, 100);
    assert.equal(
      firstGoalExceeded.ariaValueText,
      "120 de 90 min, 133 %, ¡Objetivo cumplido! (+30 min)"
    );

    // Lowering goal 150 -> 90 and raising 90 -> 180 with 100 min studied
    const existing100 = sessionWith(100);
    const goal150 = calculateWeeklyGoalProgress(existing100, 150, TODAY);
    assert.equal(goal150.status, "pending");
    assert.equal(goal150.summaryText, "100 / 150 min");
    assert.equal(goal150.percent, 66);
    assert.equal(goal150.statusText, "Faltan 50 min");

    const loweredTo90 = calculateWeeklyGoalProgress(existing100, 90, TODAY);
    assert.equal(loweredTo90.status, "exceeded");
    assert.equal(loweredTo90.summaryText, "100 / 90 min");
    assert.equal(loweredTo90.percent, 111);
    assert.equal(loweredTo90.barFillPercent, 100);
    assert.equal(loweredTo90.statusText, "¡Objetivo cumplido! (+10 min)");
    assert.equal(loweredTo90.ariaValueNow, 100);
    assert.equal(
      loweredTo90.ariaValueText,
      "100 de 90 min, 111 %, ¡Objetivo cumplido! (+10 min)"
    );

    const raisedTo180 = calculateWeeklyGoalProgress(existing100, 180, TODAY);
    assert.equal(raisedTo180.status, "pending");
    assert.equal(raisedTo180.summaryText, "100 / 180 min");
    assert.equal(raisedTo180.percent, 55);
    assert.equal(raisedTo180.statusText, "Faltan 80 min");
    assert.equal(raisedTo180.ariaValueNow, 55.55);
    assert.equal(raisedTo180.ariaValueText, "100 de 180 min, 55 %, Faltan 80 min");
  });

  it("ignores backdated sessions from previous weeks and keeps sessions array immutable across goal -> null -> new goal", () => {
    const baseSessions = [
      { date: "2026-12-15", topic: "Martes actual", minutes: 40 },
      { fecha: "2026-12-17", tema: "Jueves legacy", minutos: "20" },
    ];
    const withPreviousWeekBackdated = [
      ...baseSessions,
      { date: "2026-12-11", topic: "Viernes semana pasada", minutes: 90 },
    ];

    const withoutOld = calculateWeeklyGoalProgress(baseSessions, 120, TODAY);
    const withOld = calculateWeeklyGoalProgress(withPreviousWeekBackdated, 120, TODAY);
    assert.deepEqual(withOld, withoutOld);
    assert.equal(withOld.studiedMinutes, 60);
    assert.equal(withOld.summaryText, "60 / 120 min");
    assert.equal(withOld.percentText, "50 %");
    assert.equal(withOld.statusText, "Faltan 60 min");

    // Immutability across full cycle: active goal -> removed (null) -> new goal
    const snapshot = withPreviousWeekBackdated.map((entry) => ({ ...entry }));

    const stepWithGoal = calculateWeeklyGoalProgress(withPreviousWeekBackdated, 120, TODAY);
    assert.equal(stepWithGoal.hasGoal, true);
    assert.equal(stepWithGoal.status, "pending");

    const stepRemovedGoal = calculateWeeklyGoalProgress(withPreviousWeekBackdated, null, TODAY);
    assert.equal(stepRemovedGoal.hasGoal, false);
    assert.equal(stepRemovedGoal.status, "none");
    assert.equal(stepRemovedGoal.summaryText, "60 min");

    const stepNewGoal = calculateWeeklyGoalProgress(withPreviousWeekBackdated, 50, TODAY);
    assert.equal(stepNewGoal.hasGoal, true);
    assert.equal(stepNewGoal.status, "exceeded");
    assert.equal(stepNewGoal.summaryText, "60 / 50 min");
    assert.equal(stepNewGoal.percentText, "120 %");
    assert.equal(stepNewGoal.statusText, "¡Objetivo cumplido! (+10 min)");

    assert.deepEqual(withPreviousWeekBackdated, snapshot);
  });

  it("resets weekly progress every local Monday while keeping the same goal active", () => {
    const sessions = [
      { date: "2026-12-18", topic: "Viernes", minutes: 70 },
      { date: "2026-12-20", topic: "Domingo", minutes: 50 },
    ];

    // Sunday 2026-12-20: goal achieved
    const sundayProgress = calculateWeeklyGoalProgress(sessions, 120, "2026-12-20");
    assert.equal(sundayProgress.status, "achieved");
    assert.equal(sundayProgress.summaryText, "120 / 120 min");
    assert.equal(sundayProgress.percentText, "100 %");
    assert.equal(sundayProgress.statusText, "¡Objetivo cumplido!");

    // Monday 2026-12-21: same goal kept, progress resets to 0
    const mondayReset = calculateWeeklyGoalProgress(sessions, 120, "2026-12-21");
    assert.deepEqual(mondayReset, {
      hasGoal: true,
      goalMinutes: 120,
      studiedMinutes: 0,
      status: "pending",
      percent: 0,
      barFillPercent: 0,
      remainingMinutes: 120,
      extraMinutes: 0,
      summaryText: "0 / 120 min",
      percentText: "0 %",
      statusText: "Faltan 120 min",
      ariaValueNow: 0,
      ariaValueText: "0 de 120 min, 0 %, Faltan 120 min",
    });

    // Adding a session on Monday advances the new week
    const mondayAfterSession = calculateWeeklyGoalProgress(
      [...sessions, { date: "2026-12-21", topic: "Lunes nuevo", minutes: 30 }],
      120,
      "2026-12-21"
    );
    assert.equal(mondayAfterSession.studiedMinutes, 30);
    assert.equal(mondayAfterSession.summaryText, "30 / 120 min");
    assert.equal(mondayAfterSession.percent, 25);
    assert.equal(mondayAfterSession.status, "pending");
    assert.equal(mondayAfterSession.statusText, "Faltan 90 min");
    assert.equal(mondayAfterSession.ariaValueNow, 25);
    assert.equal(
      mondayAfterSession.ariaValueText,
      "30 de 120 min, 25 %, Faltan 90 min"
    );
  });
});
