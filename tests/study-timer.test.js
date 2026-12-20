const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  TIMER_STORAGE_KEY,
  TIMER_STORAGE_VERSION,
  TIMER_DEFAULT_MODE,
  TIMER_DEFAULT_TITLE,
  TIMER_MIN_SAVE_SECONDS,
  MAX_STOPWATCH_SECONDS,
  MAX_STOPWATCH_MS,
  MAX_TIMER_MINUTES,
  TIMER_DEFAULT_SETTINGS,
  TIMER_PRESETS,
  TIMER_LIMITS,
  TIMER_SETTING_ERRORS,
  TIMER_DISCARDED_SHORT_TEXT,
  TIMER_QUEUED_SETTINGS_TEXT,
  TIMER_CAP_REACHED_TEXT,
  TIMER_CONFIRM_SWITCH_MODE_TEXT,
  TIMER_CONFIRM_RESET_TEXT,
  TIMER_AUDIO_BLOCKED_TEXT,
  TIMER_NOTIFICATION_UNAVAILABLE_TEXT,
  TIMER_NOTIFICATION_DENIED_TEXT,
  TIMER_NOTIFICATION_DISMISSED_TEXT,
  TIMER_STORAGE_WRITE_ERROR_TEXT,
  SESSION_SAVE_DEGRADED_ERROR,
  FORM_DATE_OR_MINUTES_ERRORS,
  createDefaultTimerState,
  parseTimerSettingField,
  getActiveTimerPresetId,
  sanitizeTimerSettings,
  sanitizeTimerState,
  computeElapsedMs,
  getTimerDisplayMs,
  formatTimerClock,
  getDisplaySecondsForTimer,
  calculateSessionMinutesFromElapsedMs,
  getLocalIsoDateFromTimestamp,
  advancePomodoroCycle,
  applyTimerSettingsChange,
  isFormDateOrMinutesError,
  getTimerCollapsedLabel,
  getTimerDocumentTitle,
  formatTimerCompletionNotice,
  resolveTimerCompletion,
  shouldConfirmModeSwitch,
  shouldConfirmReset,
  getTimerNotificationContent,
  getTimerAudioPattern,
} = require("../app.js");

describe("study timer constants", () => {
  it("defines storage, timing, limits, and exact Spanish copy constants", () => {
    assert.equal(TIMER_STORAGE_KEY, "diario-estudio-temporizador");
    assert.equal(TIMER_STORAGE_VERSION, 1);
    assert.equal(TIMER_DEFAULT_MODE, "pomodoro");
    assert.equal(TIMER_DEFAULT_TITLE, "Diario de Estudio");
    assert.equal(TIMER_MIN_SAVE_SECONDS, 30);
    assert.equal(MAX_STOPWATCH_SECONDS, 24 * 3600);
    assert.equal(MAX_STOPWATCH_MS, MAX_STOPWATCH_SECONDS * 1000);
    assert.equal(MAX_TIMER_MINUTES, 1440);

    assert.deepEqual(TIMER_DEFAULT_SETTINGS, {
      studyMinutes: 25,
      includeBreaks: true,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      roundsBeforeLongBreak: 4,
    });

    assert.deepEqual(TIMER_PRESETS, [
      {
        id: "25-5",
        label: "25 / 5",
        studyMinutes: 25,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        roundsBeforeLongBreak: 4,
        includeBreaks: true,
      },
      {
        id: "50-10",
        label: "50 / 10",
        studyMinutes: 50,
        shortBreakMinutes: 10,
        longBreakMinutes: 20,
        roundsBeforeLongBreak: 4,
        includeBreaks: true,
      },
      {
        id: "15-3",
        label: "15 / 3",
        studyMinutes: 15,
        shortBreakMinutes: 3,
        longBreakMinutes: 10,
        roundsBeforeLongBreak: 4,
        includeBreaks: true,
      },
    ]);

    assert.deepEqual(TIMER_LIMITS, {
      studyMinutes: { min: 1, max: 180 },
      shortBreakMinutes: { min: 1, max: 60 },
      longBreakMinutes: { min: 1, max: 60 },
      roundsBeforeLongBreak: { min: 1, max: 12 },
    });

    assert.deepEqual(TIMER_SETTING_ERRORS, {
      studyMinutes:
        "La duración de estudio debe ser un entero entre 1 y 180 minutos.",
      shortBreakMinutes:
        "El descanso corto debe ser un entero entre 1 y 60 minutos.",
      longBreakMinutes:
        "El descanso largo debe ser un entero entre 1 y 60 minutos.",
      roundsBeforeLongBreak: "Las rondas deben ser un entero entre 1 y 12.",
    });

    assert.equal(
      TIMER_DISCARDED_SHORT_TEXT,
      "Tiempo menor de 30 s: sesión descartada."
    );
    assert.equal(
      TIMER_QUEUED_SETTINGS_TEXT,
      "Cambios aplicados al próximo bloque."
    );
    assert.equal(
      TIMER_CAP_REACHED_TEXT,
      "Se alcanzó el límite máximo de 24 h (1440 min). Pulsa Detener y usar para pasarlo al formulario o Reiniciar para descartar."
    );
    assert.equal(
      TIMER_CONFIRM_SWITCH_MODE_TEXT,
      "Hay un temporizador activo o pendiente. ¿Cambiar de modo y descartar el estado actual?"
    );
    assert.equal(
      TIMER_CONFIRM_RESET_TEXT,
      "¿Reiniciar y descartar el tiempo actual?"
    );
    assert.equal(
      TIMER_AUDIO_BLOCKED_TEXT,
      "El navegador bloqueó el sonido automático. Pulsa en la página para activarlo."
    );
    assert.equal(
      TIMER_NOTIFICATION_UNAVAILABLE_TEXT,
      "Las notificaciones del navegador no están disponibles en este entorno o al abrir la página como archivo local. Seguirás viendo el aviso visual, el título de la pestaña y el sonido si lo activas."
    );
    assert.equal(
      TIMER_NOTIFICATION_DENIED_TEXT,
      "Permiso de notificaciones denegado. Puedes activarlo en la configuración del navegador."
    );
    assert.equal(
      TIMER_NOTIFICATION_DISMISSED_TEXT,
      "No se concedió permiso para las notificaciones."
    );
    assert.equal(
      TIMER_STORAGE_WRITE_ERROR_TEXT,
      "No se pudo guardar el estado del temporizador en este navegador; funcionará mientras la pestaña esté abierta."
    );
    assert.equal(
      SESSION_SAVE_DEGRADED_ERROR,
      "No se pudieron leer las sesiones guardadas. El guardado está desactivado para proteger tus datos."
    );

    assert.ok(Array.isArray(FORM_DATE_OR_MINUTES_ERRORS));
    for (const message of [
      "Introduce una fecha.",
      "Usa el formato DD/MM/AAAA con una fecha válida.",
      "Introduce una fecha válida a partir del año 1900.",
      "La fecha no puede ser futura.",
      "Introduce un número de minutos mayor que 0.",
      "Introduce un número de minutos de al menos 0.01 (usa punto para decimales).",
    ]) {
      assert.ok(
        FORM_DATE_OR_MINUTES_ERRORS.includes(message),
        `Missing form error message: ${message}`
      );
    }
  });
});

describe("createDefaultTimerState", () => {
  it("returns the exact initial state with independent settings copy", () => {
    const state = createDefaultTimerState();
    assert.deepEqual(state, {
      version: 1,
      mode: "pomodoro",
      phase: "study",
      round: 1,
      status: "idle",
      settings: {
        studyMinutes: 25,
        includeBreaks: true,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        roundsBeforeLongBreak: 4,
      },
      queuedSettings: null,
      soundEnabled: false,
      notificationsEnabled: false,
      accumulatedMs: 0,
      startedAtMs: null,
      targetDurationMs: 25 * 60 * 1000,
      pendingNotice: null,
      pendingNoticeText: "",
      alertFired: false,
      unsavedTransferMinutes: null,
    });

    state.settings.studyMinutes = 99;
    assert.equal(createDefaultTimerState().settings.studyMinutes, 25);
  });
});

describe("parseTimerSettingField", () => {
  it("trims whitespace, normalizes leading zeros, and accepts exact min/max boundaries", () => {
    const cases = [
      ["studyMinutes", "1", 1],
      ["studyMinutes", "180", 180],
      ["studyMinutes", "0025", 25],
      ["studyMinutes", " 05 ", 5],
      ["shortBreakMinutes", "1", 1],
      ["shortBreakMinutes", "60", 60],
      ["shortBreakMinutes", " 05 ", 5],
      ["longBreakMinutes", "1", 1],
      ["longBreakMinutes", "60", 60],
      ["longBreakMinutes", "0015", 15],
      ["roundsBeforeLongBreak", "1", 1],
      ["roundsBeforeLongBreak", "12", 12],
      ["roundsBeforeLongBreak", "\t04\n", 4],
    ];

    for (const [fieldKey, rawValue, expected] of cases) {
      assert.deepEqual(parseTimerSettingField(fieldKey, rawValue), {
        ok: true,
        value: expected,
        error: "",
      });
    }
  });

  it("rejects out-of-range, empty, negative, decimal, scientific notation, and non-numeric values", () => {
    const invalidByField = [
      ["studyMinutes", ["0", "00", "181", "999", "-1", "+25", "25.5", "25,5", "25.0", "1e2", "1E2", "", "   ", "abc", "25 min", "9".repeat(500), null, undefined, 25]],
      ["shortBreakMinutes", ["0", "61", "-5", "5.5", "5,0", "1e1", "", "   ", "cinco", null, 5]],
      ["longBreakMinutes", ["0", "61", "-15", "15.2", "15,2", "1e1", "", "   ", "quince", undefined, 15]],
      ["roundsBeforeLongBreak", ["0", "13", "-4", "4.0", "4,5", "1e1", "", "   ", "cuatro", {}, []]],
    ];

    for (const [fieldKey, values] of invalidByField) {
      for (const rawValue of values) {
        assert.deepEqual(
          parseTimerSettingField(fieldKey, rawValue),
          {
            ok: false,
            value: null,
            error: TIMER_SETTING_ERRORS[fieldKey],
          },
          `Expected ${fieldKey} to reject ${String(rawValue)}`
        );
      }
    }
  });

  it("rejects unknown or prototype property field keys safely", () => {
    for (const key of ["unknown", "__proto__", "constructor", "toString", "hasOwnProperty"]) {
      assert.deepEqual(parseTimerSettingField(key, "10"), {
        ok: false,
        value: null,
        error: "",
      });
    }
  });
});

describe("getActiveTimerPresetId", () => {
  it("returns the preset id only for exact matches with includeBreaks === true", () => {
    assert.equal(
      getActiveTimerPresetId({
        studyMinutes: 25,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        roundsBeforeLongBreak: 4,
        includeBreaks: true,
      }),
      "25-5"
    );
    assert.equal(
      getActiveTimerPresetId({
        studyMinutes: 50,
        shortBreakMinutes: 10,
        longBreakMinutes: 20,
        roundsBeforeLongBreak: 4,
        includeBreaks: true,
      }),
      "50-10"
    );
    assert.equal(
      getActiveTimerPresetId({
        studyMinutes: 15,
        shortBreakMinutes: 3,
        longBreakMinutes: 10,
        roundsBeforeLongBreak: 4,
        includeBreaks: true,
      }),
      "15-3"
    );
  });

  it("returns null when includeBreaks is false, any field differs, or input is invalid", () => {
    assert.equal(
      getActiveTimerPresetId({
        studyMinutes: 25,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        roundsBeforeLongBreak: 4,
        includeBreaks: false,
      }),
      null
    );
    assert.equal(
      getActiveTimerPresetId({
        studyMinutes: 25,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        roundsBeforeLongBreak: 3,
        includeBreaks: true,
      }),
      null
    );
    assert.equal(
      getActiveTimerPresetId({
        studyMinutes: 25,
        shortBreakMinutes: 6,
        longBreakMinutes: 15,
        roundsBeforeLongBreak: 4,
        includeBreaks: true,
      }),
      null
    );
    assert.equal(
      getActiveTimerPresetId({
        studyMinutes: 25,
        shortBreakMinutes: 5,
        longBreakMinutes: 14,
        roundsBeforeLongBreak: 4,
        includeBreaks: true,
      }),
      null
    );
    assert.equal(
      getActiveTimerPresetId({
        studyMinutes: 30,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        roundsBeforeLongBreak: 4,
        includeBreaks: true,
      }),
      null
    );
    assert.equal(getActiveTimerPresetId(null), null);
    assert.equal(getActiveTimerPresetId(undefined), null);
    assert.equal(getActiveTimerPresetId([]), null);
  });
});

describe("sanitizeTimerSettings", () => {
  it("preserves valid fields and replaces only invalid ones with defaults", () => {
    assert.deepEqual(
      sanitizeTimerSettings({
        studyMinutes: 50,
        includeBreaks: false,
        shortBreakMinutes: 999,
        longBreakMinutes: "20",
        roundsBeforeLongBreak: 2.5,
      }),
      {
        studyMinutes: 50,
        includeBreaks: false,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        roundsBeforeLongBreak: 4,
      }
    );

    assert.deepEqual(sanitizeTimerSettings(null), TIMER_DEFAULT_SETTINGS);
    assert.deepEqual(sanitizeTimerSettings("invalid"), TIMER_DEFAULT_SETTINGS);
    assert.deepEqual(sanitizeTimerSettings([]), TIMER_DEFAULT_SETTINGS);
    assert.deepEqual(
      sanitizeTimerSettings({
        studyMinutes: 0,
        includeBreaks: "false",
        shortBreakMinutes: NaN,
        longBreakMinutes: Infinity,
        roundsBeforeLongBreak: 13,
      }),
      TIMER_DEFAULT_SETTINGS
    );
  });
});

describe("sanitizeTimerState", () => {
  it("returns default state without throwing for null, primitives, or arrays", () => {
    const expected = createDefaultTimerState();
    for (const raw of [null, undefined, 0, 42, "{}", true, []]) {
      assert.deepEqual(sanitizeTimerState(raw), expected);
    }
  });

  it("sanitizes corrupted fields individually while preserving valid state", () => {
    const sanitized = sanitizeTimerState({
      version: 99,
      mode: "pomodoro",
      phase: "short_break",
      round: 3,
      status: "paused",
      settings: {
        studyMinutes: 40,
        includeBreaks: true,
        shortBreakMinutes: 8,
        longBreakMinutes: 20,
        roundsBeforeLongBreak: 6,
      },
      queuedSettings: {
        studyMinutes: 50,
        includeBreaks: "yes",
        shortBreakMinutes: 10,
        longBreakMinutes: 0,
        roundsBeforeLongBreak: 4,
      },
      soundEnabled: "true",
      notificationsEnabled: 1,
      accumulatedMs: 120000,
      startedAtMs: 1700000000000,
      targetDurationMs: 8 * 60 * 1000,
      pendingNotice: "invalid_notice",
      pendingNoticeText: "Should be cleared",
      alertFired: "yes",
      unsavedTransferMinutes: 40,
    });

    assert.deepEqual(sanitized, {
      version: 1,
      mode: "pomodoro",
      phase: "short_break",
      round: 3,
      status: "paused",
      settings: {
        studyMinutes: 40,
        includeBreaks: true,
        shortBreakMinutes: 8,
        longBreakMinutes: 20,
        roundsBeforeLongBreak: 6,
      },
      queuedSettings: {
        studyMinutes: 50,
        includeBreaks: true,
        shortBreakMinutes: 10,
        longBreakMinutes: 15,
        roundsBeforeLongBreak: 4,
      },
      soundEnabled: false,
      notificationsEnabled: false,
      accumulatedMs: 120000,
      startedAtMs: null,
      targetDurationMs: 8 * 60 * 1000,
      pendingNotice: null,
      pendingNoticeText: "",
      alertFired: false,
      unsavedTransferMinutes: 40,
    });
  });

  it("fixes impossible mode, phase, round, running-without-startedAtMs, numeric, and transfer bounds", () => {
    const runningWithoutStartWithAccumulated = sanitizeTimerState({
      mode: "pomodoro",
      phase: "study",
      round: 0,
      status: "running",
      accumulatedMs: 45000,
      startedAtMs: null,
      unsavedTransferMinutes: 1441,
    });
    assert.equal(runningWithoutStartWithAccumulated.status, "paused");
    assert.equal(runningWithoutStartWithAccumulated.round, 1);
    assert.equal(runningWithoutStartWithAccumulated.startedAtMs, null);
    assert.equal(runningWithoutStartWithAccumulated.unsavedTransferMinutes, null);

    const runningWithoutStartZero = sanitizeTimerState({
      mode: "unknown_mode",
      phase: "unknown_phase",
      round: 99,
      status: "running",
      accumulatedMs: -500,
      startedAtMs: NaN,
      unsavedTransferMinutes: 0,
    });
    assert.equal(runningWithoutStartZero.mode, "pomodoro");
    assert.equal(runningWithoutStartZero.phase, "study");
    assert.equal(runningWithoutStartZero.round, 1);
    assert.equal(runningWithoutStartZero.status, "idle");
    assert.equal(runningWithoutStartZero.accumulatedMs, 0);
    assert.equal(runningWithoutStartZero.startedAtMs, null);
    assert.equal(runningWithoutStartZero.unsavedTransferMinutes, null);

    const stopwatchSanitized = sanitizeTimerState({
      mode: "stopwatch",
      phase: "long_break",
      status: "break_ready",
      accumulatedMs: 10000,
      startedAtMs: 5000,
      targetDurationMs: 123,
      soundEnabled: true,
      notificationsEnabled: true,
      unsavedTransferMinutes: 12.5,
    });
    assert.equal(stopwatchSanitized.mode, "stopwatch");
    assert.equal(stopwatchSanitized.phase, "study");
    assert.equal(stopwatchSanitized.status, "idle");
    assert.equal(stopwatchSanitized.accumulatedMs, 0);
    assert.equal(stopwatchSanitized.startedAtMs, null);
    assert.equal(stopwatchSanitized.targetDurationMs, MAX_STOPWATCH_MS);
    assert.equal(stopwatchSanitized.soundEnabled, true);
    assert.equal(stopwatchSanitized.notificationsEnabled, true);
    assert.equal(stopwatchSanitized.unsavedTransferMinutes, null);

    const stopwatchLimit = sanitizeTimerState({
      mode: "stopwatch",
      status: "limit_reached",
      accumulatedMs: MAX_STOPWATCH_MS + 50000,
      pendingNotice: "limit_reached",
      pendingNoticeText: TIMER_CAP_REACHED_TEXT,
      alertFired: true,
      unsavedTransferMinutes: 1440,
    });
    assert.equal(stopwatchLimit.status, "limit_reached");
    assert.equal(stopwatchLimit.accumulatedMs, MAX_STOPWATCH_MS);
    assert.equal(stopwatchLimit.targetDurationMs, MAX_STOPWATCH_MS);
    assert.equal(stopwatchLimit.pendingNotice, "limit_reached");
    assert.equal(stopwatchLimit.pendingNoticeText, TIMER_CAP_REACHED_TEXT);
    assert.equal(stopwatchLimit.alertFired, true);
    assert.equal(stopwatchLimit.unsavedTransferMinutes, 1440);

    const pomodoroInvalidLimit = sanitizeTimerState({
      mode: "pomodoro",
      phase: "study",
      status: "limit_reached",
      targetDurationMs: -100,
    });
    assert.equal(pomodoroInvalidLimit.status, "idle");
    assert.equal(pomodoroInvalidLimit.targetDurationMs, 25 * 60 * 1000);

    const pomodoroIdleBreak = sanitizeTimerState({
      mode: "pomodoro",
      phase: "short_break",
      status: "idle",
    });
    assert.equal(pomodoroIdleBreak.phase, "study");
    assert.equal(pomodoroIdleBreak.targetDurationMs, 25 * 60 * 1000);

    const pomodoroBreakReadyStudy = sanitizeTimerState({
      mode: "pomodoro",
      phase: "study",
      status: "break_ready",
    });
    assert.equal(pomodoroBreakReadyStudy.status, "idle");

    const validBreakReady = sanitizeTimerState({
      mode: "pomodoro",
      phase: "long_break",
      round: 4,
      status: "break_ready",
      settings: {
        studyMinutes: 25,
        includeBreaks: true,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        roundsBeforeLongBreak: 4,
      },
      targetDurationMs: 12345,
    });
    assert.equal(validBreakReady.status, "break_ready");
    assert.equal(validBreakReady.phase, "long_break");
    assert.equal(validBreakReady.targetDurationMs, 15 * 60 * 1000);

    const lowerRoundsPreserved = sanitizeTimerState({
      mode: "pomodoro",
      phase: "study",
      round: 3,
      status: "running",
      accumulatedMs: 1000,
      startedAtMs: 1700000000000,
      settings: {
        studyMinutes: 25,
        includeBreaks: true,
        shortBreakMinutes: 5,
        longBreakMinutes: 15,
        roundsBeforeLongBreak: 2,
      },
      targetDurationMs: 25 * 60 * 1000,
    });
    assert.equal(lowerRoundsPreserved.round, 3);
    assert.equal(lowerRoundsPreserved.status, "running");
    assert.equal(lowerRoundsPreserved.startedAtMs, 1700000000000);
  });

  it("bounds pendingNoticeText length and rejects non-finite numbers", () => {
    const sanitized = sanitizeTimerState({
      mode: "pomodoro",
      phase: "study",
      status: "idle",
      pendingNotice: "study_finished",
      pendingNoticeText: "x".repeat(500),
      accumulatedMs: Infinity,
      targetDurationMs: NaN,
      unsavedTransferMinutes: -5,
    });
    assert.equal(sanitized.pendingNotice, "study_finished");
    assert.equal(sanitized.pendingNoticeText.length, 300);
    assert.equal(sanitized.accumulatedMs, 0);
    assert.equal(sanitized.targetDurationMs, 25 * 60 * 1000);
    assert.equal(sanitized.unsavedTransferMinutes, null);
  });
});

describe("computeElapsedMs", () => {
  it("computes real elapsed time across multiple pause/resume cycles without counting paused time", () => {
    const start = new Date(2026, 3, 10, 10, 0, 0, 0).getTime();

    // First active segment: 2 min 10 s (130 s)
    let state = {
      ...createDefaultTimerState(),
      mode: "stopwatch",
      status: "running",
      accumulatedMs: 0,
      startedAtMs: start,
      targetDurationMs: MAX_STOPWATCH_MS,
    };
    const pause1 = start + 130000;
    assert.equal(computeElapsedMs(state, pause1), 130000);

    // Pause for 5 minutes: elapsed stays fixed at 130 s
    state = {
      ...state,
      status: "paused",
      accumulatedMs: 130000,
      startedAtMs: null,
    };
    const resume1 = pause1 + 5 * 60000;
    assert.equal(computeElapsedMs(state, resume1), 130000);

    // Second active segment: 3 min 30 s (210 s) -> total 340 s (05:40)
    state = {
      ...state,
      status: "running",
      startedAtMs: resume1,
    };
    const pause2 = resume1 + 210000;
    assert.equal(computeElapsedMs(state, pause2), 340000);

    // Pause again and resume for 15 s -> total 355 s
    state = {
      ...state,
      status: "paused",
      accumulatedMs: 340000,
      startedAtMs: null,
    };
    const resume2 = pause2 + 60000;
    assert.equal(computeElapsedMs(state, resume2), 340000);

    state = {
      ...state,
      status: "running",
      startedAtMs: resume2,
    };
    assert.equal(computeElapsedMs(state, resume2 + 15000), 355000);
  });

  it("clamps negative segment delta to 0 when the system clock moves backwards", () => {
    const start = 1700000100000;
    const state = {
      ...createDefaultTimerState(),
      status: "running",
      accumulatedMs: 45000,
      startedAtMs: start,
    };
    assert.equal(computeElapsedMs(state, start - 120000), 45000);
  });

  it("returns MAX_STOPWATCH_MS in limit_reached and accumulatedMs in idle/break_ready", () => {
    const limitState = {
      ...createDefaultTimerState(),
      mode: "stopwatch",
      status: "limit_reached",
      accumulatedMs: MAX_STOPWATCH_MS,
      targetDurationMs: MAX_STOPWATCH_MS,
    };
    assert.equal(computeElapsedMs(limitState, 1700000999000), MAX_STOPWATCH_MS);

    const idleState = {
      ...createDefaultTimerState(),
      status: "idle",
      accumulatedMs: 0,
      startedAtMs: 1700000000000,
    };
    assert.equal(computeElapsedMs(idleState, 1700000050000), 0);
  });
});

describe("getTimerDisplayMs, formatTimerClock, and getDisplaySecondsForTimer", () => {
  it("formats MM:SS under 60 minutes and H:MM:SS from 1 hour up to 24:00:00", () => {
    assert.equal(formatTimerClock(0), "00:00");
    assert.equal(formatTimerClock(-5), "00:00");
    assert.equal(formatTimerClock(309), "05:09");
    assert.equal(formatTimerClock(1500), "25:00");
    assert.equal(formatTimerClock(3599), "59:59");
    assert.equal(formatTimerClock(3600), "1:00:00");
    assert.equal(formatTimerClock(3661), "1:01:01");
    assert.equal(formatTimerClock(MAX_STOPWATCH_SECONDS), "24:00:00");
  });

  it("floors stopwatch display seconds and caps display ms at MAX_STOPWATCH_MS", () => {
    const start = 1700000000000;
    const state = {
      ...createDefaultTimerState(),
      mode: "stopwatch",
      status: "running",
      accumulatedMs: 0,
      startedAtMs: start,
      targetDurationMs: MAX_STOPWATCH_MS,
    };

    assert.equal(getTimerDisplayMs(state, start + 29900), 29900);
    assert.equal(getDisplaySecondsForTimer(state, start + 29900), 29);
    assert.equal(
      formatTimerClock(getDisplaySecondsForTimer(state, start + 29900)),
      "00:29"
    );

    assert.equal(getTimerDisplayMs(state, start + MAX_STOPWATCH_MS + 5000), MAX_STOPWATCH_MS);
    assert.equal(
      getDisplaySecondsForTimer(state, start + MAX_STOPWATCH_MS + 5000),
      MAX_STOPWATCH_SECONDS
    );
    assert.equal(
      formatTimerClock(
        getDisplaySecondsForTimer(state, start + MAX_STOPWATCH_MS + 5000)
      ),
      "24:00:00"
    );
  });

  it("ceils Pomodoro countdown seconds so 00:00 only shows when remaining reaches 0", () => {
    const start = 1700000000000;
    const state = {
      ...createDefaultTimerState(),
      mode: "pomodoro",
      phase: "study",
      status: "running",
      accumulatedMs: 0,
      startedAtMs: start,
      targetDurationMs: 60000,
    };

    assert.equal(getTimerDisplayMs(state, start + 59100), 900);
    assert.equal(getDisplaySecondsForTimer(state, start + 59100), 1);
    assert.equal(
      formatTimerClock(getDisplaySecondsForTimer(state, start + 59100)),
      "00:01"
    );

    assert.equal(getTimerDisplayMs(state, start + 59999), 1);
    assert.equal(getDisplaySecondsForTimer(state, start + 59999), 1);

    assert.equal(getTimerDisplayMs(state, start + 60000), 0);
    assert.equal(getDisplaySecondsForTimer(state, start + 60000), 0);
    assert.equal(
      formatTimerClock(getDisplaySecondsForTimer(state, start + 60000)),
      "00:00"
    );

    assert.equal(getTimerDisplayMs(state, start + 90000), 0);
    assert.equal(getDisplaySecondsForTimer(state, start + 90000), 0);
  });
});

describe("calculateSessionMinutesFromElapsedMs", () => {
  it("truncates milliseconds first, discards under 30 whole seconds, rounds half-up, and caps at 1440 min", () => {
    assert.deepEqual(calculateSessionMinutesFromElapsedMs(0), {
      discarded: true,
      wholeSeconds: 0,
      minutes: 0,
    });
    assert.deepEqual(calculateSessionMinutesFromElapsedMs(-1000), {
      discarded: true,
      wholeSeconds: 0,
      minutes: 0,
    });
    assert.deepEqual(calculateSessionMinutesFromElapsedMs(29900), {
      discarded: true,
      wholeSeconds: 29,
      minutes: 0,
    });
    assert.deepEqual(calculateSessionMinutesFromElapsedMs(29999), {
      discarded: true,
      wholeSeconds: 29,
      minutes: 0,
    });
    assert.deepEqual(calculateSessionMinutesFromElapsedMs(30000), {
      discarded: false,
      wholeSeconds: 30,
      minutes: 1,
    });
    assert.deepEqual(calculateSessionMinutesFromElapsedMs(89000), {
      discarded: false,
      wholeSeconds: 89,
      minutes: 1,
    });
    assert.deepEqual(calculateSessionMinutesFromElapsedMs(90000), {
      discarded: false,
      wholeSeconds: 90,
      minutes: 2,
    });
    assert.deepEqual(calculateSessionMinutesFromElapsedMs((12 * 60 + 29) * 1000), {
      discarded: false,
      wholeSeconds: 749,
      minutes: 12,
    });
    assert.deepEqual(calculateSessionMinutesFromElapsedMs((12 * 60 + 30) * 1000), {
      discarded: false,
      wholeSeconds: 750,
      minutes: 13,
    });
    assert.deepEqual(calculateSessionMinutesFromElapsedMs((12 * 60 + 40) * 1000), {
      discarded: false,
      wholeSeconds: 760,
      minutes: 13,
    });
    assert.deepEqual(calculateSessionMinutesFromElapsedMs(MAX_STOPWATCH_MS), {
      discarded: false,
      wholeSeconds: MAX_STOPWATCH_SECONDS,
      minutes: 1440,
    });
    assert.deepEqual(
      calculateSessionMinutesFromElapsedMs(MAX_STOPWATCH_MS + 3600000),
      {
        discarded: false,
        wholeSeconds: MAX_STOPWATCH_SECONDS + 3600,
        minutes: 1440,
      }
    );
  });
});

describe("getLocalIsoDateFromTimestamp", () => {
  it("resolves midnight, year, and leap/non-leap February boundaries in local time", () => {
    const beforeMidnight = new Date(2026, 3, 10, 23, 59, 59).getTime();
    const afterMidnight = new Date(2026, 3, 11, 0, 0, 30).getTime();
    assert.equal(getLocalIsoDateFromTimestamp(beforeMidnight), "2026-04-10");
    assert.equal(getLocalIsoDateFromTimestamp(afterMidnight), "2026-04-11");

    assert.equal(
      getLocalIsoDateFromTimestamp(new Date(2025, 11, 31, 23, 58, 0).getTime()),
      "2025-12-31"
    );
    assert.equal(
      getLocalIsoDateFromTimestamp(new Date(2026, 0, 1, 0, 30, 0).getTime()),
      "2026-01-01"
    );

    // Non-leap year: 28/02 -> 01/03
    assert.equal(
      getLocalIsoDateFromTimestamp(new Date(2026, 1, 28, 23, 55, 0).getTime()),
      "2026-02-28"
    );
    assert.equal(
      getLocalIsoDateFromTimestamp(new Date(2026, 2, 1, 0, 15, 0).getTime()),
      "2026-03-01"
    );

    // Leap year: 28/02 -> 29/02
    assert.equal(
      getLocalIsoDateFromTimestamp(new Date(2024, 1, 28, 23, 55, 0).getTime()),
      "2024-02-28"
    );
    assert.equal(
      getLocalIsoDateFromTimestamp(new Date(2024, 1, 29, 0, 15, 0).getTime()),
      "2024-02-29"
    );
  });
});

describe("advancePomodoroCycle", () => {
  it("alternates study -> short_break -> next round and long_break on final round -> round 1", () => {
    const settings = { ...TIMER_DEFAULT_SETTINGS };

    assert.deepEqual(advancePomodoroCycle("study", 1, settings), {
      phase: "short_break",
      round: 1,
      status: "break_ready",
      targetDurationMs: 5 * 60000,
    });
    assert.deepEqual(advancePomodoroCycle("short_break", 1, settings), {
      phase: "study",
      round: 2,
      status: "idle",
      targetDurationMs: 25 * 60000,
    });
    assert.deepEqual(advancePomodoroCycle("study", 4, settings), {
      phase: "long_break",
      round: 4,
      status: "break_ready",
      targetDurationMs: 15 * 60000,
    });
    assert.deepEqual(advancePomodoroCycle("long_break", 4, settings), {
      phase: "study",
      round: 1,
      status: "idle",
      targetDurationMs: 25 * 60000,
    });
  });

  it("handles includeBreaks === false, lowered roundsBeforeLongBreak, and roundsBeforeLongBreak === 1", () => {
    const noBreaks = {
      ...TIMER_DEFAULT_SETTINGS,
      includeBreaks: false,
      roundsBeforeLongBreak: 4,
    };
    assert.deepEqual(advancePomodoroCycle("study", 1, noBreaks), {
      phase: "study",
      round: 2,
      status: "idle",
      targetDurationMs: 25 * 60000,
    });
    assert.deepEqual(advancePomodoroCycle("study", 4, noBreaks), {
      phase: "study",
      round: 1,
      status: "idle",
      targetDurationMs: 25 * 60000,
    });

    // Round lowered from 4 to 2 while already in round 3
    const lowered = {
      ...TIMER_DEFAULT_SETTINGS,
      roundsBeforeLongBreak: 2,
    };
    assert.deepEqual(advancePomodoroCycle("study", 3, lowered), {
      phase: "long_break",
      round: 3,
      status: "break_ready",
      targetDurationMs: 15 * 60000,
    });
    assert.deepEqual(advancePomodoroCycle("long_break", 3, lowered), {
      phase: "study",
      round: 1,
      status: "idle",
      targetDurationMs: 25 * 60000,
    });

    // roundsBeforeLongBreak === 1 -> always long_break then round 1
    const singleRound = {
      ...TIMER_DEFAULT_SETTINGS,
      roundsBeforeLongBreak: 1,
    };
    assert.deepEqual(advancePomodoroCycle("study", 1, singleRound), {
      phase: "long_break",
      round: 1,
      status: "break_ready",
      targetDurationMs: 15 * 60000,
    });
    assert.deepEqual(advancePomodoroCycle("long_break", 1, singleRound), {
      phase: "study",
      round: 1,
      status: "idle",
      targetDurationMs: 25 * 60000,
    });

    const singleRoundNoBreaks = {
      ...singleRound,
      includeBreaks: false,
    };
    assert.deepEqual(advancePomodoroCycle("study", 1, singleRoundNoBreaks), {
      phase: "study",
      round: 1,
      status: "idle",
      targetDurationMs: 25 * 60000,
    });
  });
});

describe("applyTimerSettingsChange", () => {
  it("applies immediately in idle and updates Pomodoro targetDurationMs without changing stopwatch target", () => {
    const idlePomodoro = createDefaultTimerState();
    const nextSettings = {
      studyMinutes: 50,
      includeBreaks: true,
      shortBreakMinutes: 10,
      longBreakMinutes: 20,
      roundsBeforeLongBreak: 4,
    };
    const result = applyTimerSettingsChange(idlePomodoro, nextSettings);
    assert.equal(result.queuedNotice, false);
    assert.deepEqual(result.nextState.settings, nextSettings);
    assert.equal(result.nextState.queuedSettings, null);
    assert.equal(result.nextState.targetDurationMs, 50 * 60000);
    assert.equal(idlePomodoro.settings.studyMinutes, 25);

    const idleStopwatch = {
      ...createDefaultTimerState(),
      mode: "stopwatch",
      targetDurationMs: MAX_STOPWATCH_MS,
    };
    const stopwatchResult = applyTimerSettingsChange(idleStopwatch, nextSettings);
    assert.equal(stopwatchResult.queuedNotice, false);
    assert.deepEqual(stopwatchResult.nextState.settings, nextSettings);
    assert.equal(stopwatchResult.nextState.targetDurationMs, MAX_STOPWATCH_MS);
  });

  it("updates break_ready duration when breaks stay enabled and advances to study when breaks are disabled", () => {
    const shortBreakReady = {
      ...createDefaultTimerState(),
      phase: "short_break",
      round: 2,
      status: "break_ready",
      targetDurationMs: 5 * 60000,
      pendingNotice: "study_finished",
      pendingNoticeText: "Aviso previo",
      unsavedTransferMinutes: 25,
    };

    const updatedBreak = applyTimerSettingsChange(shortBreakReady, {
      studyMinutes: 50,
      includeBreaks: true,
      shortBreakMinutes: 10,
      longBreakMinutes: 20,
      roundsBeforeLongBreak: 4,
    });
    assert.equal(updatedBreak.queuedNotice, false);
    assert.equal(updatedBreak.nextState.status, "break_ready");
    assert.equal(updatedBreak.nextState.phase, "short_break");
    assert.equal(updatedBreak.nextState.round, 2);
    assert.equal(updatedBreak.nextState.targetDurationMs, 10 * 60000);
    assert.equal(updatedBreak.nextState.pendingNotice, "study_finished");
    assert.equal(updatedBreak.nextState.unsavedTransferMinutes, 25);

    const disabledFromShort = applyTimerSettingsChange(shortBreakReady, {
      studyMinutes: 30,
      includeBreaks: false,
      shortBreakMinutes: 10,
      longBreakMinutes: 20,
      roundsBeforeLongBreak: 4,
    });
    assert.equal(disabledFromShort.queuedNotice, false);
    assert.equal(disabledFromShort.nextState.status, "idle");
    assert.equal(disabledFromShort.nextState.phase, "study");
    assert.equal(disabledFromShort.nextState.round, 3);
    assert.equal(disabledFromShort.nextState.targetDurationMs, 30 * 60000);
    assert.equal(disabledFromShort.nextState.pendingNotice, "study_finished");
    assert.equal(disabledFromShort.nextState.unsavedTransferMinutes, 25);

    const longBreakReady = {
      ...shortBreakReady,
      phase: "long_break",
      round: 4,
      targetDurationMs: 15 * 60000,
    };
    const updatedLong = applyTimerSettingsChange(longBreakReady, {
      studyMinutes: 50,
      includeBreaks: true,
      shortBreakMinutes: 10,
      longBreakMinutes: 20,
      roundsBeforeLongBreak: 4,
    });
    assert.equal(updatedLong.nextState.targetDurationMs, 20 * 60000);

    const disabledFromLong = applyTimerSettingsChange(longBreakReady, {
      studyMinutes: 40,
      includeBreaks: false,
      shortBreakMinutes: 10,
      longBreakMinutes: 20,
      roundsBeforeLongBreak: 4,
    });
    assert.equal(disabledFromLong.queuedNotice, false);
    assert.equal(disabledFromLong.nextState.status, "idle");
    assert.equal(disabledFromLong.nextState.phase, "study");
    assert.equal(disabledFromLong.nextState.round, 1);
    assert.equal(disabledFromLong.nextState.targetDurationMs, 40 * 60000);
  });

  it("queues settings without altering running, paused, or limit_reached state", () => {
    const newSettings = {
      studyMinutes: 15,
      includeBreaks: true,
      shortBreakMinutes: 3,
      longBreakMinutes: 10,
      roundsBeforeLongBreak: 4,
    };

    for (const status of ["running", "paused", "limit_reached"]) {
      const activeState = {
        ...createDefaultTimerState(),
        mode: status === "limit_reached" ? "stopwatch" : "pomodoro",
        status,
        accumulatedMs: status === "limit_reached" ? MAX_STOPWATCH_MS : 60000,
        startedAtMs: status === "running" ? 1700000000000 : null,
        targetDurationMs:
          status === "limit_reached" ? MAX_STOPWATCH_MS : 25 * 60000,
      };
      const result = applyTimerSettingsChange(activeState, newSettings);
      assert.equal(result.queuedNotice, true);
      assert.deepEqual(result.nextState.settings, TIMER_DEFAULT_SETTINGS);
      assert.deepEqual(result.nextState.queuedSettings, newSettings);
      assert.equal(result.nextState.status, status);
      assert.equal(result.nextState.accumulatedMs, activeState.accumulatedMs);
      assert.equal(result.nextState.startedAtMs, activeState.startedAtMs);
      assert.equal(result.nextState.targetDurationMs, activeState.targetDurationMs);
      assert.equal(activeState.queuedSettings, null);
    }
  });
});

describe("isFormDateOrMinutesError", () => {
  it("matches only form date and minutes error messages", () => {
    for (const msg of FORM_DATE_OR_MINUTES_ERRORS) {
      assert.equal(isFormDateOrMinutesError(msg), true);
    }
    assert.equal(
      isFormDateOrMinutesError("Escribe el tema que has estudiado."),
      false
    );
    assert.equal(
      isFormDateOrMinutesError(
        "Acorta la nota a 280 caracteres o menos para poder guardarla."
      ),
      false
    );
    assert.equal(isFormDateOrMinutesError(SESSION_SAVE_DEGRADED_ERROR), false);
    assert.equal(isFormDateOrMinutesError(""), false);
    assert.equal(isFormDateOrMinutesError(null), false);
  });
});

describe("getTimerCollapsedLabel", () => {
  it("returns all 8 exact Spanish collapsed button labels", () => {
    const start = 1700000000000;

    // 1. Idle without pending notice
    assert.equal(
      getTimerCollapsedLabel(createDefaultTimerState(), start),
      "Usar temporizador"
    );

    // 2. Running study / stopwatch
    assert.equal(
      getTimerCollapsedLabel(
        {
          ...createDefaultTimerState(),
          mode: "stopwatch",
          status: "running",
          accumulatedMs: 0,
          startedAtMs: start,
          targetDurationMs: MAX_STOPWATCH_MS,
        },
        start + 65000
      ),
      "Temporizador · 01:05"
    );
    assert.equal(
      getTimerCollapsedLabel(
        {
          ...createDefaultTimerState(),
          mode: "pomodoro",
          phase: "study",
          status: "running",
          accumulatedMs: 0,
          startedAtMs: start,
          targetDurationMs: 25 * 60000,
          pendingNotice: "break_finished",
        },
        start + 60000
      ),
      "Temporizador · 24:00"
    );

    // 3. Running break
    assert.equal(
      getTimerCollapsedLabel(
        {
          ...createDefaultTimerState(),
          mode: "pomodoro",
          phase: "short_break",
          status: "running",
          accumulatedMs: 0,
          startedAtMs: start,
          targetDurationMs: 5 * 60000,
        },
        start + 61000
      ),
      "Descanso · 03:59"
    );

    // 4. Paused study / stopwatch
    assert.equal(
      getTimerCollapsedLabel(
        {
          ...createDefaultTimerState(),
          mode: "pomodoro",
          phase: "study",
          status: "paused",
          accumulatedMs: 10 * 60000,
          startedAtMs: null,
          targetDurationMs: 25 * 60000,
        },
        start
      ),
      "Temporizador · 15:00 (pausa)"
    );

    // 5. Paused break
    assert.equal(
      getTimerCollapsedLabel(
        {
          ...createDefaultTimerState(),
          mode: "pomodoro",
          phase: "long_break",
          status: "paused",
          accumulatedMs: 5 * 60000,
          startedAtMs: null,
          targetDurationMs: 15 * 60000,
        },
        start
      ),
      "Descanso · 10:00 (pausa)"
    );

    // 6. Study finished pending
    assert.equal(
      getTimerCollapsedLabel(
        {
          ...createDefaultTimerState(),
          status: "break_ready",
          phase: "short_break",
          pendingNotice: "study_finished",
        },
        start
      ),
      "Temporizador · Estudio terminado"
    );

    // 7. Break finished pending
    assert.equal(
      getTimerCollapsedLabel(
        {
          ...createDefaultTimerState(),
          status: "idle",
          phase: "study",
          pendingNotice: "break_finished",
        },
        start
      ),
      "Temporizador · Descanso terminado"
    );

    // 8. 24 h limit reached (pendingNotice or status)
    assert.equal(
      getTimerCollapsedLabel(
        {
          ...createDefaultTimerState(),
          mode: "stopwatch",
          status: "limit_reached",
          pendingNotice: "limit_reached",
        },
        start
      ),
      "Temporizador · Límite 24 h"
    );
    assert.equal(
      getTimerCollapsedLabel(
        {
          ...createDefaultTimerState(),
          mode: "stopwatch",
          status: "limit_reached",
          pendingNotice: null,
        },
        start
      ),
      "Temporizador · Límite 24 h"
    );

    // Defensive null handling
    assert.equal(getTimerCollapsedLabel(null, start), "Usar temporizador");
  });
});

describe("getTimerDocumentTitle", () => {
  it("applies strict priority: active/paused block > pending notice > default title", () => {
    const start = 1700000000000;

    // Default idle
    assert.equal(
      getTimerDocumentTitle(createDefaultTimerState(), start),
      "Diario de Estudio"
    );

    // Running study / stopwatch overrides any pendingNotice
    assert.equal(
      getTimerDocumentTitle(
        {
          ...createDefaultTimerState(),
          mode: "pomodoro",
          phase: "study",
          status: "running",
          accumulatedMs: 0,
          startedAtMs: start,
          targetDurationMs: 25 * 60000,
          pendingNotice: "study_finished",
        },
        start + 5 * 60000
      ),
      "20:00 · Diario de Estudio"
    );
    assert.equal(
      getTimerDocumentTitle(
        {
          ...createDefaultTimerState(),
          mode: "stopwatch",
          status: "running",
          accumulatedMs: 0,
          startedAtMs: start,
          targetDurationMs: MAX_STOPWATCH_MS,
          pendingNotice: "limit_reached",
        },
        start + 3661000
      ),
      "1:01:01 · Diario de Estudio"
    );

    // Running break overrides pending study_finished
    assert.equal(
      getTimerDocumentTitle(
        {
          ...createDefaultTimerState(),
          mode: "pomodoro",
          phase: "short_break",
          status: "running",
          accumulatedMs: 0,
          startedAtMs: start,
          targetDurationMs: 5 * 60000,
          pendingNotice: "study_finished",
        },
        start + 30000
      ),
      "Descanso 04:30 · Diario de Estudio"
    );

    // Paused study / stopwatch overrides pendingNotice
    assert.equal(
      getTimerDocumentTitle(
        {
          ...createDefaultTimerState(),
          mode: "pomodoro",
          phase: "study",
          status: "paused",
          accumulatedMs: 120000,
          targetDurationMs: 25 * 60000,
          pendingNotice: "break_finished",
        },
        start
      ),
      "Pausa 23:00 · Diario de Estudio"
    );

    // Paused break overrides pendingNotice
    assert.equal(
      getTimerDocumentTitle(
        {
          ...createDefaultTimerState(),
          mode: "pomodoro",
          phase: "long_break",
          status: "paused",
          accumulatedMs: 60000,
          targetDurationMs: 15 * 60000,
          pendingNotice: "study_finished",
        },
        start
      ),
      "Pausa descanso 14:00 · Diario de Estudio"
    );

    // Pending notices when no block is running or paused
    assert.equal(
      getTimerDocumentTitle(
        {
          ...createDefaultTimerState(),
          status: "break_ready",
          phase: "short_break",
          pendingNotice: "study_finished",
        },
        start
      ),
      "¡Terminado! · Diario de Estudio"
    );
    assert.equal(
      getTimerDocumentTitle(
        {
          ...createDefaultTimerState(),
          status: "idle",
          phase: "study",
          pendingNotice: "break_finished",
        },
        start
      ),
      "¡Descanso terminado! · Diario de Estudio"
    );
    assert.equal(
      getTimerDocumentTitle(
        {
          ...createDefaultTimerState(),
          mode: "stopwatch",
          status: "limit_reached",
          pendingNotice: "limit_reached",
        },
        start
      ),
      "Límite 24 h · Diario de Estudio"
    );
    assert.equal(
      getTimerDocumentTitle(
        {
          ...createDefaultTimerState(),
          mode: "stopwatch",
          status: "limit_reached",
          pendingNotice: null,
        },
        start
      ),
      "Límite 24 h · Diario de Estudio"
    );

    assert.equal(getTimerDocumentTitle(null, start), "Diario de Estudio");
  });
});

describe("formatTimerCompletionNotice", () => {
  it("formats exact live and reload Spanish notices for study, replacement, break, and 24 h cap", () => {
    assert.equal(
      formatTimerCompletionNotice({
        kind: "study_finished",
        minutes: 25,
        previousMinutes: null,
        fromReload: false,
      }),
      "Bloque de estudio terminado. Se pasaron 25 min al formulario. Revisa y pulsa Guardar sesión."
    );
    assert.equal(
      formatTimerCompletionNotice({
        kind: "study_finished",
        minutes: 50,
        previousMinutes: 25,
        fromReload: false,
      }),
      "Bloque de estudio terminado. Se reemplazaron los 25 min sin guardar por 50 min en el formulario. Revisa y pulsa Guardar sesión."
    );
    assert.equal(
      formatTimerCompletionNotice({
        kind: "study_finished",
        minutes: 25,
        previousMinutes: null,
        fromReload: true,
      }),
      "Bloque de estudio terminado mientras la página estaba cerrada. Se pasaron 25 min al formulario."
    );
    assert.equal(
      formatTimerCompletionNotice({
        kind: "study_finished",
        minutes: 15,
        previousMinutes: 25,
        fromReload: true,
      }),
      "Bloque de estudio terminado mientras la página estaba cerrada. Se reemplazaron los 25 min sin guardar por 15 min en el formulario."
    );
    assert.equal(
      formatTimerCompletionNotice({
        kind: "break_finished",
        fromReload: false,
      }),
      "Descanso terminado. ¿Listo para estudiar?"
    );
    assert.equal(
      formatTimerCompletionNotice({
        kind: "break_finished",
        fromReload: true,
      }),
      "Descanso terminado mientras la página estaba cerrada."
    );
    assert.equal(
      formatTimerCompletionNotice({
        kind: "limit_reached",
        fromReload: false,
      }),
      TIMER_CAP_REACHED_TEXT
    );
    assert.equal(
      formatTimerCompletionNotice({
        kind: "limit_reached",
        fromReload: true,
      }),
      TIMER_CAP_REACHED_TEXT
    );
    assert.equal(
      formatTimerCompletionNotice({ kind: "unknown", fromReload: false }),
      ""
    );
  });
});

describe("resolveTimerCompletion", () => {
  it("does not complete when not running or before reaching target duration", () => {
    const start = new Date(2026, 3, 10, 10, 0, 0, 0).getTime();
    const paused = {
      ...createDefaultTimerState(),
      status: "paused",
      accumulatedMs: 25 * 60000,
    };
    const notRunning = resolveTimerCompletion(paused, start + 60 * 60000, {
      fromReload: false,
    });
    assert.equal(notRunning.completed, false);
    assert.equal(notRunning.nextState, paused);
    assert.equal(notRunning.transfer, null);
    assert.equal(notRunning.noticeKind, null);
    assert.equal(notRunning.noticeText, "");

    const runningPomodoro = {
      ...createDefaultTimerState(),
      status: "running",
      accumulatedMs: 0,
      startedAtMs: start,
      targetDurationMs: 25 * 60000,
    };
    const beforeEnd = resolveTimerCompletion(
      runningPomodoro,
      start + 25 * 60000 - 1,
      { fromReload: false }
    );
    assert.equal(beforeEnd.completed, false);
    assert.equal(beforeEnd.nextState, runningPomodoro);
    assert.equal(beforeEnd.transfer, null);
  });

  it("transfers configured targetDurationMs (25 min) even when reloaded 145 min later, silences alerts on reload, and consumes queuedSettings", () => {
    const start = new Date(2026, 3, 10, 10, 0, 0, 0).getTime();
    const queued = {
      studyMinutes: 50,
      includeBreaks: true,
      shortBreakMinutes: 10,
      longBreakMinutes: 20,
      roundsBeforeLongBreak: 4,
    };
    const state = {
      ...createDefaultTimerState(),
      mode: "pomodoro",
      phase: "study",
      round: 1,
      status: "running",
      queuedSettings: queued,
      accumulatedMs: 0,
      startedAtMs: start,
      targetDurationMs: 25 * 60000,
      alertFired: false,
      unsavedTransferMinutes: null,
    };

    const reloadNow = start + 145 * 60000;
    const result = resolveTimerCompletion(state, reloadNow, {
      fromReload: true,
    });

    assert.equal(result.completed, true);
    assert.equal(result.noticeKind, "study_finished");
    assert.equal(
      result.noticeText,
      "Bloque de estudio terminado mientras la página estaba cerrada. Se pasaron 25 min al formulario."
    );
    assert.deepEqual(result.transfer, {
      minutes: 25,
      isoDate: "2026-04-10",
      previousMinutes: null,
    });
    assert.deepEqual(result.nextState.settings, queued);
    assert.equal(result.nextState.queuedSettings, null);
    assert.equal(result.nextState.phase, "short_break");
    assert.equal(result.nextState.round, 1);
    assert.equal(result.nextState.status, "break_ready");
    assert.equal(result.nextState.targetDurationMs, 10 * 60000);
    assert.equal(result.nextState.accumulatedMs, 0);
    assert.equal(result.nextState.startedAtMs, null);
    assert.equal(result.nextState.pendingNotice, "study_finished");
    assert.equal(result.nextState.pendingNoticeText, result.noticeText);
    assert.equal(result.nextState.alertFired, true);
    assert.equal(result.nextState.unsavedTransferMinutes, 25);
  });

  it("assigns the real local completion date (23:58 previous day) when reloaded at 00:30, including after pause/resume", () => {
    const start = new Date(2026, 3, 10, 23, 33, 0, 0).getTime();
    const reloadAt0030 = new Date(2026, 3, 11, 0, 30, 0, 0).getTime();
    const state = {
      ...createDefaultTimerState(),
      mode: "pomodoro",
      phase: "study",
      round: 1,
      status: "running",
      accumulatedMs: 0,
      startedAtMs: start,
      targetDurationMs: 25 * 60000,
    };

    const result = resolveTimerCompletion(state, reloadAt0030, {
      fromReload: true,
    });
    assert.equal(result.completed, true);
    assert.equal(result.transfer.isoDate, "2026-04-10");
    assert.equal(result.transfer.minutes, 25);

    // Paused 10 min, resumed at 23:43 -> still finishes at 23:58 on 2026-04-10
    const resumed = {
      ...state,
      accumulatedMs: 10 * 60000,
      startedAtMs: new Date(2026, 3, 10, 23, 43, 0, 0).getTime(),
    };
    const resumedResult = resolveTimerCompletion(resumed, reloadAt0030, {
      fromReload: true,
    });
    assert.equal(resumedResult.completed, true);
    assert.equal(resumedResult.transfer.isoDate, "2026-04-10");
    assert.equal(resumedResult.transfer.minutes, 25);
  });

  it("measures exactly 25 real minutes across European DST transitions (March 02:00->03:00 and October 03:00->02:00)", () => {
    // March 29, 2026 01:50 CET (UTC+1) === 2026-03-29T00:50:00Z -> 25 min later 03:15 CEST (UTC+2)
    const marchStartMs = Date.UTC(2026, 2, 29, 0, 50, 0);
    const marchState = {
      ...createDefaultTimerState(),
      status: "running",
      accumulatedMs: 0,
      startedAtMs: marchStartMs,
      targetDurationMs: 25 * 60000,
    };
    assert.equal(
      resolveTimerCompletion(marchState, marchStartMs + 25 * 60000 - 1, {
        fromReload: false,
      }).completed,
      false
    );
    const marchDone = resolveTimerCompletion(
      marchState,
      marchStartMs + 25 * 60000,
      { fromReload: false }
    );
    assert.equal(marchDone.completed, true);
    assert.equal(marchDone.transfer.minutes, 25);
    assert.equal(marchDone.nextState.alertFired, false);

    // October 25, 2026 02:50 CEST (UTC+2) === 2026-10-25T00:50:00Z -> 25 min later 02:15 CET (UTC+1)
    const octStartMs = Date.UTC(2026, 9, 25, 0, 50, 0);
    const octState = {
      ...createDefaultTimerState(),
      status: "running",
      accumulatedMs: 0,
      startedAtMs: octStartMs,
      targetDurationMs: 25 * 60000,
    };
    assert.equal(
      resolveTimerCompletion(octState, octStartMs + 25 * 60000 - 1, {
        fromReload: false,
      }).completed,
      false
    );
    const octDone = resolveTimerCompletion(octState, octStartMs + 25 * 60000, {
      fromReload: false,
    });
    assert.equal(octDone.completed, true);
    assert.equal(octDone.transfer.minutes, 25);
    assert.equal(octDone.nextState.alertFired, false);
  });

  it("reports replacement when a second study block completes before the first transfer is saved", () => {
    const start = new Date(2026, 3, 10, 11, 0, 0, 0).getTime();
    const state = {
      ...createDefaultTimerState(),
      mode: "pomodoro",
      phase: "study",
      round: 2,
      status: "running",
      settings: {
        ...TIMER_DEFAULT_SETTINGS,
        studyMinutes: 15,
      },
      accumulatedMs: 0,
      startedAtMs: start,
      targetDurationMs: 15 * 60000,
      unsavedTransferMinutes: 25,
    };

    const result = resolveTimerCompletion(state, start + 15 * 60000, {
      fromReload: false,
    });
    assert.equal(result.completed, true);
    assert.equal(result.noticeKind, "study_finished");
    assert.equal(
      result.noticeText,
      "Bloque de estudio terminado. Se reemplazaron los 25 min sin guardar por 15 min en el formulario. Revisa y pulsa Guardar sesión."
    );
    assert.deepEqual(result.transfer, {
      minutes: 15,
      isoDate: "2026-04-10",
      previousMinutes: 25,
    });
    assert.equal(result.nextState.unsavedTransferMinutes, 15);
    assert.equal(result.nextState.alertFired, false);
  });

  it("completes breaks without touching transfer or unsavedTransferMinutes, and handles includeBreaks === false", () => {
    const start = new Date(2026, 3, 10, 12, 0, 0, 0).getTime();
    const breakState = {
      ...createDefaultTimerState(),
      mode: "pomodoro",
      phase: "short_break",
      round: 1,
      status: "running",
      accumulatedMs: 0,
      startedAtMs: start,
      targetDurationMs: 5 * 60000,
      unsavedTransferMinutes: 25,
    };

    const liveBreak = resolveTimerCompletion(breakState, start + 5 * 60000, {
      fromReload: false,
    });
    assert.equal(liveBreak.completed, true);
    assert.equal(liveBreak.transfer, null);
    assert.equal(liveBreak.noticeKind, "break_finished");
    assert.equal(
      liveBreak.noticeText,
      "Descanso terminado. ¿Listo para estudiar?"
    );
    assert.equal(liveBreak.nextState.phase, "study");
    assert.equal(liveBreak.nextState.round, 2);
    assert.equal(liveBreak.nextState.status, "idle");
    assert.equal(liveBreak.nextState.unsavedTransferMinutes, 25);
    assert.equal(liveBreak.nextState.alertFired, false);

    const reloadBreak = resolveTimerCompletion(breakState, start + 40 * 60000, {
      fromReload: true,
    });
    assert.equal(reloadBreak.completed, true);
    assert.equal(reloadBreak.transfer, null);
    assert.equal(
      reloadBreak.noticeText,
      "Descanso terminado mientras la página estaba cerrada."
    );
    assert.equal(reloadBreak.nextState.alertFired, true);
    assert.equal(reloadBreak.nextState.unsavedTransferMinutes, 25);

    // Study completed with includeBreaks === false goes directly to next study round (idle)
    const noBreakStudy = {
      ...createDefaultTimerState(),
      mode: "pomodoro",
      phase: "study",
      round: 4,
      status: "running",
      settings: { ...TIMER_DEFAULT_SETTINGS, includeBreaks: false },
      startedAtMs: start,
      targetDurationMs: 25 * 60000,
    };
    const noBreakResult = resolveTimerCompletion(
      noBreakStudy,
      start + 25 * 60000,
      { fromReload: false }
    );
    assert.equal(noBreakResult.completed, true);
    assert.equal(noBreakResult.nextState.phase, "study");
    assert.equal(noBreakResult.nextState.round, 1);
    assert.equal(noBreakResult.nextState.status, "idle");
  });

  it("stops stopwatch at 24 h (limit_reached) without auto-transferring to the form", () => {
    const start = new Date(2026, 3, 10, 8, 0, 0, 0).getTime();
    const stopwatchState = {
      ...createDefaultTimerState(),
      mode: "stopwatch",
      phase: "study",
      status: "running",
      accumulatedMs: 0,
      startedAtMs: start,
      targetDurationMs: MAX_STOPWATCH_MS,
      unsavedTransferMinutes: 10,
    };

    assert.equal(
      resolveTimerCompletion(stopwatchState, start + MAX_STOPWATCH_MS - 1, {
        fromReload: false,
      }).completed,
      false
    );

    const liveLimit = resolveTimerCompletion(
      stopwatchState,
      start + MAX_STOPWATCH_MS + 3600000,
      { fromReload: false }
    );
    assert.equal(liveLimit.completed, true);
    assert.equal(liveLimit.transfer, null);
    assert.equal(liveLimit.noticeKind, "limit_reached");
    assert.equal(liveLimit.noticeText, TIMER_CAP_REACHED_TEXT);
    assert.equal(liveLimit.nextState.status, "limit_reached");
    assert.equal(liveLimit.nextState.accumulatedMs, MAX_STOPWATCH_MS);
    assert.equal(liveLimit.nextState.startedAtMs, null);
    assert.equal(liveLimit.nextState.pendingNotice, "limit_reached");
    assert.equal(liveLimit.nextState.pendingNoticeText, TIMER_CAP_REACHED_TEXT);
    assert.equal(liveLimit.nextState.alertFired, false);
    assert.equal(liveLimit.nextState.unsavedTransferMinutes, 10);

    const reloadLimit = resolveTimerCompletion(
      stopwatchState,
      start + MAX_STOPWATCH_MS + 7200000,
      { fromReload: true }
    );
    assert.equal(reloadLimit.completed, true);
    assert.equal(reloadLimit.nextState.alertFired, true);
  });
});

describe("shouldConfirmModeSwitch and shouldConfirmReset", () => {
  it("requires confirmation on mode switch whenever status is not idle or a pendingNotice exists", () => {
    assert.equal(shouldConfirmModeSwitch(createDefaultTimerState()), false);
    assert.equal(shouldConfirmModeSwitch(null), false);

    for (const status of ["running", "paused", "break_ready", "limit_reached"]) {
      assert.equal(
        shouldConfirmModeSwitch({ ...createDefaultTimerState(), status }),
        true,
        `Expected confirmation for status ${status}`
      );
    }

    for (const pendingNotice of [
      "study_finished",
      "break_finished",
      "limit_reached",
    ]) {
      assert.equal(
        shouldConfirmModeSwitch({
          ...createDefaultTimerState(),
          status: "idle",
          pendingNotice,
        }),
        true,
        `Expected confirmation for pendingNotice ${pendingNotice}`
      );
    }
  });

  it("requires confirmation on reset at >= 30 whole seconds or limit_reached, not below 30 s", () => {
    const start = 1700000000000;
    const running = {
      ...createDefaultTimerState(),
      status: "running",
      accumulatedMs: 0,
      startedAtMs: start,
    };
    assert.equal(shouldConfirmReset(running, start + 29999), false);
    assert.equal(shouldConfirmReset(running, start + 30000), true);

    const pausedShort = {
      ...createDefaultTimerState(),
      status: "paused",
      accumulatedMs: 29900,
    };
    assert.equal(shouldConfirmReset(pausedShort, start), false);

    const pausedLong = {
      ...createDefaultTimerState(),
      status: "paused",
      accumulatedMs: 30000,
    };
    assert.equal(shouldConfirmReset(pausedLong, start), true);

    const limitReached = {
      ...createDefaultTimerState(),
      mode: "stopwatch",
      status: "limit_reached",
      accumulatedMs: 0,
    };
    assert.equal(shouldConfirmReset(limitReached, start), true);
    assert.equal(shouldConfirmReset(null, start), false);
  });
});

describe("getTimerNotificationContent and getTimerAudioPattern", () => {
  it("returns exact Spanish notification titles and bodies for each completion kind", () => {
    assert.deepEqual(getTimerNotificationContent("study_finished", 25), {
      title: "¡Bloque de estudio terminado!",
      body: "Se pasaron 25 min al formulario. Vuelve para revisar y guardar.",
    });
    assert.deepEqual(getTimerNotificationContent("break_finished", 0), {
      title: "¡Descanso terminado!",
      body: "¿Listo para el siguiente bloque de estudio?",
    });
    assert.deepEqual(getTimerNotificationContent("limit_reached", 1440), {
      title: "Límite de 24 h alcanzado",
      body: "El cronómetro se detuvo en 1440 min.",
    });
    assert.equal(getTimerNotificationContent("unknown", 10), null);
  });

  it("returns differentiated local audio patterns within exact duration bounds", () => {
    const getTotalDuration = (pattern) =>
      Math.max(...pattern.map((tone) => tone.delayMs + tone.durationMs));

    const studyPattern = getTimerAudioPattern("study_finished");
    const testPattern = getTimerAudioPattern("test");
    const breakPattern = getTimerAudioPattern("break_finished");
    const limitPattern = getTimerAudioPattern("limit_reached");

    assert.equal(studyPattern.length, 1);
    assert.ok(getTotalDuration(studyPattern) <= 500);
    assert.deepEqual(testPattern, studyPattern);

    assert.equal(breakPattern.length, 2);
    assert.ok(getTotalDuration(breakPattern) <= 1000);

    assert.equal(limitPattern.length, 3);
    assert.ok(getTotalDuration(limitPattern) <= 1000);

    // Ensure returned arrays/objects are copies
    studyPattern[0].freq = 999;
    assert.notEqual(getTimerAudioPattern("study_finished")[0].freq, 999);

    assert.deepEqual(getTimerAudioPattern("unknown"), []);
  });
});
