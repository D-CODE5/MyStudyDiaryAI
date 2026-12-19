const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  obtenerFechaLocal,
  parseEditableSpanishDate,
  parseStrictDecimalMinutes,
  validateSessionInput,
  hasUnsavedSessionChanges,
  buildSessionRecords,
  updateSessionAtIndex,
  deleteSessionAtIndex,
  remapExpandedNoteKeysAfterChange,
  getNextFocusTargetAfterDelete,
  buildSessionNoteKey,
} = require("../app.js");

describe("parseEditableSpanishDate", () => {
  it("parses valid DD/MM/AAAA and D/M/AAAA dates into local YYYY-MM-DD", () => {
    assert.deepEqual(parseEditableSpanishDate("15/03/2026"), {
      status: "ok",
      iso: "2026-03-15",
    });
    assert.deepEqual(parseEditableSpanishDate("5/3/2026"), {
      status: "ok",
      iso: "2026-03-05",
    });
    assert.deepEqual(parseEditableSpanishDate("  07/09/2026  "), {
      status: "ok",
      iso: "2026-09-07",
    });
  });

  it("handles minimum year boundary 1900 and rejects years before 1900 including 0..99", () => {
    assert.deepEqual(parseEditableSpanishDate("01/01/1900"), {
      status: "ok",
      iso: "1900-01-01",
    });
    assert.deepEqual(parseEditableSpanishDate("15/03/1899"), {
      status: "before_min",
      iso: null,
    });
    assert.deepEqual(parseEditableSpanishDate("01/01/0050"), {
      status: "before_min",
      iso: null,
    });
    assert.deepEqual(parseEditableSpanishDate("01/01/0001"), {
      status: "before_min",
      iso: null,
    });
  });

  it("accepts leap day in leap year and rejects nonexistent calendar dates", () => {
    assert.deepEqual(parseEditableSpanishDate("29/02/2024"), {
      status: "ok",
      iso: "2024-02-29",
    });
    assert.deepEqual(parseEditableSpanishDate("29/02/2025"), {
      status: "invalid",
      iso: null,
    });
    assert.deepEqual(parseEditableSpanishDate("31/02/2026"), {
      status: "invalid",
      iso: null,
    });
    assert.deepEqual(parseEditableSpanishDate("29/02/0050"), {
      status: "invalid",
      iso: null,
    });
    assert.deepEqual(parseEditableSpanishDate("00/01/2026"), {
      status: "invalid",
      iso: null,
    });
    assert.deepEqual(parseEditableSpanishDate("15/13/2026"), {
      status: "invalid",
      iso: null,
    });
  });

  it("rejects empty, malformed, short-year, and non-string inputs", () => {
    const invalidInputs = [
      "",
      "   ",
      "15/03/26",
      "2026-03-15",
      "15-03-2026",
      "ab/cd/efgh",
      "15/03/2026 extra",
      null,
      undefined,
      20260315,
      {},
      [],
    ];

    for (const input of invalidInputs) {
      assert.deepEqual(
        parseEditableSpanishDate(input),
        { status: "invalid", iso: null },
        `Expected ${String(input)} (${typeof input}) to be invalid`
      );
    }
  });

  it("preserves local calendar day at 00:30, DST transitions, and year boundaries", () => {
    const earlyMorning = new Date(2026, 2, 29, 0, 30, 0);
    assert.equal(obtenerFechaLocal(earlyMorning), "2026-03-29");
    assert.deepEqual(parseEditableSpanishDate("29/03/2026"), {
      status: "ok",
      iso: "2026-03-29",
    });

    // Last Sunday of March and October (DST transitions in Europe/Madrid)
    assert.deepEqual(parseEditableSpanishDate("29/03/2026"), {
      status: "ok",
      iso: "2026-03-29",
    });
    assert.deepEqual(parseEditableSpanishDate("25/10/2026"), {
      status: "ok",
      iso: "2026-10-25",
    });

    // Year transition
    assert.deepEqual(parseEditableSpanishDate("31/12/2025"), {
      status: "ok",
      iso: "2025-12-31",
    });
    assert.deepEqual(parseEditableSpanishDate("01/01/2026"), {
      status: "ok",
      iso: "2026-01-01",
    });
  });
});

describe("parseStrictDecimalMinutes", () => {
  it("accepts integers and decimals >= 0.01 using a dot separator and outer spaces", () => {
    assert.equal(parseStrictDecimalMinutes("0.01"), 0.01);
    assert.equal(parseStrictDecimalMinutes("22.5"), 22.5);
    assert.equal(parseStrictDecimalMinutes("45"), 45);
    assert.equal(parseStrictDecimalMinutes(" 30 "), 30);
    assert.equal(parseStrictDecimalMinutes("45.0"), 45);
  });

  it("rejects zero, below-minimum decimals, negatives, commas, scientific notation, and non-strings", () => {
    const rejected = [
      "0",
      "0.0",
      "0.004",
      "0.009",
      "-5",
      "+5",
      "15,5",
      "45min",
      "1e2",
      "1E2",
      ".5",
      "5.",
      "Infinity",
      "-Infinity",
      "NaN",
      "",
      "   ",
      0,
      45,
      NaN,
      Infinity,
      null,
      undefined,
      {},
      [],
    ];

    for (const value of rejected) {
      assert.equal(
        parseStrictDecimalMinutes(value),
        null,
        `Expected ${String(value)} (${typeof value}) to be rejected`
      );
    }
  });
});

describe("validateSessionInput", () => {
  const today = "2026-03-29";

  it("returns normalized session and omits note property when empty or only U+200B/whitespace", () => {
    const withoutNote = validateSessionInput(
      {
        dateText: "5/3/2026",
        topic: "  JavaScript  ",
        minutesText: " 45.0 ",
        noteText: " \n\t\u200B ",
      },
      today
    );

    assert.equal(withoutNote.ok, true);
    assert.equal(withoutNote.field, null);
    assert.equal(withoutNote.error, "");
    assert.deepEqual(withoutNote.session, {
      date: "2026-03-05",
      topic: "JavaScript",
      minutes: 45,
    });
    assert.equal(Object.prototype.hasOwnProperty.call(withoutNote.session, "note"), false);

    const withNote = validateSessionInput(
      {
        dateText: "29/03/2026",
        topic: "CSS Grid",
        minutesText: "22.5",
        noteText: "  Repaso\r\n\r\nauto-fit\u200B  ",
      },
      today
    );

    assert.equal(withNote.ok, true);
    assert.deepEqual(withNote.session, {
      date: "2026-03-29",
      topic: "CSS Grid",
      minutes: 22.5,
      note: "Repaso\n\nauto-fit",
    });
  });

  it("validates date errors with exact Spanish messages before checking other fields", () => {
    const emptyDate = validateSessionInput(
      { dateText: "   ", topic: "", minutesText: "0", noteText: "x".repeat(281) },
      today
    );
    assert.deepEqual(emptyDate, {
      ok: false,
      field: "date",
      error: "Introduce una fecha.",
      session: null,
    });

    const invalidDate = validateSessionInput(
      { dateText: "31/02/2026", topic: "", minutesText: "bad", noteText: "x".repeat(281) },
      today
    );
    assert.deepEqual(invalidDate, {
      ok: false,
      field: "date",
      error: "Usa el formato DD/MM/AAAA con una fecha válida.",
      session: null,
    });

    const beforeMinYear = validateSessionInput(
      { dateText: "15/03/1899", topic: "", minutesText: "bad", noteText: "x".repeat(281) },
      today
    );
    assert.deepEqual(beforeMinYear, {
      ok: false,
      field: "date",
      error: "Introduce una fecha válida a partir del año 1900.",
      session: null,
    });

    const year50 = validateSessionInput(
      { dateText: "01/01/0050", topic: "Historia", minutesText: "30", noteText: "" },
      today
    );
    assert.deepEqual(year50, {
      ok: false,
      field: "date",
      error: "Introduce una fecha válida a partir del año 1900.",
      session: null,
    });

    const futureDate = validateSessionInput(
      { dateText: "30/03/2026", topic: "", minutesText: "0", noteText: "x".repeat(281) },
      today
    );
    assert.deepEqual(futureDate, {
      ok: false,
      field: "date",
      error: "La fecha no puede ser futura.",
      session: null,
    });
  });

  it("enforces fixed validation order: date -> topic -> minutes -> note", () => {
    const topicError = validateSessionInput(
      { dateText: "29/03/2026", topic: "   ", minutesText: "0", noteText: "a".repeat(281) },
      today
    );
    assert.deepEqual(topicError, {
      ok: false,
      field: "topic",
      error: "Escribe el tema que has estudiado.",
      session: null,
    });

    const minutesError = validateSessionInput(
      { dateText: "29/03/2026", topic: "HTML", minutesText: "15,5", noteText: "a".repeat(281) },
      today
    );
    assert.deepEqual(minutesError, {
      ok: false,
      field: "minutes",
      error: "Introduce un número de minutos de al menos 0.01 (usa punto para decimales).",
      session: null,
    });

    const belowMinMinutes = validateSessionInput(
      { dateText: "29/03/2026", topic: "HTML", minutesText: "0.004", noteText: "" },
      today
    );
    assert.equal(belowMinMinutes.ok, false);
    assert.equal(belowMinMinutes.field, "minutes");

    const noteError = validateSessionInput(
      { dateText: "29/03/2026", topic: "HTML", minutesText: "0.01", noteText: "a".repeat(281) },
      today
    );
    assert.deepEqual(noteError, {
      ok: false,
      field: "note",
      error: "Acorta la nota a 280 caracteres o menos para poder guardarla.",
      session: null,
    });
  });

  it("counts CRLF as a single LF unit when enforcing the 280 UTF-16 note limit", () => {
    const exact280WithCrlf = "a".repeat(279) + "\r\n";
    const okResult = validateSessionInput(
      { dateText: "29/03/2026", topic: "Pruebas", minutesText: "10", noteText: exact280WithCrlf },
      today
    );
    assert.equal(okResult.ok, true);
    assert.equal(okResult.session.note, "a".repeat(279));
  });

  it("accepts 01/01/1900, 29/02/2024, and today's local date at 00:30", () => {
    const localToday = obtenerFechaLocal(new Date(2026, 2, 29, 0, 30, 0));
    assert.equal(
      validateSessionInput(
        { dateText: "01/01/1900", topic: "Historia", minutesText: "1", noteText: "" },
        localToday
      ).ok,
      true
    );
    assert.equal(
      validateSessionInput(
        { dateText: "29/02/2024", topic: "Bisiesto", minutesText: "15", noteText: "" },
        localToday
      ).ok,
      true
    );
    assert.equal(
      validateSessionInput(
        { dateText: "29/03/2026", topic: "Hoy", minutesText: "20", noteText: "" },
        localToday
      ).ok,
      true
    );
  });
});

describe("hasUnsavedSessionChanges", () => {
  const original = {
    date: "2026-03-05",
    topic: "JavaScript",
    minutes: 45,
    note: "Closures\ny scope",
  };

  it("returns false when normalized draft matches original session", () => {
    assert.equal(
      hasUnsavedSessionChanges(original, {
        dateText: "05/03/2026",
        topic: "JavaScript",
        minutesText: "45",
        noteText: "Closures\ny scope",
      }),
      false
    );

    assert.equal(
      hasUnsavedSessionChanges(original, {
        dateText: " 5/3/2026 ",
        topic: "  JavaScript  ",
        minutesText: " 45.0 ",
        noteText: " \u200BClosures\r\ny scope\n ",
      }),
      false
    );

    const noNoteSession = { date: "2026-03-05", topic: "CSS", minutes: 30 };
    assert.equal(
      hasUnsavedSessionChanges(noNoteSession, {
        dateText: "05/03/2026",
        topic: "CSS",
        minutesText: "30.00",
        noteText: "  \n\u200B  ",
      }),
      false
    );
  });

  it("returns false again after manually reverting changes back to normalized original values", () => {
    const editedDraft = {
      dateText: "06/03/2026",
      topic: "TypeScript",
      minutesText: "60",
      noteText: "Cambio temporal",
    };
    assert.equal(hasUnsavedSessionChanges(original, editedDraft), true);

    const revertedDraft = {
      dateText: "5/3/2026",
      topic: "JavaScript",
      minutesText: "45.0",
      noteText: "Closures\r\ny scope",
    };
    assert.equal(hasUnsavedSessionChanges(original, revertedDraft), false);
  });

  it("returns true when any field differs or when draft contains invalid values", () => {
    const changedOrInvalidDrafts = [
      { dateText: "06/03/2026", topic: "JavaScript", minutesText: "45", noteText: "Closures\ny scope" },
      { dateText: "05/03/2026", topic: "DOM", minutesText: "45", noteText: "Closures\ny scope" },
      { dateText: "05/03/2026", topic: "JavaScript", minutesText: "45.5", noteText: "Closures\ny scope" },
      { dateText: "05/03/2026", topic: "JavaScript", minutesText: "45", noteText: "Closures\ny prototipos" },
      { dateText: "05/03/2026", topic: "JavaScript", minutesText: "45", noteText: "" },
      { dateText: "31/02/2026", topic: "JavaScript", minutesText: "45", noteText: "Closures\ny scope" },
      { dateText: "01/01/1899", topic: "JavaScript", minutesText: "45", noteText: "Closures\ny scope" },
      { dateText: "", topic: "JavaScript", minutesText: "45", noteText: "Closures\ny scope" },
      { dateText: "05/03/2026", topic: "   ", minutesText: "45", noteText: "Closures\ny scope" },
      { dateText: "05/03/2026", topic: "JavaScript", minutesText: "", noteText: "Closures\ny scope" },
      { dateText: "05/03/2026", topic: "JavaScript", minutesText: "45,0", noteText: "Closures\ny scope" },
      { dateText: "05/03/2026", topic: "JavaScript", minutesText: "abc", noteText: "Closures\ny scope" },
      { dateText: "05/03/2026", topic: "JavaScript", minutesText: "0.004", noteText: "Closures\ny scope" },
      { dateText: "05/03/2026", topic: "JavaScript", minutesText: "45", noteText: "x".repeat(281) },
    ];

    for (const draft of changedOrInvalidDrafts) {
      assert.equal(
        hasUnsavedSessionChanges(original, draft),
        true,
        `Expected draft ${JSON.stringify(draft)} to report unsaved changes`
      );
    }
  });
});

describe("buildSessionRecords", () => {
  it("preserves rawIndex, sorts by date desc then rawIndex desc, and formats readable Spanish dates", () => {
    const rawSessions = [
      { date: "2026-03-10", topic: "HTML", minutes: 20 },
      { date: "2026-03-15", topic: "CSS", minutes: 30, note: "Grid" },
      { date: "2026-03-10", topic: "JS", minutes: 45 },
      { date: "2026-03-10", topic: "JS", minutes: 45 },
    ];
    const snapshot = structuredClone(rawSessions);

    const records = buildSessionRecords(rawSessions);

    assert.deepEqual(rawSessions, snapshot);
    assert.deepEqual(
      records.map((r) => r.rawIndex),
      [1, 3, 2, 0]
    );
    assert.equal(records[0].hasValidDate, true);
    assert.equal(records[0].displayDateText.length > 0, true);
    assert.deepEqual(records[1].session, { date: "2026-03-10", topic: "JS", minutes: 45 });
    assert.deepEqual(records[2].session, { date: "2026-03-10", topic: "JS", minutes: 45 });
    assert.notEqual(records[1].rawIndex, records[2].rawIndex);
  });

  it("normalizes legacy entries and ignores non-normalizable items without losing original rawIndex", () => {
    const rawSessions = [
      null,
      { fecha: "2026-03-29", tema: "  Repaso  ", minutos: "25", nota: "  Apunte\r\nclave  ", extra: "keep" },
      { date: "2026-03-29", topic: "", minutes: 10 },
      { date: "2026-03-28", topic: "DOM", minutes: 15, note: "Eventos" },
    ];

    const records = buildSessionRecords(rawSessions);

    assert.deepEqual(
      records.map((r) => r.rawIndex),
      [1, 3]
    );
    assert.deepEqual(records[0].session, {
      date: "2026-03-29",
      topic: "Repaso",
      minutes: 25,
      note: "Apunte\nclave",
    });
    assert.equal(records[0].hasValidDate, true);
    // Original raw object untouched
    assert.equal(rawSessions[1].extra, "keep");
    assert.equal(rawSessions[1].tema, "  Repaso  ");
  });

  it("tolerates future dates and invalid date strings without throwing Invalid Date", () => {
    const rawSessions = [
      { date: "2099-12-31", topic: "Futura", minutes: 10 },
      { date: "2026-02-31", topic: "Imposible", minutes: 15 },
      { date: "fecha-mala", topic: "Texto", minutes: 20 },
      { date: "2026-03-29", topic: "DST", minutes: 30 },
    ];

    const records = buildSessionRecords(rawSessions);
    assert.equal(records.length, 4);

    const byIndex = new Map(records.map((r) => [r.rawIndex, r]));
    assert.equal(byIndex.get(0).hasValidDate, true);
    assert.equal(byIndex.get(3).hasValidDate, true);
    assert.equal(byIndex.get(1).hasValidDate, false);
    assert.equal(byIndex.get(1).displayDateText, "2026-02-31");
    assert.equal(byIndex.get(2).hasValidDate, false);
    assert.equal(byIndex.get(2).displayDateText, "fecha-mala");
    // Valid ISO dates come first (including future valid dates), invalid dates after
    assert.deepEqual(records.slice(0, 2).map((r) => r.rawIndex), [0, 3]);
    assert.equal(records[0].displayDateText.includes("Invalid"), false);
    assert.equal(records[1].displayDateText.includes("Invalid"), false);
    assert.equal(records[2].displayDateText.includes("Invalid"), false);
    assert.equal(records[3].displayDateText.includes("Invalid"), false);
  });

  it("handles 00:30 local date, DST Sundays, leap day, and year boundary, and returns [] for non-arrays", () => {
    assert.deepEqual(buildSessionRecords(null), []);
    assert.deepEqual(buildSessionRecords({}), []);

    const localToday = obtenerFechaLocal(new Date(2026, 2, 29, 0, 30, 0));
    const records = buildSessionRecords([
      { date: "2024-02-29", topic: "Bisiesto", minutes: 20 },
      { date: "2025-12-31", topic: "Fin de año", minutes: 20 },
      { date: "2026-01-01", topic: "Año nuevo", minutes: 20 },
      { date: localToday, topic: "DST marzo", minutes: 20 },
      { date: "2026-10-25", topic: "DST octubre", minutes: 20 },
    ]);

    assert.deepEqual(
      records.map((r) => r.session.date),
      ["2026-10-25", "2026-03-29", "2026-01-01", "2025-12-31", "2024-02-29"]
    );
    assert.equal(records.every((r) => r.hasValidDate), true);
  });
});

describe("updateSessionAtIndex", () => {
  it("immutably replaces only target rawIndex preserving position and untouched legacy/unknown entries", () => {
    const legacyEntry = { fecha: "2026-03-01", tema: "CSS", minutos: 15, nota: "Flex", customFlag: true };
    const extraEntry = { date: "2026-03-02", topic: "HTML", minutes: 20, metadata: { source: "import" } };
    const rawSessions = [
      legacyEntry,
      { date: "2026-03-10", topic: "JS", minutes: 30, note: "Vieja" },
      extraEntry,
    ];
    const snapshot = structuredClone(rawSessions);
    const updated = { date: "2026-03-12", topic: "TypeScript", minutes: 45, note: "Nueva" };

    const result = updateSessionAtIndex(rawSessions, 1, updated);

    assert.equal(result.ok, true);
    assert.notEqual(result.sessions, rawSessions);
    assert.deepEqual(rawSessions, snapshot);
    assert.equal(result.sessions.length, 3);
    // Position preserved
    assert.deepEqual(result.sessions[1], updated);
    // Untouched entries preserved identically (legacy format + unknown properties)
    assert.equal(result.sessions[0], legacyEntry);
    assert.equal(result.sessions[2], extraEntry);
    assert.deepEqual(result.sessions[0], snapshot[0]);
    assert.deepEqual(result.sessions[2], snapshot[2]);
  });

  it("fails safely without mutating for out-of-range, non-integer, non-array, or unnormalizable entries", () => {
    const valid = { date: "2026-03-10", topic: "JS", minutes: 30 };
    const rawSessions = [null, valid];

    const invalidCases = [
      [null, 0, valid],
      [{}, 0, valid],
      [rawSessions, -1, valid],
      [rawSessions, 2, valid],
      [rawSessions, 1.5, valid],
      [rawSessions, "1", valid],
      [rawSessions, NaN, valid],
      [rawSessions, 0, valid], // entry at index 0 is null (not normalizable)
      [rawSessions, 1, null], // updated session invalid
      [rawSessions, 1, { date: "2026-03-10", topic: "", minutes: 10 }],
    ];

    for (const [list, index, nextSession] of invalidCases) {
      const result = updateSessionAtIndex(list, index, nextSession);
      assert.equal(result.ok, false);
      assert.equal(result.sessions, list);
    }
  });
});

describe("deleteSessionAtIndex", () => {
  it("immutably deletes only target rawIndex preserving other entries and unknown properties", () => {
    const legacyEntry = { fecha: "2026-03-01", tema: "CSS", minutos: 15, extra: 42 };
    const duplicateA = { date: "2026-03-10", topic: "JS", minutes: 30, note: "Misma" };
    const duplicateB = { date: "2026-03-10", topic: "JS", minutes: 30, note: "Misma" };
    const rawSessions = [legacyEntry, duplicateA, duplicateB];
    const snapshot = structuredClone(rawSessions);

    const result = deleteSessionAtIndex(rawSessions, 1);

    assert.equal(result.ok, true);
    assert.notEqual(result.sessions, rawSessions);
    assert.deepEqual(rawSessions, snapshot);
    assert.equal(result.sessions.length, 2);
    assert.equal(result.sessions[0], legacyEntry);
    assert.equal(result.sessions[1], duplicateB);
  });

  it("allows deleting externally stored sessions with future or invalid dates", () => {
    const rawSessions = [
      { date: "2099-01-01", topic: "Futura", minutes: 10 },
      { date: "2026-02-31", topic: "Inválida", minutes: 15 },
    ];

    const res1 = deleteSessionAtIndex(rawSessions, 0);
    assert.equal(res1.ok, true);
    assert.equal(res1.sessions.length, 1);
    assert.equal(res1.sessions[0].topic, "Inválida");

    const res2 = deleteSessionAtIndex(res1.sessions, 0);
    assert.equal(res2.ok, true);
    assert.equal(res2.sessions.length, 0);
  });

  it("fails safely for out-of-range, non-integer, non-array, or unnormalizable entries", () => {
    const rawSessions = [null, { date: "2026-03-10", topic: "JS", minutes: 30 }];

    for (const [list, index] of [
      [null, 0],
      ["bad", 0],
      [rawSessions, -1],
      [rawSessions, 2],
      [rawSessions, 1.2],
      [rawSessions, "1"],
      [rawSessions, NaN],
      [rawSessions, 0],
    ]) {
      const result = deleteSessionAtIndex(list, index);
      assert.equal(result.ok, false);
      assert.equal(result.sessions, list);
    }
  });
});

describe("remapExpandedNoteKeysAfterChange", () => {
  const longNote = "Una nota larga que ocupa más de dos líneas visuales en el historial para probar duplicados.";

  it("preserves expanded state of second duplicate when first identical session is deleted", () => {
    const s1 = { date: "2026-03-10", topic: "JS", minutes: 30, note: longNote };
    const s2 = { date: "2026-03-10", topic: "JS", minutes: 30, note: longNote };
    const oldRaw = [s1, s2];
    const key1 = buildSessionNoteKey(s1, 1);
    const key2 = buildSessionNoteKey(s2, 2);

    // Only the second duplicate (occurrence 2) is expanded
    const expandedSecond = new Set([key2]);
    const afterDeleteFirst = remapExpandedNoteKeysAfterChange(expandedSecond, oldRaw, {
      type: "delete",
      rawIndex: 0,
    });
    // The surviving sibling becomes occurrence 1 and stays expanded
    assert.deepEqual([...afterDeleteFirst], [key1]);
    // Input Set not mutated
    assert.deepEqual([...expandedSecond], [key2]);

    // Only the first duplicate (occurrence 1) is expanded; deleting it must NOT expand the sibling
    const expandedFirst = new Set([key1]);
    const afterDeleteExpandedFirst = remapExpandedNoteKeysAfterChange(expandedFirst, oldRaw, {
      type: "delete",
      rawIndex: 0,
    });
    assert.deepEqual([...afterDeleteExpandedFirst], []);
  });

  it("preserves expanded state of untouched duplicate when first identical session is edited", () => {
    const s1 = { date: "2026-03-10", topic: "JS", minutes: 30, note: longNote };
    const s2 = { date: "2026-03-10", topic: "JS", minutes: 30, note: longNote };
    const oldRaw = [s1, s2];
    const key1 = buildSessionNoteKey(s1, 1);
    const key2 = buildSessionNoteKey(s2, 2);
    const edited = { date: "2026-03-11", topic: "JS", minutes: 45, note: longNote };

    // Only second duplicate is expanded -> stays expanded even though its occurrence shifts 2 -> 1
    const res1 = remapExpandedNoteKeysAfterChange(new Set([key2]), oldRaw, {
      type: "update",
      rawIndex: 0,
      session: edited,
    });
    assert.deepEqual([...res1], [key1]);

    // Only first duplicate is expanded -> edited session stays expanded under its new key, sibling stays collapsed
    const res2 = remapExpandedNoteKeysAfterChange(new Set([key1]), oldRaw, {
      type: "update",
      rawIndex: 0,
      session: edited,
    });
    assert.deepEqual([...res2], [buildSessionNoteKey(edited, 1)]);
  });

  it("keeps edited note expanded if it still has a note, and clears it if note is removed", () => {
    const s1 = { date: "2026-03-10", topic: "CSS", minutes: 30, note: longNote };
    const oldRaw = [s1];
    const oldKey = buildSessionNoteKey(s1, 1);

    const updatedWithNote = { date: "2026-03-10", topic: "CSS", minutes: 40, note: `${longNote} Extra.` };
    const kept = remapExpandedNoteKeysAfterChange(new Set([oldKey]), oldRaw, {
      type: "update",
      rawIndex: 0,
      session: updatedWithNote,
    });
    assert.deepEqual([...kept], [buildSessionNoteKey(updatedWithNote, 1)]);

    const updatedWithoutNote = { date: "2026-03-10", topic: "CSS", minutes: 40 };
    const cleared = remapExpandedNoteKeysAfterChange(new Set([oldKey]), oldRaw, {
      type: "update",
      rawIndex: 0,
      session: updatedWithoutNote,
    });
    assert.deepEqual([...cleared], []);
  });

  it("handles legacy nota property and invalid actions safely without mutating inputs", () => {
    const legacy = { fecha: "2026-03-10", tema: "SQL", minutos: 20, nota: longNote };
    const oldRaw = [null, legacy];
    const oldKey = buildSessionNoteKey(
      { date: "2026-03-10", topic: "SQL", minutes: 20, note: longNote },
      1
    );
    const expanded = new Set([oldKey]);

    const updated = { date: "2026-03-10", topic: "SQL", minutes: 35, note: longNote };
    const result = remapExpandedNoteKeysAfterChange(expanded, oldRaw, {
      type: "update",
      rawIndex: 1,
      session: updated,
    });
    assert.deepEqual([...result], [buildSessionNoteKey(updated, 1)]);

    const noop = remapExpandedNoteKeysAfterChange(expanded, oldRaw, {
      type: "delete",
      rawIndex: 99,
    });
    assert.deepEqual([...noop], [oldKey]);
    assert.notEqual(noop, expanded);
  });
});

describe("getNextFocusTargetAfterDelete", () => {
  it("focuses the next visual row delete button when deleting a middle or first row", () => {
    const ordered = [3, 1, 2, 0];
    assert.deepEqual(getNextFocusTargetAfterDelete(ordered, 0), {
      type: "delete-button",
      rawIndex: 1,
    });
    assert.deepEqual(getNextFocusTargetAfterDelete(ordered, 1), {
      type: "delete-button",
      rawIndex: 2,
    });
  });

  it("focuses the previous visual row delete button when deleting the last visual row", () => {
    const ordered = [3, 1, 2, 0];
    assert.deepEqual(getNextFocusTargetAfterDelete(ordered, 3), {
      type: "delete-button",
      rawIndex: 2,
    });
  });

  it("focuses topic-input when deleting the last remaining session or given empty/invalid input", () => {
    assert.deepEqual(getNextFocusTargetAfterDelete([0], 0), {
      type: "topic-input",
      rawIndex: null,
    });
    assert.deepEqual(getNextFocusTargetAfterDelete([], 0), {
      type: "topic-input",
      rawIndex: null,
    });
    assert.deepEqual(getNextFocusTargetAfterDelete(null, 0), {
      type: "topic-input",
      rawIndex: null,
    });
    assert.deepEqual(getNextFocusTargetAfterDelete([1, 2], -1), {
      type: "topic-input",
      rawIndex: null,
    });
    assert.deepEqual(getNextFocusTargetAfterDelete([1, 2], 5), {
      type: "topic-input",
      rawIndex: null,
    });
  });
});
