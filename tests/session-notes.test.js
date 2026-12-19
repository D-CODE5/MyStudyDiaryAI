const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  obtenerFechaLocal,
  normalizarSesion,
  normalizeLineBreaks,
  truncateSafeUtf16,
  trimNoteEdges,
  normalizeSessionNote,
  getNoteCounterState,
  getCalendarDaysBetween,
  normalizeCleanupPreference,
  shouldClearNotes,
  clearSessionNotes,
  formatCleanupNotice,
  buildSessionNoteKey,
} = require("../app.js");

describe("normalizeLineBreaks", () => {
  it("normalizes CRLF, CR, LF, and mixed line endings to LF", () => {
    assert.equal(normalizeLineBreaks("a\r\nb"), "a\nb");
    assert.equal(normalizeLineBreaks("a\rb"), "a\nb");
    assert.equal(normalizeLineBreaks("a\nb"), "a\nb");
    assert.equal(normalizeLineBreaks("1\r\n2\r3\n4\r\n\r\n5"), "1\n2\n3\n4\n\n5");
    assert.equal(normalizeLineBreaks(""), "");
    assert.equal(normalizeLineBreaks("sin saltos"), "sin saltos");
  });

  it("returns an empty string for non-string inputs", () => {
    const nonStrings = [null, undefined, 0, 123, true, false, [], {}, NaN];
    for (const value of nonStrings) {
      assert.equal(
        normalizeLineBreaks(value),
        "",
        `Expected ${String(value)} (${typeof value}) to return empty string`
      );
    }
  });
});

describe("truncateSafeUtf16", () => {
  it("returns text unchanged when within maxLen", () => {
    assert.equal(truncateSafeUtf16("hola", 280), "hola");
    const exact = "a".repeat(280);
    assert.equal(truncateSafeUtf16(exact, 280), exact);
    assert.equal(truncateSafeUtf16(exact).length, 280);
  });

  it("truncates ASCII text strictly at maxLen", () => {
    const over = "a".repeat(285);
    const truncated = truncateSafeUtf16(over);
    assert.equal(truncated.length, 280);
    assert.equal(truncated, "a".repeat(280));
  });

  it("does not split a Unicode surrogate pair at the 279/280 boundary", () => {
    const emoji = "😀"; // 2 UTF-16 code units: high at 279, low at 280
    assert.equal(emoji.length, 2);
    const input = "a".repeat(279) + emoji + "b";
    assert.equal(input.length, 282);

    const truncated = truncateSafeUtf16(input, 280);
    assert.equal(truncated.length, 279);
    assert.equal(truncated, "a".repeat(279));
    // Verify no orphaned high surrogate at the end
    const lastCode = truncated.charCodeAt(truncated.length - 1);
    assert.equal(lastCode >= 0xd800 && lastCode <= 0xdbff, false);
  });

  it("keeps a Unicode surrogate pair that fits completely inside maxLen", () => {
    const emoji = "🚀"; // occupies indices 278 and 279
    const input = "a".repeat(278) + emoji + "x";
    assert.equal(input.length, 281);

    const truncated = truncateSafeUtf16(input, 280);
    assert.equal(truncated.length, 280);
    assert.equal(truncated, "a".repeat(278) + emoji);
  });

  it("returns an empty string for non-strings or non-positive maxLen", () => {
    assert.equal(truncateSafeUtf16(null, 280), "");
    assert.equal(truncateSafeUtf16(undefined, 280), "");
    assert.equal(truncateSafeUtf16(123, 280), "");
    assert.equal(truncateSafeUtf16("abc", 0), "");
    assert.equal(truncateSafeUtf16("abc", -5), "");
  });
});

describe("trimNoteEdges", () => {
  it("strips Unicode spaces, tabs, newlines, and U+200B from both edges", () => {
    assert.equal(trimNoteEdges("  hola mundo  "), "hola mundo");
    assert.equal(trimNoteEdges("\u00A0\t\n\u200Bhola\u200B\n\t\u00A0"), "hola");
    assert.equal(trimNoteEdges("\u200B\u200B   \n\t\u00A0"), "");
    assert.equal(trimNoteEdges(""), "");
  });

  it("preserves internal line breaks and blank lines", () => {
    assert.equal(trimNoteEdges("\n  linea 1\n\nlinea 2  \n\n"), "linea 1\n\nlinea 2");
    assert.equal(trimNoteEdges("a\n\n\n"), "a");
    assert.equal(trimNoteEdges("a\tb\nc"), "a\tb\nc");
  });

  it("keeps internal U+200B when surrounded by visible characters", () => {
    assert.equal(trimNoteEdges("\u200Ba\u200Bb\u200B"), "a\u200Bb");
  });

  it("returns an empty string for non-string inputs", () => {
    assert.equal(trimNoteEdges(null), "");
    assert.equal(trimNoteEdges(undefined), "");
    assert.equal(trimNoteEdges(42), "");
  });
});

describe("normalizeSessionNote", () => {
  it("returns null for empty, whitespace-only, newline-only, or U+200B-only strings", () => {
    const emptyCases = ["", "   ", "\t\t", "\n\n\r\n", "\u00A0 \u200B", "\u200B\u200B"];
    for (const value of emptyCases) {
      assert.equal(normalizeSessionNote(value), null, `Expected ${JSON.stringify(value)} -> null`);
    }
  });

  it("returns null for non-string inputs", () => {
    const nonStrings = [null, undefined, 0, 42, true, false, [], ["nota"], {}, { note: "x" }];
    for (const value of nonStrings) {
      assert.equal(
        normalizeSessionNote(value),
        null,
        `Expected ${String(value)} (${typeof value}) -> null`
      );
    }
  });

  it("normalizes line breaks, trims edges, removes trailing blank lines, and keeps internal ones", () => {
    assert.equal(normalizeSessionNote("a\n\n\n"), "a");
    assert.equal(normalizeSessionNote("a\n\nb"), "a\n\nb");
    assert.equal(normalizeSessionNote("  \r\na\r\n\r\nb\r  "), "a\n\nb");
    assert.equal(normalizeSessionNote("\u200BRepaso Cap. 3\u200B\n"), "Repaso Cap. 3");
    assert.equal(normalizeSessionNote("x"), "x");
  });

  it("truncates safely above 280 UTF-16 units and trims any residual trailing edges", () => {
    const withTrailingSpacesAfterCut = "a".repeat(278) + "  " + "b".repeat(10);
    assert.equal(normalizeSessionNote(withTrailingSpacesAfterCut), "a".repeat(278));

    const withTrailingZwsAndNewline = "a".repeat(277) + "\n\u200B " + "b".repeat(10);
    assert.equal(normalizeSessionNote(withTrailingZwsAndNewline), "a".repeat(277));

    const emojiAtBoundary = "a".repeat(279) + "😀" + "fin";
    const normalizedEmoji = normalizeSessionNote(emojiAtBoundary);
    assert.equal(normalizedEmoji.length, 279);
    assert.equal(normalizedEmoji, "a".repeat(279));

    const emojiThenSpaces = "a".repeat(277) + "  " + "😀" + "fin";
    assert.equal(normalizeSessionNote(emojiThenSpaces), "a".repeat(277));
  });

  it("supports custom maxLen and returns null if truncated text becomes empty after edge trim", () => {
    assert.equal(normalizeSessionNote("a".repeat(5) + "   " + "b", 6), "a".repeat(5));
    assert.equal(normalizeSessionNote("hola mundo", 4), "hola");
    assert.equal(normalizeSessionNote("hola", 0), null);
  });
});

describe("getNoteCounterState", () => {
  it("reports normal state for 0 to 249 characters without label", () => {
    assert.deepEqual(getNoteCounterState(""), { count: 0, status: "normal", label: "" });
    assert.deepEqual(getNoteCounterState("a"), { count: 1, status: "normal", label: "" });
    assert.deepEqual(getNoteCounterState("a".repeat(249)), {
      count: 249,
      status: "normal",
      label: "",
    });
  });

  it("reports warning state for 250 to 279 characters with Spanish label", () => {
    assert.deepEqual(getNoteCounterState("a".repeat(250)), {
      count: 250,
      status: "warning",
      label: "Cerca del límite",
    });
    assert.deepEqual(getNoteCounterState("a".repeat(279)), {
      count: 279,
      status: "warning",
      label: "Cerca del límite",
    });
  });

  it("reports limit state at 280 and overflow state above 280", () => {
    assert.deepEqual(getNoteCounterState("a".repeat(280)), {
      count: 280,
      status: "limit",
      label: "Límite alcanzado",
    });
    assert.deepEqual(getNoteCounterState("a".repeat(281)), {
      count: 281,
      status: "overflow",
      label: "Límite alcanzado",
    });
  });

  it("counts CRLF and CR as single LF units without trimming leading/trailing spaces", () => {
    const crlfSample = "  a\r\nb\rc\n  "; // unified: "  a\nb\nc\n  " => 10 UTF-16 units
    assert.deepEqual(getNoteCounterState(crlfSample), {
      count: 10,
      status: "normal",
      label: "",
    });

    const boundaryWithCrlf = "a".repeat(278) + "\r\n" + "b"; // unified length = 280
    assert.deepEqual(getNoteCounterState(boundaryWithCrlf), {
      count: 280,
      status: "limit",
      label: "Límite alcanzado",
    });

    const overflowWithCrlf = "a".repeat(279) + "\r\n" + "b"; // unified length = 281
    assert.deepEqual(getNoteCounterState(overflowWithCrlf), {
      count: 281,
      status: "overflow",
      label: "Límite alcanzado",
    });
  });

  it("treats non-string inputs as count 0 normal state", () => {
    assert.deepEqual(getNoteCounterState(null), { count: 0, status: "normal", label: "" });
    assert.deepEqual(getNoteCounterState(undefined), { count: 0, status: "normal", label: "" });
  });
});

describe("getCalendarDaysBetween", () => {
  it("counts exact calendar days for 0, 29, 30, 45, and 400 days", () => {
    assert.equal(getCalendarDaysBetween("2026-04-10", "2026-04-10"), 0);
    assert.equal(getCalendarDaysBetween("2026-03-12", "2026-04-10"), 29);
    assert.equal(getCalendarDaysBetween("2026-03-11", "2026-04-10"), 30);
    assert.equal(getCalendarDaysBetween("2026-02-24", "2026-04-10"), 45);
    assert.equal(getCalendarDaysBetween("2025-03-06", "2026-04-10"), 400);
  });

  it("returns negative days when fromIsoDate is in the future relative to toIsoDate", () => {
    assert.equal(getCalendarDaysBetween("2026-04-11", "2026-04-10"), -1);
    assert.equal(getCalendarDaysBetween("2026-05-10", "2026-04-10"), -30);
  });

  it("handles year rollover accurately", () => {
    assert.equal(getCalendarDaysBetween("2025-12-15", "2026-01-14"), 30);
    assert.equal(getCalendarDaysBetween("2025-12-31", "2026-01-01"), 1);
  });

  it("handles leap year vs non-leap year February transitions", () => {
    // 2024 is leap year: Jan 31 -> Mar 1 = 29 (Feb) + 1 = 30 days
    assert.equal(getCalendarDaysBetween("2024-01-31", "2024-03-01"), 30);
    // 2025 is non-leap year: Jan 31 -> Mar 1 = 28 (Feb) + 1 = 29 days
    assert.equal(getCalendarDaysBetween("2025-01-31", "2025-03-01"), 29);
  });

  it("stays exact across spring and autumn DST transitions (last Sunday of March and October)", () => {
    assert.equal(getCalendarDaysBetween("2026-03-28", "2026-03-30"), 2);
    assert.equal(getCalendarDaysBetween("2026-02-27", "2026-03-29"), 30);
    assert.equal(getCalendarDaysBetween("2026-10-24", "2026-10-26"), 2);
    assert.equal(getCalendarDaysBetween("2026-09-25", "2026-10-25"), 30);
  });

  it("uses local date accurately when accessed at 00:30 local time", () => {
    const localAfterMidnight = obtenerFechaLocal(new Date(2026, 3, 10, 0, 30, 0));
    assert.equal(localAfterMidnight, "2026-04-10");
    assert.equal(getCalendarDaysBetween("2026-03-11", localAfterMidnight), 30);
    assert.equal(getCalendarDaysBetween("2026-03-12", localAfterMidnight), 29);
  });

  it("returns null for corrupt or non strict YYYY-MM-DD dates", () => {
    const invalidDates = [
      "",
      null,
      undefined,
      "2026-2-5",
      "2026-02-31",
      "2025-02-29",
      "2026/04/10",
      "10-04-2026",
      "2026-04-10T00:00:00Z",
      12345,
    ];
    for (const invalid of invalidDates) {
      assert.equal(getCalendarDaysBetween(invalid, "2026-04-10"), null);
      assert.equal(getCalendarDaysBetween("2026-04-10", invalid), null);
    }
  });
});

describe("normalizeCleanupPreference", () => {
  it("defaults missing key (null) to enabled", () => {
    assert.equal(normalizeCleanupPreference(null), "enabled");
  });

  it("maps exact string values 'true' and 'false'", () => {
    assert.equal(normalizeCleanupPreference("true"), "enabled");
    assert.equal(normalizeCleanupPreference("false"), "disabled");
  });

  it("returns corrupt (fail-safe) for any unexpected or non-string value", () => {
    const corruptValues = ["", "1", "0", "yes", "si", " true ", "false ", "TRUE", "FALSE", true, false, undefined, {}, [], 1];
    for (const value of corruptValues) {
      assert.equal(
        normalizeCleanupPreference(value),
        "corrupt",
        `Expected ${String(value)} (${typeof value}) -> "corrupt"`
      );
    }
  });
});

describe("shouldClearNotes", () => {
  it("returns true only when enabled and elapsed local calendar days >= 30", () => {
    assert.equal(shouldClearNotes("2026-03-11", "enabled", "2026-04-10"), true); // 30
    assert.equal(shouldClearNotes("2026-02-24", "enabled", "2026-04-10"), true); // 45
    assert.equal(shouldClearNotes("2025-03-06", "enabled", "2026-04-10"), true); // 400
    assert.equal(shouldClearNotes("2024-01-31", "enabled", "2024-03-01"), true); // leap 30
  });

  it("returns false for 0 to 29 days, first visit null, corrupt, or future dates", () => {
    assert.equal(shouldClearNotes("2026-04-10", "enabled", "2026-04-10"), false); // 0
    assert.equal(shouldClearNotes("2026-03-12", "enabled", "2026-04-10"), false); // 29
    assert.equal(shouldClearNotes("2025-01-31", "enabled", "2025-03-01"), false); // non-leap 29
    assert.equal(shouldClearNotes(null, "enabled", "2026-04-10"), false);
    assert.equal(shouldClearNotes("2026-2-5", "enabled", "2026-04-10"), false);
    assert.equal(shouldClearNotes("2026-02-31", "enabled", "2026-04-10"), false);
    assert.equal(shouldClearNotes("2026-04-11", "enabled", "2026-04-10"), false); // future
    assert.equal(shouldClearNotes("2026-01-01", "enabled", "bad-date"), false);
  });

  it("never clears when preference is disabled or corrupt (fail-safe)", () => {
    assert.equal(shouldClearNotes("2025-01-01", "disabled", "2026-04-10"), false);
    assert.equal(shouldClearNotes("2025-01-01", "corrupt", "2026-04-10"), false);
    assert.equal(shouldClearNotes("2025-01-01", undefined, "2026-04-10"), false);
    assert.equal(shouldClearNotes("2025-01-01", true, "2026-04-10"), false);
  });
});

describe("clearSessionNotes", () => {
  it("handles non-array inputs safely", () => {
    assert.deepEqual(clearSessionNotes(null, "2026-04-10"), {
      sessions: [],
      removedCount: 0,
      changed: false,
    });
    assert.deepEqual(clearSessionNotes("bad", "2026-04-10"), {
      sessions: [],
      removedCount: 0,
      changed: false,
    });
  });

  it("removes note and nota without mutating input and counts only valid non-future sessions with valid notes", () => {
    const validWithNote = { date: "2026-03-01", topic: "JS", minutes: 30, note: "Cap. 1" };
    const validWithLegacyNota = { fecha: "2026-03-02", tema: "CSS", minutos: 20, nota: "Flexbox" };
    const validWithBoth = { date: "2026-03-03", topic: "HTML", minutes: 15, note: "A11y", nota: "Vieja" };
    const validWithoutNote = { date: "2026-03-04", topic: "DOM", minutes: 25 };
    const validWithEmptyNote = { date: "2026-03-05", topic: "Tests", minutes: 40, note: "  \u200B\n " };
    const validWithCorruptNote = { date: "2026-03-06", topic: "Git", minutes: 10, nota: 123 };
    const futureWithNote = { date: "2026-04-11", topic: "Futuro", minutes: 50, note: "Plan" };
    const invalidSessionWithNote = { date: "2026-03-07", topic: "", minutes: -5, note: "Rota" };
    const nullEntry = null;
    const arrayEntry = ["no-objeto"];

    const input = [
      validWithNote,
      validWithLegacyNota,
      validWithBoth,
      validWithoutNote,
      validWithEmptyNote,
      validWithCorruptNote,
      futureWithNote,
      invalidSessionWithNote,
      nullEntry,
      arrayEntry,
    ];
    const snapshot = structuredClone(input);

    const result = clearSessionNotes(input, "2026-04-10");

    // Input must remain completely unmutated
    assert.deepEqual(input, snapshot);
    assert.equal(result.changed, true);
    // Only the first 3 are valid non-future sessions with a valid non-empty note
    assert.equal(result.removedCount, 3);
    assert.equal(result.sessions.length, input.length);

    for (let i = 0; i < result.sessions.length; i += 1) {
      const entry = result.sessions[i];
      if (entry && typeof entry === "object" && !Array.isArray(entry)) {
        assert.equal(Object.prototype.hasOwnProperty.call(entry, "note"), false);
        assert.equal(Object.prototype.hasOwnProperty.call(entry, "nota"), false);
      }
    }

    assert.deepEqual(result.sessions[0], { date: "2026-03-01", topic: "JS", minutes: 30 });
    assert.deepEqual(result.sessions[1], { fecha: "2026-03-02", tema: "CSS", minutos: 20 });
    assert.deepEqual(result.sessions[2], { date: "2026-03-03", topic: "HTML", minutes: 15 });
    assert.deepEqual(result.sessions[3], validWithoutNote);
    assert.deepEqual(result.sessions[6], { date: "2026-04-11", topic: "Futuro", minutes: 50 });
    assert.deepEqual(result.sessions[7], { date: "2026-03-07", topic: "", minutes: -5 });
    assert.equal(result.sessions[8], null);
    assert.deepEqual(result.sessions[9], ["no-objeto"]);
  });

  it("reports changed=false and removedCount=0 when no session has note or nota properties", () => {
    const input = [
      { date: "2026-03-01", topic: "JS", minutes: 30 },
      { fecha: "2026-03-02", tema: "CSS", minutos: 20 },
    ];
    const result = clearSessionNotes(input, "2026-04-10");
    assert.equal(result.changed, false);
    assert.equal(result.removedCount, 0);
    assert.deepEqual(result.sessions, input);
    assert.notEqual(result.sessions, input);
  });

  it("reports changed=true and removedCount=0 when only empty or corrupt note properties exist", () => {
    const input = [
      { date: "2026-03-01", topic: "JS", minutes: 30, note: "   " },
      { date: "2026-03-02", topic: "CSS", minutes: 20, nota: false },
    ];
    const result = clearSessionNotes(input, "2026-04-10");
    assert.equal(result.changed, true);
    assert.equal(result.removedCount, 0);
    assert.deepEqual(result.sessions, [
      { date: "2026-03-01", topic: "JS", minutes: 30 },
      { date: "2026-03-02", topic: "CSS", minutes: 20 },
    ]);
  });
});

describe("formatCleanupNotice", () => {
  it("returns exact Spanish singular/plural notices and empty string for zero or negative", () => {
    assert.equal(formatCleanupNotice(0), "");
    assert.equal(formatCleanupNotice(-3), "");
    assert.equal(
      formatCleanupNotice(1),
      "Se ha eliminado 1 nota tras 30 o más días sin entrar."
    );
    assert.equal(
      formatCleanupNotice(2),
      "Se han eliminado 2 notas tras 30 o más días sin entrar."
    );
    assert.equal(
      formatCleanupNotice(15),
      "Se han eliminado 15 notas tras 30 o más días sin entrar."
    );
  });
});

describe("buildSessionNoteKey", () => {
  it("generates deterministic keys distinguishing occurrence and content", () => {
    const base = { date: "2026-04-10", topic: "JS", minutes: 30, note: "Closures" };
    const key1 = buildSessionNoteKey(base, 1);
    const key2 = buildSessionNoteKey(base, 2);
    assert.equal(key1, buildSessionNoteKey({ ...base }, 1));
    assert.notEqual(key1, key2);
    assert.notEqual(key1, buildSessionNoteKey({ ...base, note: "Promises" }, 1));
    assert.equal(
      buildSessionNoteKey({ date: "2026-04-10", topic: "JS", minutes: 30 }, 1),
      "2026-04-10|JS|30||1"
    );
  });
});

describe("normalizarSesion (note / nota compatibility)", () => {
  it("omits the note property when no valid note is present", () => {
    const raw = { date: "2026-04-10", topic: " JS ", minutes: 30 };
    const result = normalizarSesion(raw);
    assert.deepEqual(result, { date: "2026-04-10", topic: "JS", minutes: 30 });
    assert.equal(Object.prototype.hasOwnProperty.call(result, "note"), false);
  });

  it("keeps normalized note and supports legacy Spanish nota alias", () => {
    assert.deepEqual(
      normalizarSesion({ date: "2026-04-10", topic: "JS", minutes: 30, note: "  Hola\r\nMundo  " }),
      { date: "2026-04-10", topic: "JS", minutes: 30, note: "Hola\nMundo" }
    );
    assert.deepEqual(
      normalizarSesion({ fecha: "2026-04-10", tema: "CSS", minutos: 25, nota: "\u200BGrid\u200B" }),
      { date: "2026-04-10", topic: "CSS", minutes: 25, note: "Grid" }
    );
  });

  it("prefers valid note over nota and falls back to nota when note is missing, empty, or invalid", () => {
    const bothValid = { date: "2026-04-10", topic: "JS", minutes: 30, note: "Principal", nota: "Alias" };
    assert.equal(normalizarSesion(bothValid).note, "Principal");

    const emptyNote = { date: "2026-04-10", topic: "JS", minutes: 30, note: "  \u200B\n ", nota: "Recuperada" };
    assert.equal(normalizarSesion(emptyNote).note, "Recuperada");

    const invalidNote = { date: "2026-04-10", topic: "JS", minutes: 30, note: 999, nota: "Recuperada" };
    assert.equal(normalizarSesion(invalidNote).note, "Recuperada");

    const bothInvalid = { date: "2026-04-10", topic: "JS", minutes: 30, note: [], nota: "\u200B" };
    const normalizedBothInvalid = normalizarSesion(bothInvalid);
    assert.deepEqual(normalizedBothInvalid, { date: "2026-04-10", topic: "JS", minutes: 30 });
    assert.equal(Object.prototype.hasOwnProperty.call(normalizedBothInvalid, "note"), false);
  });

  it("safely truncates inherited notes over 280 UTF-16 units without mutating the original object", () => {
    const raw = {
      date: "2026-04-10",
      topic: "Unicode",
      minutes: 15,
      note: "a".repeat(279) + "😀" + "extra",
    };
    const snapshot = structuredClone(raw);
    const result = normalizarSesion(raw);
    assert.deepEqual(raw, snapshot);
    assert.equal(result.note.length, 279);
    assert.equal(result.note, "a".repeat(279));
  });

  it("preserves all existing date, topic, and minutes validations", () => {
    assert.equal(normalizarSesion(null), null);
    assert.equal(normalizarSesion({ date: "", topic: "JS", minutes: 10, note: "Ok" }), null);
    assert.equal(normalizarSesion({ date: "2026-04-10", topic: "   ", minutes: 10, note: "Ok" }), null);
    assert.equal(normalizarSesion({ date: "2026-04-10", topic: "JS", minutes: 0, note: "Ok" }), null);
    assert.equal(normalizarSesion({ date: "2026-04-10", topic: "JS", minutes: -5, note: "Ok" }), null);
    assert.equal(normalizarSesion({ date: "2026-04-10", topic: "JS", minutes: true, note: "Ok" }), null);
  });
});
