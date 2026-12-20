const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  obtenerFechaLocal,
  buildSessionRecords,
  getComputableSessionForBreakdown,
  TOPIC_FILTER_SHOW_ALL_LABEL,
  formatFilterChangeAnnouncement,
  HISTORY_RANGE_TODAY,
  HISTORY_RANGE_30_DAYS,
  HISTORY_RANGE_6_MONTHS,
  HISTORY_RANGE_REVIEW,
  HISTORY_RANGE_YEAR_PREFIX,
  HISTORY_RANGE_LABELS,
  HISTORY_EMPTY_TODAY_TEXT,
  HISTORY_RANGE_PAUSED_TEXT,
  HISTORY_SESSION_SAVED_TEXT,
  HISTORY_SESSION_SAVED_OUTSIDE_ANNOUNCEMENT,
  TOPIC_FILTER_CLEAR_EMPTY_LABEL,
  TIMER_BREAK_READY_LABEL,
  REGISTER_BUTTON_LABELS,
  getHistoryRangeBounds,
  isComputableSessionForHistory,
  getHistoryRangeLabel,
  getHistoryQuickActionLabel,
  getHistoryRangeOptions,
  isHistoryRangeValid,
  isRecordInHistoryRange,
  filterSessionRecordsByRange,
  getNextAvailableHistoryRange,
  getShortestRangeContainingDate,
  formatHistoryRangeChangeAnnouncement,
  formatHistoryRangeLostNotice,
  formatFilterClearedForRangeAnnouncement,
  createDefaultTimerState,
  getTimerCollapsedLabel,
  hasUnsavedRegisterDraft,
  shouldAutoOpenRegisterForTimer,
  getRegisterButtonState,
} = require("../app.js");

describe("008 main screen layout constants", () => {
  it("exports exact range keys, Spanish UI labels, and register button combinations", () => {
    assert.equal(HISTORY_RANGE_TODAY, "today");
    assert.equal(HISTORY_RANGE_30_DAYS, "30days");
    assert.equal(HISTORY_RANGE_6_MONTHS, "6months");
    assert.equal(HISTORY_RANGE_REVIEW, "review");
    assert.equal(HISTORY_RANGE_YEAR_PREFIX, "year:");

    assert.deepEqual(HISTORY_RANGE_LABELS, {
      today: "Hoy",
      "30days": "Últimos 30 días",
      "6months": "Últimos 6 meses",
      review: "Por revisar (futuras o inválidas)",
    });

    assert.equal(HISTORY_EMPTY_TODAY_TEXT, "No hay sesiones registradas hoy.");
    assert.equal(HISTORY_RANGE_PAUSED_TEXT, "En pausa mientras filtras por tema.");
    assert.equal(HISTORY_SESSION_SAVED_TEXT, "Sesión guardada.");
    assert.equal(
      HISTORY_SESSION_SAVED_OUTSIDE_ANNOUNCEMENT,
      "Sesión guardada. Queda fuera del periodo actual."
    );
    assert.equal(TOPIC_FILTER_CLEAR_EMPTY_LABEL, "Quitar filtro");
    assert.equal(TIMER_BREAK_READY_LABEL, "Temporizador · Descanso listo");

    assert.deepEqual(REGISTER_BUTTON_LABELS, {
      closedIdle: {
        label: "Registrar sesión",
        ariaLabel: "Registrar sesión",
      },
      closedDraft: {
        label: "Registrar sesión · Borrador",
        ariaLabel: "Registrar sesión (borrador sin guardar)",
      },
      closedTimer: {
        label: "Registrar sesión · Temporizador",
        ariaLabel: "Registrar sesión (temporizador activo o pendiente)",
      },
      closedDraftAndTimer: {
        label: "Registrar sesión · Temporizador",
        ariaLabel:
          "Registrar sesión (borrador sin guardar y temporizador activo o pendiente)",
      },
      open: {
        label: "Ocultar registro",
        ariaLabel: "Ocultar formulario de registro de sesión",
      },
    });
  });
});

describe("getHistoryRangeBounds", () => {
  it("returns null for invalid today values or unknown range keys", () => {
    for (const badToday of [null, undefined, "", "2026-02-29", "2026-3-5", "05/03/2026", 123]) {
      assert.equal(getHistoryRangeBounds(HISTORY_RANGE_TODAY, badToday), null);
    }

    for (const badRange of [
      null,
      undefined,
      "",
      "all",
      "Todo",
      "year:",
      "year:1899",
      "year:26",
      "year:abcd",
      "year:2026x",
      "unknown",
    ]) {
      assert.equal(getHistoryRangeBounds(badRange, "2026-03-31"), null);
    }
  });

  it("resolves today, review, and concrete year bounds (current year capped at today)", () => {
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_TODAY, "2026-03-31"), {
      startDate: "2026-03-31",
      endDate: "2026-03-31",
    });

    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_REVIEW, "2026-03-31"), {
      startDate: null,
      endDate: null,
      isReview: true,
    });

    assert.deepEqual(getHistoryRangeBounds("year:2026", "2026-03-31"), {
      startDate: "2026-01-01",
      endDate: "2026-03-31",
    });

    assert.deepEqual(getHistoryRangeBounds("year:2025", "2026-03-31"), {
      startDate: "2025-01-01",
      endDate: "2025-12-31",
    });

    assert.deepEqual(getHistoryRangeBounds("year:1900", "2026-03-31"), {
      startDate: "1900-01-01",
      endDate: "1900-12-31",
    });
  });

  it("computes 30days (today - 29 .. today) across month ends, leap years, and New Year", () => {
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, "2026-01-01"), {
      startDate: "2025-12-03",
      endDate: "2026-01-01",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, "2024-02-29"), {
      startDate: "2024-01-31",
      endDate: "2024-02-29",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, "2024-03-01"), {
      startDate: "2024-02-01",
      endDate: "2024-03-01",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, "2026-03-01"), {
      startDate: "2026-01-31",
      endDate: "2026-03-01",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, "2026-03-31"), {
      startDate: "2026-03-02",
      endDate: "2026-03-31",
    });
  });

  it("computes 6months (current month + 5 full previous calendar months from day 1)", () => {
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_6_MONTHS, "2026-01-01"), {
      startDate: "2025-08-01",
      endDate: "2026-01-01",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_6_MONTHS, "2026-03-31"), {
      startDate: "2025-10-01",
      endDate: "2026-03-31",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_6_MONTHS, "2026-05-31"), {
      startDate: "2025-12-01",
      endDate: "2026-05-31",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_6_MONTHS, "2026-08-31"), {
      startDate: "2026-03-01",
      endDate: "2026-08-31",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_6_MONTHS, "2024-02-29"), {
      startDate: "2023-09-01",
      endDate: "2024-02-29",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_6_MONTHS, "2024-03-01"), {
      startDate: "2023-10-01",
      endDate: "2024-03-01",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_6_MONTHS, "2026-03-01"), {
      startDate: "2025-10-01",
      endDate: "2026-03-01",
    });
  });

  it("handles local 00:30 timestamps (including Jan 1) and DST transitions in March and October", () => {
    const newYearEarly = obtenerFechaLocal(new Date(2026, 0, 1, 0, 30, 0));
    assert.equal(newYearEarly, "2026-01-01");
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_TODAY, newYearEarly), {
      startDate: "2026-01-01",
      endDate: "2026-01-01",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, newYearEarly), {
      startDate: "2025-12-03",
      endDate: "2026-01-01",
    });

    const regularEarly = obtenerFechaLocal(new Date(2026, 6, 15, 0, 30, 0));
    assert.equal(regularEarly, "2026-07-15");
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, regularEarly), {
      startDate: "2026-06-16",
      endDate: "2026-07-15",
    });

    // Last Sunday of March 2026 (02:00 -> 03:00 in Europe/Madrid)
    const dstMarch = obtenerFechaLocal(new Date(2026, 2, 29, 3, 15, 0));
    assert.equal(dstMarch, "2026-03-29");
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, dstMarch), {
      startDate: "2026-02-28",
      endDate: "2026-03-29",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_6_MONTHS, dstMarch), {
      startDate: "2025-10-01",
      endDate: "2026-03-29",
    });

    // Day after March DST transition still counts 30 natural days back
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, "2026-03-30"), {
      startDate: "2026-03-01",
      endDate: "2026-03-30",
    });

    // Last Sunday of October 2026 (03:00 -> 02:00 in Europe/Madrid)
    const dstOctober = obtenerFechaLocal(new Date(2026, 9, 25, 2, 15, 0));
    assert.equal(dstOctober, "2026-10-25");
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, dstOctober), {
      startDate: "2026-09-26",
      endDate: "2026-10-25",
    });
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_6_MONTHS, dstOctober), {
      startDate: "2026-05-01",
      endDate: "2026-10-25",
    });

    // Day after October DST transition still counts 30 natural days back
    assert.deepEqual(getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, "2026-10-26"), {
      startDate: "2026-09-27",
      endDate: "2026-10-26",
    });
  });
});

describe("isComputableSessionForHistory and pre-1900 guard", () => {
  const today = "2026-04-15";

  it("accepts valid computable sessions on or after 1900-01-01 up to today", () => {
    assert.equal(
      isComputableSessionForHistory(
        { date: "2026-04-15", topic: "JS", minutes: 0.01 },
        today
      ),
      true
    );
    assert.equal(
      isComputableSessionForHistory(
        { date: "1900-01-01", topic: "Historia", minutes: 30 },
        today
      ),
      true
    );
    assert.equal(
      isComputableSessionForHistory(
        { fecha: "2024-02-29", tema: "CSS", minutos: 15.5 },
        today
      ),
      true
    );
  });

  it("excludes dates before 1900-01-01 in both history and breakdown helpers", () => {
    const legacy1899 = { date: "1899-12-31", topic: "Antiguo", minutes: 20 };
    const legacy0050 = { date: "0050-05-01", topic: "Antiguo", minutes: 20 };
    assert.equal(isComputableSessionForHistory(legacy1899, today), false);
    assert.equal(isComputableSessionForHistory(legacy0050, today), false);
    assert.equal(getComputableSessionForBreakdown(legacy1899, today), null);
    assert.equal(getComputableSessionForBreakdown(legacy0050, today), null);
  });

  it("excludes future dates, invalid dates, and non-strict formats", () => {
    const badDates = [
      "2026-04-16",
      "2027-01-01",
      "2026-3-5",
      "05/03/2026",
      "2026-02-29",
      "2026-13-01",
      "2026-04-31",
      "",
      null,
      undefined,
      20260415,
    ];
    for (const date of badDates) {
      assert.equal(
        isComputableSessionForHistory({ date, topic: "JS", minutes: 25 }, today),
        false
      );
    }
  });

  it("excludes empty/invisible/non-string topics and string/non-finite/too-small minutes", () => {
    const badSessions = [
      null,
      undefined,
      [],
      "session",
      { date: today, topic: "", minutes: 20 },
      { date: today, topic: "   \t\u200B\uFEFF  ", minutes: 20 },
      { date: today, topic: 123, minutes: 20 },
      { date: today, topic: "JS", minutes: "30" },
      { date: today, topic: "JS", minutes: 0 },
      { date: today, topic: "JS", minutes: 0.004 },
      { date: today, topic: "JS", minutes: 0.009 },
      { date: today, topic: "JS", minutes: -10 },
      { date: today, topic: "JS", minutes: NaN },
      { date: today, topic: "JS", minutes: Infinity },
      { date: today, topic: "JS", minutes: null },
      { date: today, topic: "JS", minutes: true },
    ];
    for (const session of badSessions) {
      assert.equal(isComputableSessionForHistory(session, today), false);
    }
    assert.equal(
      isComputableSessionForHistory(
        { date: today, topic: "JS", minutes: 20 },
        "invalid"
      ),
      false
    );
  });
});

describe("getHistoryRangeLabel and getHistoryQuickActionLabel", () => {
  it("returns exact Spanish labels for fixed ranges and concrete years", () => {
    assert.equal(getHistoryRangeLabel(HISTORY_RANGE_TODAY), "Hoy");
    assert.equal(getHistoryRangeLabel(HISTORY_RANGE_30_DAYS), "Últimos 30 días");
    assert.equal(getHistoryRangeLabel(HISTORY_RANGE_6_MONTHS), "Últimos 6 meses");
    assert.equal(
      getHistoryRangeLabel(HISTORY_RANGE_REVIEW),
      "Por revisar (futuras o inválidas)"
    );
    assert.equal(getHistoryRangeLabel("year:2026"), "2026");
    assert.equal(getHistoryRangeLabel("year:1999"), "1999");

    assert.equal(getHistoryQuickActionLabel(HISTORY_RANGE_TODAY), "Ver hoy");
    assert.equal(
      getHistoryQuickActionLabel(HISTORY_RANGE_30_DAYS),
      "Ver últimos 30 días"
    );
    assert.equal(
      getHistoryQuickActionLabel(HISTORY_RANGE_6_MONTHS),
      "Ver últimos 6 meses"
    );
    assert.equal(
      getHistoryQuickActionLabel(HISTORY_RANGE_REVIEW),
      "Ver sesiones por revisar"
    );
    assert.equal(getHistoryQuickActionLabel("year:2024"), "Ver 2024");
  });

  it("returns empty string for invalid or unknown range values", () => {
    for (const badRange of [null, undefined, "", "all", "year:", "year:24", "year:abcd", "toString"]) {
      assert.equal(getHistoryRangeLabel(badRange), "");
      assert.equal(getHistoryQuickActionLabel(badRange), "");
    }
  });
});

describe("getHistoryRangeOptions", () => {
  const today = "2026-04-15"; // 30days start: 2026-03-17, 6months start: 2025-11-01

  it("always includes Hoy and never includes Todo (including empty sessions)", () => {
    const emptyOptions = getHistoryRangeOptions([], [], today);
    assert.deepEqual(emptyOptions, [{ value: "today", label: "Hoy" }]);
    assert.equal(
      emptyOptions.some((opt) => opt.value === "all" || opt.label === "Todo"),
      false
    );
  });

  it("returns [Hoy, current year] when there is only a computable session today", () => {
    const raw = [{ date: today, topic: "JS", minutes: 30 }];
    const records = buildSessionRecords(raw);
    const options = getHistoryRangeOptions(records, raw, today);
    assert.deepEqual(options, [
      { value: "today", label: "Hoy" },
      { value: "year:2026", label: "2026" },
    ]);
  });

  it("returns [Hoy, review] when only future, invalid, or pre-1900 sessions exist", () => {
    const raw = [
      { date: "2026-04-16", topic: "Futura", minutes: 20 },
      { date: "2026-02-29", topic: "Inválida", minutes: 20 },
      { date: "1899-12-31", topic: "Antigua", minutes: 20 },
    ];
    const records = buildSessionRecords(raw);
    const options = getHistoryRangeOptions(records, raw, today);
    assert.deepEqual(options, [
      { value: "today", label: "Hoy" },
      { value: "review", label: "Por revisar (futuras o inválidas)" },
    ]);
  });

  it("does not create a future concrete year when combining today with a future session", () => {
    const raw = [
      { date: today, topic: "JS", minutes: 25 },
      { date: "2027-01-10", topic: "Futura", minutes: 15 },
    ];
    const records = buildSessionRecords(raw);
    const options = getHistoryRangeOptions(records, raw, today);
    assert.deepEqual(options, [
      { value: "today", label: "Hoy" },
      { value: "year:2026", label: "2026" },
      { value: "review", label: "Por revisar (futuras o inválidas)" },
    ]);
  });

  it("omits 6months when there is a gap between 30days and older years", () => {
    const raw = [
      { date: "2026-03-17", topic: "En 30 días", minutes: 20 },
      { date: "2025-10-31", topic: "Antes de 6 meses", minutes: 20 },
    ];
    const records = buildSessionRecords(raw);
    const options = getHistoryRangeOptions(records, raw, today);
    assert.deepEqual(options, [
      { value: "today", label: "Hoy" },
      { value: "30days", label: "Últimos 30 días" },
      { value: "year:2026", label: "2026" },
      { value: "year:2025", label: "2025" },
    ]);
  });

  it("includes 6months when it adds sessions relative to Hoy even without 30days", () => {
    const raw = [
      { date: today, topic: "Hoy", minutes: 20 },
      { date: "2026-03-16", topic: "Hace 30 días exactos", minutes: 20 },
      { date: "2024-02-29", topic: "Bisiesto", minutes: 20 },
    ];
    const records = buildSessionRecords(raw);
    const options = getHistoryRangeOptions(records, raw, today);
    assert.deepEqual(options, [
      { value: "today", label: "Hoy" },
      { value: "6months", label: "Últimos 6 meses" },
      { value: "year:2026", label: "2026" },
      { value: "year:2024", label: "2024" },
    ]);
  });

  it("includes both 30days and 6months when each adds sessions, with years sorted descending", () => {
    const raw = [
      { date: "2020-06-01", topic: "Antigua", minutes: 40 },
      { date: "2025-11-01", topic: "Inicio 6 meses", minutes: 30 },
      { date: "2026-04-01", topic: "Reciente", minutes: 20 },
      { date: "2023-05-10", topic: "Media", minutes: 10 },
    ];
    const records = buildSessionRecords(raw);
    const options = getHistoryRangeOptions(records, raw, today);
    assert.deepEqual(options, [
      { value: "today", label: "Hoy" },
      { value: "30days", label: "Últimos 30 días" },
      { value: "6months", label: "Últimos 6 meses" },
      { value: "year:2026", label: "2026" },
      { value: "year:2025", label: "2025" },
      { value: "year:2023", label: "2023" },
      { value: "year:2020", label: "2020" },
    ]);
  });

  it("classifies string minutes as review by evaluating original rawSessions", () => {
    const raw = [{ date: today, topic: "Heredada", minutes: "30" }];
    const records = buildSessionRecords(raw);
    assert.equal(records.length, 1);
    assert.equal(records[0].session.minutes, 30);

    const options = getHistoryRangeOptions(records, raw, today);
    assert.deepEqual(options, [
      { value: "today", label: "Hoy" },
      { value: "review", label: "Por revisar (futuras o inválidas)" },
    ]);
  });

  it("falls back to record.session when rawSessions is omitted", () => {
    const raw = [{ date: "2026-04-10", topic: "JS", minutes: 15 }];
    const records = buildSessionRecords(raw);
    const options = getHistoryRangeOptions(records, undefined, today);
    assert.deepEqual(options, [
      { value: "today", label: "Hoy" },
      { value: "30days", label: "Últimos 30 días" },
      { value: "year:2026", label: "2026" },
    ]);
  });

  it("re-evaluates options when today advances across midnight or timezone change", () => {
    const raw = [{ date: "2026-04-15", topic: "Medianoche", minutes: 30 }];
    const records = buildSessionRecords(raw);
    assert.deepEqual(getHistoryRangeOptions(records, raw, "2026-04-15"), [
      { value: "today", label: "Hoy" },
      { value: "year:2026", label: "2026" },
    ]);
    assert.deepEqual(getHistoryRangeOptions(records, raw, "2026-04-16"), [
      { value: "today", label: "Hoy" },
      { value: "30days", label: "Últimos 30 días" },
      { value: "year:2026", label: "2026" },
    ]);
  });
});

describe("isHistoryRangeValid, isRecordInHistoryRange, and filterSessionRecordsByRange", () => {
  const today = "2026-04-15";

  it("validates whether a range key is present in current options", () => {
    const options = [
      { value: "today", label: "Hoy" },
      { value: "30days", label: "Últimos 30 días" },
      { value: "year:2026", label: "2026" },
    ];
    assert.equal(isHistoryRangeValid("today", options), true);
    assert.equal(isHistoryRangeValid("30days", options), true);
    assert.equal(isHistoryRangeValid("year:2026", options), true);
    assert.equal(isHistoryRangeValid("6months", options), false);
    assert.equal(isHistoryRangeValid("review", options), false);
    assert.equal(isHistoryRangeValid("all", options), false);
    assert.equal(isHistoryRangeValid("today", null), false);
  });

  it("evaluates record visibility strictly against rawSessions[record.rawIndex]", () => {
    const raw = [
      { date: "2026-04-15", topic: "Hoy válida", minutes: 20 },
      { date: "2026-04-15", topic: "String minutes", minutes: "25" },
      { date: "1899-12-31", topic: "Pre-1900", minutes: 10 },
      { date: "2026-04-16", topic: "Futura", minutes: 10 },
      { date: "2026-03-17", topic: "Límite 30 días", minutes: 15 },
      { date: "2026-03-16", topic: "Fuera de 30 días", minutes: 15 },
      { date: "2025-11-01", topic: "Límite 6 meses", minutes: 15 },
      { date: "2025-10-31", topic: "Fuera de 6 meses", minutes: 15 },
    ];
    const records = buildSessionRecords(raw);
    const byTopic = (name) => records.find((r) => r.session.topic === name);

    assert.equal(isRecordInHistoryRange(byTopic("Hoy válida"), raw, "today", today), true);
    assert.equal(isRecordInHistoryRange(byTopic("String minutes"), raw, "today", today), false);
    assert.equal(isRecordInHistoryRange(byTopic("String minutes"), raw, "review", today), true);
    assert.equal(isRecordInHistoryRange(byTopic("Pre-1900"), raw, "year:1900", today), false);
    assert.equal(isRecordInHistoryRange(byTopic("Pre-1900"), raw, "review", today), true);
    assert.equal(isRecordInHistoryRange(byTopic("Futura"), raw, "year:2026", today), false);
    assert.equal(isRecordInHistoryRange(byTopic("Futura"), raw, "review", today), true);
    assert.equal(isRecordInHistoryRange(byTopic("Límite 30 días"), raw, "30days", today), true);
    assert.equal(isRecordInHistoryRange(byTopic("Fuera de 30 días"), raw, "30days", today), false);
    assert.equal(isRecordInHistoryRange(byTopic("Fuera de 30 días"), raw, "6months", today), true);
    assert.equal(isRecordInHistoryRange(byTopic("Límite 6 meses"), raw, "6months", today), true);
    assert.equal(isRecordInHistoryRange(byTopic("Fuera de 6 meses"), raw, "6months", today), false);
    assert.equal(isRecordInHistoryRange(byTopic("Fuera de 6 meses"), raw, "year:2025", today), true);

    assert.equal(isRecordInHistoryRange(null, raw, "today", today), false);
    assert.equal(isRecordInHistoryRange(byTopic("Hoy válida"), raw, "all", today), false);
    assert.equal(isRecordInHistoryRange(byTopic("Hoy válida"), raw, "today", "invalid"), false);
  });

  it("filters session records by every range key including review and concrete years", () => {
    const raw = [
      { date: "2026-04-15", topic: "T1", minutes: 10 },
      { date: "2026-03-20", topic: "T2", minutes: 20 },
      { date: "2025-12-01", topic: "T3", minutes: 30 },
      { date: "2025-05-01", topic: "T4", minutes: 40 },
      { date: "2026-04-20", topic: "T5", minutes: 50 },
      { date: "2026-04-15", topic: "T6", minutes: "60" },
    ];
    const records = buildSessionRecords(raw);
    const topics = (range) =>
      filterSessionRecordsByRange(records, raw, range, today).map((r) => r.session.topic);

    assert.deepEqual(topics("today"), ["T1"]);
    assert.deepEqual(topics("30days"), ["T1", "T2"]);
    assert.deepEqual(topics("6months"), ["T1", "T2", "T3"]);
    assert.deepEqual(topics("year:2026"), ["T1", "T2"]);
    assert.deepEqual(topics("year:2025"), ["T3", "T4"]);
    assert.deepEqual(topics("review"), ["T5", "T6"]);
    assert.deepEqual(filterSessionRecordsByRange(null, raw, "today", today), []);
  });
});

describe("getNextAvailableHistoryRange", () => {
  it("returns null when only Hoy is available or input is invalid", () => {
    assert.equal(getNextAvailableHistoryRange([{ value: "today", label: "Hoy" }]), null);
    assert.equal(getNextAvailableHistoryRange([]), null);
    assert.equal(getNextAvailableHistoryRange(null), null);
  });

  it("follows the fixed priority order: 30days -> 6months -> newest year -> review", () => {
    assert.deepEqual(
      getNextAvailableHistoryRange([
        { value: "today", label: "Hoy" },
        { value: "review", label: "Por revisar (futuras o inválidas)" },
        { value: "year:2024", label: "2024" },
        { value: "6months", label: "Últimos 6 meses" },
        { value: "30days", label: "Últimos 30 días" },
      ]),
      {
        value: "30days",
        label: "Últimos 30 días",
        quickActionLabel: "Ver últimos 30 días",
      }
    );

    assert.deepEqual(
      getNextAvailableHistoryRange([
        { value: "today", label: "Hoy" },
        { value: "year:2025", label: "2025" },
        { value: "6months", label: "Últimos 6 meses" },
      ]),
      {
        value: "6months",
        label: "Últimos 6 meses",
        quickActionLabel: "Ver últimos 6 meses",
      }
    );

    assert.deepEqual(
      getNextAvailableHistoryRange([
        { value: "today", label: "Hoy" },
        { value: "year:2023", label: "2023" },
        { value: "year:2025", label: "2025" },
        { value: "review", label: "Por revisar (futuras o inválidas)" },
      ]),
      {
        value: "year:2025",
        label: "2025",
        quickActionLabel: "Ver 2025",
      }
    );

    assert.deepEqual(
      getNextAvailableHistoryRange([
        { value: "today", label: "Hoy" },
        { value: "review", label: "Por revisar (futuras o inválidas)" },
      ]),
      {
        value: "review",
        label: "Por revisar (futuras o inválidas)",
        quickActionLabel: "Ver sesiones por revisar",
      }
    );
  });
});

describe("getShortestRangeContainingDate", () => {
  const today = "2026-04-15"; // 30days: 2026-03-17, 6months: 2025-11-01

  it("picks today, 30days, 6months, or concrete year accurately", () => {
    assert.deepEqual(getShortestRangeContainingDate("2026-04-15", today), {
      value: "today",
      label: "Hoy",
      quickActionLabel: "Ver hoy",
    });
    assert.deepEqual(getShortestRangeContainingDate("2026-03-17", today), {
      value: "30days",
      label: "Últimos 30 días",
      quickActionLabel: "Ver últimos 30 días",
    });
    assert.deepEqual(getShortestRangeContainingDate("2026-03-16", today), {
      value: "6months",
      label: "Últimos 6 meses",
      quickActionLabel: "Ver últimos 6 meses",
    });
    assert.deepEqual(getShortestRangeContainingDate("2025-11-01", today), {
      value: "6months",
      label: "Últimos 6 meses",
      quickActionLabel: "Ver últimos 6 meses",
    });
    assert.deepEqual(getShortestRangeContainingDate("2025-10-31", today), {
      value: "year:2025",
      label: "2025",
      quickActionLabel: "Ver 2025",
    });
    assert.deepEqual(getShortestRangeContainingDate("1900-01-01", today), {
      value: "year:1900",
      label: "1900",
      quickActionLabel: "Ver 1900",
    });
  });

  it("returns null for future, pre-1900, or invalid dates", () => {
    assert.equal(getShortestRangeContainingDate("2026-04-16", today), null);
    assert.equal(getShortestRangeContainingDate("1899-12-31", today), null);
    assert.equal(getShortestRangeContainingDate("2026-02-29", today), null);
    assert.equal(getShortestRangeContainingDate("2026-04-10", "bad-date"), null);
  });
});

describe("008 range announcements and notices (preserving 006 exports)", () => {
  it("formats range change, range lost, and filter-cleared announcements accurately", () => {
    assert.equal(
      formatHistoryRangeChangeAnnouncement("Hoy", 0),
      "Mostrando: Hoy. 0 sesiones."
    );
    assert.equal(
      formatHistoryRangeChangeAnnouncement("Hoy", 1),
      "Mostrando: Hoy. 1 sesión."
    );
    assert.equal(
      formatHistoryRangeChangeAnnouncement("Últimos 30 días", 5),
      "Mostrando: Últimos 30 días. 5 sesiones."
    );

    assert.equal(
      formatHistoryRangeLostNotice("Últimos 6 meses"),
      "El periodo «Últimos 6 meses» ya no tiene sesiones. Mostrando hoy."
    );

    assert.equal(
      formatFilterClearedForRangeAnnouncement("Hoy", 0),
      "Filtro quitado. No hay sesiones registradas."
    );
    assert.equal(
      formatFilterClearedForRangeAnnouncement("Hoy", 1),
      "Filtro quitado. Mostrando «Hoy» (1 sesión)."
    );
    assert.equal(
      formatFilterClearedForRangeAnnouncement("2025", 4),
      "Filtro quitado. Mostrando «2025» (4 sesiones)."
    );
  });

  it("keeps 006 formatFilterChangeAnnouncement and TOPIC_FILTER_SHOW_ALL_LABEL intact", () => {
    assert.equal(TOPIC_FILTER_SHOW_ALL_LABEL, "Ver todas las sesiones");
    assert.equal(
      formatFilterChangeAnnouncement("clear", "", 3),
      "Filtro quitado. Mostrando todas las sesiones (3 sesiones)."
    );
  });
});

describe("hasUnsavedRegisterDraft", () => {
  const today = "2026-04-15";
  const baseDraft = {
    topicValue: "",
    minutesValue: "",
    noteValue: "",
    currentDateText: "15/04/2026",
    isDateTouched: false,
    hasPendingTimerTransfer: false,
    today,
  };

  it("returns false when empty, whitespace-only, or preloaded date was not touched (even after midnight)", () => {
    assert.equal(hasUnsavedRegisterDraft(), false);
    assert.equal(hasUnsavedRegisterDraft(null), false);
    assert.equal(hasUnsavedRegisterDraft(baseDraft), false);

    assert.equal(
      hasUnsavedRegisterDraft({
        ...baseDraft,
        topicValue: "   \t\n  ",
        minutesValue: "  ",
        noteValue: "\n\t  ",
      }),
      false
    );

    // Date preloaded yesterday before crossing midnight without manual edit is NOT a draft
    assert.equal(
      hasUnsavedRegisterDraft({
        ...baseDraft,
        currentDateText: "14/04/2026",
        isDateTouched: false,
        today: "2026-04-15",
      }),
      false
    );

    // Manually touched date that matches current local today (including D/M/YYYY) is NOT a draft
    assert.equal(
      hasUnsavedRegisterDraft({
        ...baseDraft,
        currentDateText: "15/04/2026",
        isDateTouched: true,
        today,
      }),
      false
    );
    assert.equal(
      hasUnsavedRegisterDraft({
        ...baseDraft,
        currentDateText: "5/4/2026",
        isDateTouched: true,
        today: "2026-04-05",
      }),
      false
    );
  });

  it("returns true when topic, minutes, or note contains non-whitespace characters", () => {
    assert.equal(
      hasUnsavedRegisterDraft({ ...baseDraft, topicValue: "  JS  " }),
      true
    );
    assert.equal(
      hasUnsavedRegisterDraft({ ...baseDraft, minutesValue: " 25 " }),
      true
    );
    assert.equal(
      hasUnsavedRegisterDraft({ ...baseDraft, noteValue: "  repaso " }),
      true
    );
  });

  it("returns true when date was touched manually and differs from today or is invalid/empty/pre-1900", () => {
    assert.equal(
      hasUnsavedRegisterDraft({
        ...baseDraft,
        currentDateText: "14/04/2026",
        isDateTouched: true,
        today,
      }),
      true
    );
    assert.equal(
      hasUnsavedRegisterDraft({
        ...baseDraft,
        currentDateText: "31/02/2026",
        isDateTouched: true,
        today,
      }),
      true
    );
    assert.equal(
      hasUnsavedRegisterDraft({
        ...baseDraft,
        currentDateText: "",
        isDateTouched: true,
        today,
      }),
      true
    );
    assert.equal(
      hasUnsavedRegisterDraft({
        ...baseDraft,
        currentDateText: "31/12/1899",
        isDateTouched: true,
        today,
      }),
      true
    );
  });

  it("returns true when there is a pending timer transfer even if other fields are empty", () => {
    assert.equal(
      hasUnsavedRegisterDraft({
        ...baseDraft,
        hasPendingTimerTransfer: true,
      }),
      true
    );
  });
});

describe("shouldAutoOpenRegisterForTimer", () => {
  it("returns false for idle timer without pending notice and invalid inputs", () => {
    assert.equal(shouldAutoOpenRegisterForTimer(null), false);
    assert.equal(shouldAutoOpenRegisterForTimer(undefined), false);
    assert.equal(shouldAutoOpenRegisterForTimer("running"), false);
    assert.equal(shouldAutoOpenRegisterForTimer(createDefaultTimerState()), false);
    assert.equal(
      shouldAutoOpenRegisterForTimer({
        ...createDefaultTimerState(),
        status: "idle",
        pendingNotice: null,
      }),
      false
    );
    assert.equal(
      shouldAutoOpenRegisterForTimer({ status: "idle" }),
      false
    );
  });

  it("returns true for running, paused, break_ready, limit_reached, or any pendingNotice", () => {
    const base = createDefaultTimerState();
    assert.equal(shouldAutoOpenRegisterForTimer({ ...base, status: "running" }), true);
    assert.equal(shouldAutoOpenRegisterForTimer({ ...base, status: "paused" }), true);
    assert.equal(
      shouldAutoOpenRegisterForTimer({
        ...base,
        status: "break_ready",
        pendingNotice: null,
      }),
      true
    );
    assert.equal(
      shouldAutoOpenRegisterForTimer({
        ...base,
        status: "limit_reached",
        pendingNotice: null,
      }),
      true
    );
    assert.equal(
      shouldAutoOpenRegisterForTimer({
        ...base,
        status: "idle",
        pendingNotice: "study_finished",
      }),
      true
    );
    assert.equal(
      shouldAutoOpenRegisterForTimer({
        ...base,
        status: "idle",
        pendingNotice: "break_finished",
      }),
      true
    );
    assert.equal(
      shouldAutoOpenRegisterForTimer({
        ...base,
        status: "idle",
        pendingNotice: "limit_reached",
      }),
      true
    );
  });
});

describe("getRegisterButtonState", () => {
  it("returns exact visible label and ariaLabel for all 5 combinations", () => {
    assert.deepEqual(
      getRegisterButtonState({
        isOpen: false,
        hasDraft: false,
        hasActiveOrPendingTimer: false,
      }),
      {
        label: "Registrar sesión",
        ariaLabel: "Registrar sesión",
      }
    );

    assert.deepEqual(
      getRegisterButtonState({
        isOpen: false,
        hasDraft: true,
        hasActiveOrPendingTimer: false,
      }),
      {
        label: "Registrar sesión · Borrador",
        ariaLabel: "Registrar sesión (borrador sin guardar)",
      }
    );

    assert.deepEqual(
      getRegisterButtonState({
        isOpen: false,
        hasDraft: false,
        hasActiveOrPendingTimer: true,
      }),
      {
        label: "Registrar sesión · Temporizador",
        ariaLabel: "Registrar sesión (temporizador activo o pendiente)",
      }
    );

    assert.deepEqual(
      getRegisterButtonState({
        isOpen: false,
        hasDraft: true,
        hasActiveOrPendingTimer: true,
      }),
      {
        label: "Registrar sesión · Temporizador",
        ariaLabel:
          "Registrar sesión (borrador sin guardar y temporizador activo o pendiente)",
      }
    );

    assert.deepEqual(
      getRegisterButtonState({
        isOpen: true,
        hasDraft: true,
        hasActiveOrPendingTimer: true,
      }),
      {
        label: "Ocultar registro",
        ariaLabel: "Ocultar formulario de registro de sesión",
      }
    );
    assert.deepEqual(
      getRegisterButtonState({
        isOpen: true,
        hasDraft: false,
        hasActiveOrPendingTimer: false,
      }),
      {
        label: "Ocultar registro",
        ariaLabel: "Ocultar formulario de registro de sesión",
      }
    );
    assert.deepEqual(getRegisterButtonState(), {
      label: "Registrar sesión",
      ariaLabel: "Registrar sesión",
    });
  });
});

describe("getTimerCollapsedLabel break_ready extension (008)", () => {
  const start = 1700000000000;

  it("returns 'Temporizador · Descanso listo' when status is break_ready and no pendingNotice", () => {
    assert.equal(
      getTimerCollapsedLabel(
        {
          ...createDefaultTimerState(),
          mode: "pomodoro",
          phase: "short_break",
          status: "break_ready",
          pendingNotice: null,
        },
        start
      ),
      "Temporizador · Descanso listo"
    );
  });

  it("preserves 007 priority when pendingNotice is study_finished on break_ready", () => {
    assert.equal(
      getTimerCollapsedLabel(
        {
          ...createDefaultTimerState(),
          mode: "pomodoro",
          phase: "short_break",
          status: "break_ready",
          pendingNotice: "study_finished",
        },
        start
      ),
      "Temporizador · Estudio terminado"
    );
  });
});
