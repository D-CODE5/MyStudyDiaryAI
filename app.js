const CLAVE_STORAGE = "diario-estudio-sesiones";
const HEATMAP_WEEKS = 12;
const HEATMAP_DEFAULT_DETAIL = "Señala o toca un día para ver su detalle";
const WEEKLY_GOAL_STORAGE_KEY = "diario-estudio-objetivo-semanal";
const WEEKLY_GOAL_MIN_MINUTES = 1;
const WEEKLY_GOAL_MAX_MINUTES = 10080;
const WEEKLY_GOAL_INVALID_ERROR =
  "El objetivo debe ser un número entero entre 1 y 10080 minutos.";
const WEEKLY_GOAL_STORAGE_ERROR =
  "No se pudo guardar el cambio del objetivo semanal en este navegador.";
const THEME_STORAGE_KEY = "diario-estudio-tema";
const THEME_LIGHT = "light";
const THEME_DARK = "dark";
const THEME_META_COLORS = {
  light: "#eef2f5",
  dark: "#111a21",
};
const THEME_TRANSITION_MS = 150;
const NOTE_MAX_LENGTH = 280;
const NOTE_WARN_THRESHOLD = 250;
const NOTES_CLEANUP_DAYS = 30;
const NOTES_CLEANUP_ENABLED_KEY = "diario-estudio-notas-limpieza-30d";
const LAST_VISIT_STORAGE_KEY = "diario-estudio-ultima-visita";
const NOTE_TOO_LONG_ERROR =
  "Acorta la nota a 280 caracteres o menos para poder guardarla.";
const NOTE_COUNTER_WARN_LABEL = "Cerca del límite";
const NOTE_COUNTER_LIMIT_LABEL = "Límite alcanzado";

// --- Fechas en hora local (nunca UTC) ---

/**
 * Convierte un Date local al formato "YYYY-MM-DD" usando la zona horaria del usuario.
 */
function obtenerFechaLocal(fecha = new Date()) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

/**
 * Crea un Date local al mediodía a partir de "YYYY-MM-DD" para evitar problemas
 * de cambio de hora (DST) o interpretaciones en UTC.
 */
function crearFechaLocal(fechaTexto) {
  const [anio, mes, dia] = fechaTexto.split("-").map(Number);
  return new Date(anio, mes - 1, dia, 12, 0, 0);
}

/**
 * Formatea "YYYY-MM-DD" para mostrarlo de forma legible en español.
 */
function formatearFechaLegible(fechaTexto) {
  const fecha = crearFechaLocal(fechaTexto);
  return fecha.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Convierte "AAAA-MM-DD" a formato español "DD/MM/AAAA".
 */
function isoAFechaEsp(fechaIso) {
  const [anio, mes, dia] = fechaIso.split("-");
  return `${dia}/${mes}/${anio}`;
}

/**
 * Convierte una fecha española "DD/MM/AAAA" (o "D/M/AAAA") a "AAAA-MM-DD" en hora local.
 * Devuelve null si el formato o la fecha no son válidos (ej. 31/02/2026).
 */
function fechaEspAIso(fechaTexto) {
  const coincidencia = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(fechaTexto.trim());
  if (!coincidencia) {
    return null;
  }

  const dia = Number(coincidencia[1]);
  const mes = Number(coincidencia[2]);
  const anio = Number(coincidencia[3]);
  const fecha = new Date(anio, mes - 1, dia, 12, 0, 0);

  if (
    fecha.getFullYear() !== anio ||
    fecha.getMonth() !== mes - 1 ||
    fecha.getDate() !== dia
  ) {
    return null;
  }

  return obtenerFechaLocal(fecha);
}

// --- Normalización y lógica pura (sin DOM ni localStorage) ---

function normalizarSesion(sesion) {
  if (!sesion || typeof sesion !== "object") {
    return null;
  }

  const date = typeof sesion.date === "string" ? sesion.date : sesion.fecha;
  const topic = typeof sesion.topic === "string" ? sesion.topic : sesion.tema;
  const rawMinutes = sesion.minutes ?? sesion.minutos;
  if (typeof rawMinutes !== "number" && typeof rawMinutes !== "string") {
    return null;
  }
  const minutes = Number(rawMinutes);

  if (!date || typeof topic !== "string" || !topic.trim() || !Number.isFinite(minutes) || minutes <= 0) {
    return null;
  }

  const note = normalizeSessionNote(sesion.note) ?? normalizeSessionNote(sesion.nota);
  if (note !== null) {
    return { date, topic: topic.trim(), minutes, note };
  }

  return { date, topic: topic.trim(), minutes };
}

/**
 * Validates that a "YYYY-MM-DD" string represents a real calendar date in local time.
 */
function isValidIsoDate(dateText) {
  if (typeof dateText !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    return false;
  }

  const [year, month, day] = dateText.split("-").map(Number);
  const localDate = crearFechaLocal(dateText);

  return (
    localDate.getFullYear() === year &&
    localDate.getMonth() === month - 1 &&
    localDate.getDate() === day
  );
}

/**
 * Returns the Monday of the week that starts the 12-week heatmap window ending on today's week.
 */
function getHeatmapStartDate(today) {
  const cursor = crearFechaLocal(today);
  const weekday = cursor.getDay();
  const daysSinceMonday = weekday === 0 ? 6 : weekday - 1;
  cursor.setDate(cursor.getDate() - daysSinceMonday - (HEATMAP_WEEKS - 1) * 7);
  return obtenerFechaLocal(cursor);
}

/**
 * Maps daily studied minutes into discrete intensity levels 0..4 with no decimal gaps.
 */
function getIntensityLevel(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return 0;
  }
  if (minutes < 30) {
    return 1;
  }
  if (minutes < 60) {
    return 2;
  }
  if (minutes < 120) {
    return 3;
  }
  return 4;
}

/**
 * Aggregates valid session minutes by local "YYYY-MM-DD", excluding future and invalid entries.
 */
function aggregateDailyMinutes(sessions, today) {
  const totals = new Map();
  if (!Array.isArray(sessions)) {
    return totals;
  }

  for (const rawSession of sessions) {
    const normalized = normalizarSesion(rawSession);
    if (!normalized) {
      continue;
    }

    if (!isValidIsoDate(normalized.date) || normalized.date > today) {
      continue;
    }

    const previous = totals.get(normalized.date) || 0;
    totals.set(normalized.date, previous + normalized.minutes);
  }

  return totals;
}

/**
 * Builds Spanish abbreviated month labels aligned to each weekly column, preventing edge overlap.
 */
function getMonthLabels(weeks) {
  const formatMonth = (isoDate) =>
    crearFechaLocal(isoDate)
      .toLocaleDateString("es-ES", { month: "short" })
      .replace(".", "");

  const labels = weeks.map((week, index) => {
    const firstOfMonth = week.find((cell) => cell.date.endsWith("-01"));
    if (firstOfMonth) {
      return formatMonth(firstOfMonth.date);
    }
    return index === 0 ? formatMonth(week[0].date) : "";
  });

  if (labels[0] && labels[1]) {
    labels[0] = "";
  }

  return labels;
}

/**
 * Builds the 12x7 heatmap structure (84 cells, Monday to Sunday) for a given local "today".
 */
function buildHeatmapData(sessions, today) {
  const startDate = getHeatmapStartDate(today);
  const cursor = crearFechaLocal(startDate);
  const dailyTotals = aggregateDailyMinutes(sessions, today);
  const weeks = [];

  for (let weekIndex = 0; weekIndex < HEATMAP_WEEKS; weekIndex += 1) {
    const days = [];

    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const date = obtenerFechaLocal(cursor);
      const isFuture = date > today;
      const isToday = date === today;
      const minutes = isFuture ? 0 : dailyTotals.get(date) || 0;
      const level = isFuture ? null : getIntensityLevel(minutes);

      days.push({ date, minutes, level, isFuture, isToday });
      cursor.setDate(cursor.getDate() + 1);
    }

    weeks.push(days);
  }

  return {
    startDate,
    weeks,
    monthLabels: getMonthLabels(weeks),
  };
}

/**
 * Formats the accessible Spanish detail string for a single heatmap cell.
 */
function formatHeatmapDetail(cell) {
  const readableDate = formatearFechaLegible(cell.date);
  if (cell.isFuture) {
    return `${readableDate}: futuro`;
  }
  return `${readableDate}: ${cell.minutes} min`;
}

/**
 * Calcula los días consecutivos con al menos una sesión terminando hoy.
 * Si hoy aún no hay sesión pero ayer sí, la racha sigue viva.
 */
function calcularRacha(sesiones, fechaHoy = obtenerFechaLocal()) {
  const diasConSesion = new Set(sesiones.map((sesion) => sesion.date));
  const cursor = crearFechaLocal(fechaHoy);

  if (!diasConSesion.has(fechaHoy)) {
    cursor.setDate(cursor.getDate() - 1);
    const fechaAyer = obtenerFechaLocal(cursor);

    if (!diasConSesion.has(fechaAyer)) {
      return 0;
    }
  }

  let racha = 0;
  while (diasConSesion.has(obtenerFechaLocal(cursor))) {
    racha += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return racha;
}

/**
 * Calcula la secuencia más larga de días consecutivos con al menos una sesión hasta hoy.
 * Varias sesiones en el mismo día cuentan como uno y las fechas futuras no suman.
 */
function calcularMejorRacha(sesiones, fechaHoy = obtenerFechaLocal()) {
  const fechasUnicas = [
    ...new Set(
      sesiones
        .map((sesion) => sesion.date)
        .filter((fecha) => fecha && fecha <= fechaHoy)
    ),
  ].sort();

  if (fechasUnicas.length === 0) {
    return 0;
  }

  let mejorRacha = 1;
  let rachaEnCurso = 1;

  for (let i = 1; i < fechasUnicas.length; i += 1) {
    const siguiente = crearFechaLocal(fechasUnicas[i - 1]);
    siguiente.setDate(siguiente.getDate() + 1);

    if (fechasUnicas[i] === obtenerFechaLocal(siguiente)) {
      rachaEnCurso += 1;
      mejorRacha = Math.max(mejorRacha, rachaEnCurso);
    } else {
      rachaEnCurso = 1;
    }
  }

  return mejorRacha;
}

/**
 * Suma los minutos de todas las sesiones registradas entre el lunes de esta semana y hoy.
 * Usa la fecha local y excluye fechas futuras.
 */
function calcularMinutosSemana(sesiones, fechaHoy = obtenerFechaLocal()) {
  return calculateWeeklyMinutes(sesiones, fechaHoy);
}

/**
 * Cuenta los días únicos con al menos una sesión dentro del mes y año locales actuales.
 * Varias sesiones en el mismo día cuentan como uno y las fechas futuras no suman.
 */
function calcularDiasMes(sesiones, fechaHoy = obtenerFechaLocal()) {
  const mesActual = fechaHoy.slice(0, 7);
  const diasUnicos = new Set(
    sesiones
      .map((sesion) => sesion.date)
      .filter((fecha) => fecha && fecha.startsWith(mesActual) && fecha <= fechaHoy)
  );
  return diasUnicos.size;
}

/**
 * Ordena las sesiones de la más reciente a la más antigua.
 * Si dos sesiones son del mismo día, aparece primero la registrada más tarde.
 */
function ordenarSesiones(sesiones) {
  return sesiones
    .map((sesion, indice) => ({ sesion, indice }))
    .sort((a, b) => {
      const comparacionFecha = b.sesion.date.localeCompare(a.sesion.date);
      if (comparacionFecha !== 0) {
        return comparacionFecha;
      }
      return b.indice - a.indice;
    })
    .map((entrada) => entrada.sesion);
}

/**
 * Validates and normalizes user text input for the weekly goal (integer minutes in 1..10080).
 */
function parseWeeklyGoalInput(rawInput) {
  if (typeof rawInput !== "string") {
    return null;
  }

  const trimmed = rawInput.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }

  const normalizedDigits = trimmed.replace(/^0+/, "");
  if (!normalizedDigits || normalizedDigits.length > 5) {
    return null;
  }

  const value = Number(normalizedDigits);
  if (
    !Number.isInteger(value) ||
    value < WEEKLY_GOAL_MIN_MINUTES ||
    value > WEEKLY_GOAL_MAX_MINUTES
  ) {
    return null;
  }

  return value;
}

/**
 * Normalizes a previously stored weekly goal value, returning null if corrupt or out of range.
 */
function normalizeStoredWeeklyGoal(storedValue) {
  if (typeof storedValue === "number") {
    return Number.isInteger(storedValue) &&
      storedValue >= WEEKLY_GOAL_MIN_MINUTES &&
      storedValue <= WEEKLY_GOAL_MAX_MINUTES
      ? storedValue
      : null;
  }

  if (typeof storedValue === "string") {
    return parseWeeklyGoalInput(storedValue);
  }

  return null;
}

/**
 * Returns the local "YYYY-MM-DD" date of the Monday starting the week containing today.
 */
function getWeekStartDate(today) {
  const cursor = crearFechaLocal(today);
  const weekday = cursor.getDay();
  const daysSinceMonday = weekday === 0 ? 6 : weekday - 1;
  cursor.setDate(cursor.getDate() - daysSinceMonday);
  return obtenerFechaLocal(cursor);
}

/**
 * Converts a non-negative duration in minutes into exact integer hundredths
 * using half-up rounding free of binary floating-point drift.
 */
function toHundredths(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return 0;
  }

  const normalized = Number(minutes.toPrecision(12));
  const scaled = normalized * 100;
  return Math.floor(scaled + 0.5 + Number.EPSILON * Math.max(1, scaled) * 16);
}

/**
 * Sums valid session minutes between the local Monday of today's week and today (inclusive),
 * rounded half-up to exact hundredths of a minute.
 */
function calculateWeeklyMinutes(sessions, today) {
  if (!Array.isArray(sessions) || !isValidIsoDate(today)) {
    return 0;
  }

  const weekStart = getWeekStartDate(today);
  let rawSum = 0;

  for (const rawSession of sessions) {
    const normalized = normalizarSesion(rawSession);
    if (!normalized) {
      continue;
    }

    if (!isValidIsoDate(normalized.date) || normalized.date < weekStart || normalized.date > today) {
      continue;
    }

    rawSum += normalized.minutes;
  }

  return toHundredths(rawSum) / 100;
}

/**
 * Formats a non-negative duration using Spanish comma decimals, up to 2 decimals,
 * without trailing zeros or thousands separators.
 */
function formatSpanishNumber(minutes) {
  const hundredths = toHundredths(minutes);
  const whole = Math.floor(hundredths / 100);
  const frac = hundredths % 100;

  if (frac === 0) {
    return String(whole);
  }
  if (frac % 10 === 0) {
    return `${whole},${frac / 10}`;
  }
  return `${whole},${String(frac).padStart(2, "0")}`;
}

/**
 * Formats a duration in minutes using Spanish decimal formatting followed by " min".
 */
function formatMinutesSpanish(minutes) {
  return `${formatSpanishNumber(minutes)} min`;
}

/**
 * Calculates weekly goal progress, exact integer percentage, clamped bar fill (0..100),
 * remaining/extra minutes in integer hundredths, and Spanish UI/ARIA texts.
 */
function calculateWeeklyGoalProgress(sessions, rawGoal, today) {
  const goalMinutes = normalizeStoredWeeklyGoal(rawGoal);
  const studiedMinutes = calculateWeeklyMinutes(sessions, today);
  const studiedHundredths = toHundredths(studiedMinutes);

  if (goalMinutes === null) {
    return {
      hasGoal: false,
      goalMinutes: null,
      studiedMinutes,
      status: "none",
      percent: null,
      barFillPercent: 0,
      remainingMinutes: null,
      extraMinutes: null,
      summaryText: formatMinutesSpanish(studiedMinutes),
      percentText: "",
      statusText: "",
      ariaValueNow: 0,
      ariaValueText: "",
    };
  }

  const goalHundredths = goalMinutes * 100;
  const remainingHundredths = Math.max(0, goalHundredths - studiedHundredths);
  const extraHundredths = Math.max(0, studiedHundredths - goalHundredths);
  const remainingMinutes = remainingHundredths / 100;
  const extraMinutes = extraHundredths / 100;

  let status = "pending";
  if (studiedHundredths === goalHundredths) {
    status = "achieved";
  } else if (studiedHundredths > goalHundredths) {
    status = "exceeded";
  }

  const percent = Math.floor(studiedHundredths / goalMinutes);
  const barFillPercent = Math.min(100, studiedHundredths / goalMinutes);
  const summaryText = `${formatSpanishNumber(studiedMinutes)} / ${goalMinutes} min`;
  const percentText = `${percent} %`;

  let statusText;
  if (status === "pending") {
    statusText =
      remainingHundredths === 100
        ? "Falta 1 min"
        : `Faltan ${formatSpanishNumber(remainingMinutes)} min`;
  } else if (status === "achieved") {
    statusText = "¡Objetivo cumplido!";
  } else {
    statusText = `¡Objetivo cumplido! (+${formatSpanishNumber(extraMinutes)} min)`;
  }

  const ariaValueNow =
    status === "pending"
      ? Math.min(99.99, Math.floor((studiedHundredths * 100) / goalMinutes) / 100)
      : 100;
  const ariaValueText = `${formatSpanishNumber(studiedMinutes)} de ${goalMinutes} min, ${percentText}, ${statusText}`;

  return {
    hasGoal: true,
    goalMinutes,
    studiedMinutes,
    status,
    percent,
    barFillPercent,
    remainingMinutes,
    extraMinutes,
    summaryText,
    percentText,
    statusText,
    ariaValueNow,
    ariaValueText,
  };
}

/**
 * Normalizes a stored theme preference string to "light" or "dark", or returns null if invalid.
 */
function normalizeStoredTheme(rawValue) {
  if (typeof rawValue !== "string") {
    return null;
  }

  const normalized = rawValue.trim().toLowerCase();
  if (normalized === THEME_LIGHT || normalized === THEME_DARK) {
    return normalized;
  }

  return null;
}

/**
 * Resolves the effective theme giving priority to a valid manual preference over the system preference.
 */
function resolveEffectiveTheme(storedPreference, systemPrefersDark) {
  const manualTheme = normalizeStoredTheme(storedPreference);
  if (manualTheme !== null) {
    return manualTheme;
  }

  return systemPrefersDark === true ? THEME_DARK : THEME_LIGHT;
}

/**
 * Returns the opposite theme for toggling between light and dark modes.
 */
function getNextTheme(currentTheme) {
  return normalizeStoredTheme(currentTheme) === THEME_DARK
    ? THEME_LIGHT
    : THEME_DARK;
}

/**
 * Unifies CRLF and CR line breaks to a single LF unit (1 UTF-16 code unit).
 */
function normalizeLineBreaks(text) {
  if (typeof text !== "string") {
    return "";
  }
  return text.replace(/\r\n|\r/g, "\n");
}

/**
 * Truncates text to at most maxLen UTF-16 code units without splitting a Unicode surrogate pair.
 */
function truncateSafeUtf16(text, maxLen = NOTE_MAX_LENGTH) {
  if (typeof text !== "string" || maxLen <= 0) {
    return "";
  }
  if (text.length <= maxLen) {
    return text;
  }

  const lastUnit = text.charCodeAt(maxLen - 1);
  const nextUnit = text.charCodeAt(maxLen);
  if (
    lastUnit >= 0xd800 &&
    lastUnit <= 0xdbff &&
    nextUnit >= 0xdc00 &&
    nextUnit <= 0xdfff
  ) {
    return text.slice(0, maxLen - 1);
  }

  return text.slice(0, maxLen);
}

/**
 * Trims Unicode whitespace, line breaks, and zero-width spaces (U+200B) from both ends.
 */
function trimNoteEdges(text) {
  if (typeof text !== "string") {
    return "";
  }
  return text.replace(/^[\s\u200B]+|[\s\u200B]+$/g, "");
}

/**
 * Normalizes an optional session note and returns null when empty or non-string.
 */
function normalizeSessionNote(rawNote, maxLen = NOTE_MAX_LENGTH) {
  if (typeof rawNote !== "string") {
    return null;
  }

  let value = trimNoteEdges(normalizeLineBreaks(rawNote));
  if (!value) {
    return null;
  }

  if (value.length > maxLen) {
    value = trimNoteEdges(truncateSafeUtf16(value, maxLen));
  }

  return value || null;
}

/**
 * Computes the live UTF-16 character counter state using unified line breaks without trimming edges.
 */
function getNoteCounterState(
  rawText,
  maxLen = NOTE_MAX_LENGTH,
  warnThreshold = NOTE_WARN_THRESHOLD
) {
  const count = normalizeLineBreaks(rawText).length;
  if (count > maxLen) {
    return { count, status: "overflow", label: NOTE_COUNTER_LIMIT_LABEL };
  }
  if (count === maxLen) {
    return { count, status: "limit", label: NOTE_COUNTER_LIMIT_LABEL };
  }
  if (count >= warnThreshold) {
    return { count, status: "warning", label: NOTE_COUNTER_WARN_LABEL };
  }
  return { count, status: "normal", label: "" };
}

/**
 * Counts signed local calendar days between two strict "YYYY-MM-DD" dates using local noon iteration.
 * Returns null if either date is invalid, and a negative count if fromIsoDate is after toIsoDate.
 */
function getCalendarDaysBetween(fromIsoDate, toIsoDate) {
  if (!isValidIsoDate(fromIsoDate) || !isValidIsoDate(toIsoDate)) {
    return null;
  }
  if (fromIsoDate === toIsoDate) {
    return 0;
  }

  const isForward = fromIsoDate < toIsoDate;
  const start = isForward ? fromIsoDate : toIsoDate;
  const end = isForward ? toIsoDate : fromIsoDate;
  const cursor = crearFechaLocal(start);
  let days = 0;

  while (obtenerFechaLocal(cursor) !== end) {
    cursor.setDate(cursor.getDate() + 1);
    days += 1;
  }

  return isForward ? days : -days;
}

/**
 * Normalizes the stored 30-day cleanup preference into "enabled", "disabled", or fail-safe "corrupt".
 */
function normalizeCleanupPreference(rawValue) {
  if (rawValue === null || rawValue === "true") {
    return "enabled";
  }
  if (rawValue === "false") {
    return "disabled";
  }
  return "corrupt";
}

/**
 * Decides whether automatic note cleanup should run on initial load (fail-safe: enabled and >= 30 days).
 */
function shouldClearNotes(lastVisitIso, cleanupState, today) {
  if (
    cleanupState !== "enabled" ||
    !isValidIsoDate(today) ||
    !isValidIsoDate(lastVisitIso)
  ) {
    return false;
  }

  const days = getCalendarDaysBetween(lastVisitIso, today);
  return days !== null && days >= NOTES_CLEANUP_DAYS;
}

/**
 * Removes note and legacy nota properties from raw session objects without mutating inputs.
 * Counts in removedCount only valid, non-future sessions that contained a valid non-empty note.
 */
function clearSessionNotes(rawSessions, today) {
  if (!Array.isArray(rawSessions)) {
    return { sessions: [], removedCount: 0, changed: false };
  }

  const todayValid = isValidIsoDate(today);
  const sessions = [];
  let removedCount = 0;
  let changed = false;

  for (const rawSession of rawSessions) {
    if (!rawSession || typeof rawSession !== "object" || Array.isArray(rawSession)) {
      sessions.push(rawSession);
      continue;
    }

    const hasNote = Object.prototype.hasOwnProperty.call(rawSession, "note");
    const hasNota = Object.prototype.hasOwnProperty.call(rawSession, "nota");

    if (hasNote || hasNota) {
      const normalized = normalizarSesion(rawSession);
      if (
        normalized &&
        todayValid &&
        isValidIsoDate(normalized.date) &&
        normalized.date <= today &&
        typeof normalized.note === "string"
      ) {
        removedCount += 1;
      }

      const copy = { ...rawSession };
      delete copy.note;
      delete copy.nota;
      sessions.push(copy);
      changed = true;
    } else {
      sessions.push(rawSession);
    }
  }

  return { sessions, removedCount, changed };
}

/**
 * Formats the exact Spanish cleanup notice for the number of removed valid notes.
 */
function formatCleanupNotice(removedCount) {
  if (!Number.isFinite(removedCount) || removedCount <= 0) {
    return "";
  }
  if (removedCount === 1) {
    return "Se ha eliminado 1 nota tras 30 o más días sin entrar.";
  }
  return `Se han eliminado ${removedCount} notas tras 30 o más días sin entrar.`;
}

/**
 * Builds a deterministic in-memory key to preserve expanded note state without persisting IDs.
 */
function buildSessionNoteKey(session, occurrence) {
  return `${session.date}|${session.topic}|${session.minutes}|${session.note || ""}|${occurrence}`;
}

// --- Exportación condicional para pruebas con node --test (sin romper file://) ---
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    obtenerFechaLocal,
    crearFechaLocal,
    formatearFechaLegible,
    isoAFechaEsp,
    fechaEspAIso,
    normalizarSesion,
    isValidIsoDate,
    getHeatmapStartDate,
    getIntensityLevel,
    aggregateDailyMinutes,
    getMonthLabels,
    buildHeatmapData,
    formatHeatmapDetail,
    calcularRacha,
    calcularMejorRacha,
    calcularMinutosSemana,
    calcularDiasMes,
    ordenarSesiones,
    parseWeeklyGoalInput,
    normalizeStoredWeeklyGoal,
    getWeekStartDate,
    toHundredths,
    calculateWeeklyMinutes,
    formatSpanishNumber,
    formatMinutesSpanish,
    calculateWeeklyGoalProgress,
    normalizeStoredTheme,
    resolveEffectiveTheme,
    getNextTheme,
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
  };
}

// --- Interfaz y persistencia (solo en navegador) ---
if (typeof document !== "undefined") {
  const elementoRachaNumero = document.getElementById("racha-numero");
  const elementoRachaTexto = document.getElementById("racha-texto");
  const elementoMejorRachaNumero = document.getElementById("mejor-racha-numero");
  const elementoMejorRachaTexto = document.getElementById("mejor-racha-texto");
  const elementoMinutosSemana = document.getElementById("minutos-semana");
  const weeklyGoalTrigger = document.getElementById("weekly-goal-trigger");
  const weeklyGoalProgress = document.getElementById("weekly-goal-progress");
  const weeklyGoalBar = document.getElementById("weekly-goal-bar");
  const weeklyGoalBarFill = document.getElementById("weekly-goal-bar-fill");
  const weeklyGoalPercent = document.getElementById("weekly-goal-percent");
  const weeklyGoalStatus = document.getElementById("weekly-goal-status");
  const weeklyGoalForm = document.getElementById("weekly-goal-form");
  const weeklyGoalInput = document.getElementById("weekly-goal-input");
  const weeklyGoalCancel = document.getElementById("weekly-goal-cancel");
  const weeklyGoalRemove = document.getElementById("weekly-goal-remove");
  const weeklyGoalError = document.getElementById("weekly-goal-error");
  const elementoDiasMes = document.getElementById("dias-mes");
  const heatmapScroll = document.getElementById("heatmap-scroll");
  const heatmapMonths = document.getElementById("heatmap-months");
  const heatmapGrid = document.getElementById("heatmap-grid");
  const heatmapDetail = document.getElementById("heatmap-detail");
  const formulario = document.getElementById("formulario-sesion");
  const inputFecha = document.getElementById("fecha");
  const inputFechaPicker = document.getElementById("fecha-picker");
  const botonCalendario = document.getElementById("boton-calendario");
  const inputTema = document.getElementById("tema");
  const inputMinutos = document.getElementById("minutos");
  const inputNota = document.getElementById("nota");
  const notaEstadoVisual = document.getElementById("nota-estado-visual");
  const notaContador = document.getElementById("nota-contador");
  const notaAnuncioLimite = document.getElementById("nota-anuncio-limite");
  const mensajeError = document.getElementById("mensaje-error");
  const listaSesiones = document.getElementById("lista-sesiones");
  const estadoVacio = document.getElementById("estado-vacio");
  const notesCleanupToggle = document.getElementById("notes-cleanup-toggle");
  const notesCleanupNotice = document.getElementById("notes-cleanup-notice");
  const notesCleanupNoticeText = document.getElementById("notes-cleanup-notice-text");
  const notesCleanupNoticeClose = document.getElementById("notes-cleanup-notice-close");
  const themeToggle = document.getElementById("theme-toggle");
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  let hasScrolledHeatmapToEnd = false;
  let themeTransitionTimer = null;
  let lastNoteCounterStatus = "normal";
  const expandedNoteKeys = new Set();
  let renderedNoteEntries = [];
  let noteOverflowFrame = null;

  function getMediaQueryList(query) {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return null;
    }

    try {
      return window.matchMedia(query);
    } catch {
      return null;
    }
  }

  function subscribeMediaQuery(mediaQueryList, listener) {
    if (!mediaQueryList) {
      return;
    }

    if (typeof mediaQueryList.addEventListener === "function") {
      mediaQueryList.addEventListener("change", listener);
    } else if (typeof mediaQueryList.addListener === "function") {
      mediaQueryList.addListener(listener);
    }
  }

  const darkMediaQuery = getMediaQueryList("(prefers-color-scheme: dark)");
  const reducedMotionQuery = getMediaQueryList("(prefers-reduced-motion: reduce)");

  function loadStoredTheme() {
    try {
      return normalizeStoredTheme(localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      return null;
    }
  }

  function saveStoredTheme(theme) {
    const normalized = normalizeStoredTheme(theme);
    if (normalized === null) {
      return false;
    }

    try {
      localStorage.setItem(THEME_STORAGE_KEY, normalized);
      return true;
    } catch {
      return false;
    }
  }

  function getSystemPrefersDark() {
    try {
      return Boolean(darkMediaQuery && darkMediaQuery.matches === true);
    } catch {
      return false;
    }
  }

  function getPrefersReducedMotion() {
    try {
      return Boolean(reducedMotionQuery && reducedMotionQuery.matches === true);
    } catch {
      return false;
    }
  }

  function clearThemeTransition() {
    if (themeTransitionTimer !== null) {
      clearTimeout(themeTransitionTimer);
      themeTransitionTimer = null;
    }
    document.documentElement.classList.remove("theme-transition");
  }

  function applyTheme(theme, animate) {
    const nextTheme =
      normalizeStoredTheme(theme) === THEME_DARK ? THEME_DARK : THEME_LIGHT;

    if (animate && !getPrefersReducedMotion()) {
      if (themeTransitionTimer !== null) {
        clearTimeout(themeTransitionTimer);
      }
      document.documentElement.classList.add("theme-transition");
      void document.documentElement.offsetWidth;
      themeTransitionTimer = setTimeout(
        clearThemeTransition,
        THEME_TRANSITION_MS + 30
      );
    } else {
      clearThemeTransition();
    }

    document.documentElement.setAttribute("data-theme", nextTheme);
    if (themeToggle) {
      themeToggle.setAttribute("aria-checked", String(nextTheme === THEME_DARK));
    }
    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", THEME_META_COLORS[nextTheme]);
    }
  }

  function readRawSessionsSafe() {
    try {
      const datosGuardados = localStorage.getItem(CLAVE_STORAGE);
      if (!datosGuardados) {
        return { ok: true, rawSessions: [] };
      }
      const sesiones = JSON.parse(datosGuardados);
      if (!Array.isArray(sesiones)) {
        return { ok: false, rawSessions: [] };
      }
      return { ok: true, rawSessions: sesiones };
    } catch {
      return { ok: false, rawSessions: [] };
    }
  }

  function guardarSesiones(sesiones) {
    try {
      localStorage.setItem(CLAVE_STORAGE, JSON.stringify(sesiones));
      return true;
    } catch {
      return false;
    }
  }

  function loadCleanupPreference() {
    let raw;
    try {
      raw = localStorage.getItem(NOTES_CLEANUP_ENABLED_KEY);
    } catch {
      return "corrupt";
    }
    return normalizeCleanupPreference(raw);
  }

  function saveCleanupPreference(enabled) {
    try {
      localStorage.setItem(NOTES_CLEANUP_ENABLED_KEY, enabled ? "true" : "false");
      return true;
    } catch {
      return false;
    }
  }

  function loadLastVisitSafe() {
    try {
      return { ok: true, value: localStorage.getItem(LAST_VISIT_STORAGE_KEY) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function saveLastVisit(isoDate) {
    if (!isValidIsoDate(isoDate)) {
      return false;
    }
    try {
      localStorage.setItem(LAST_VISIT_STORAGE_KEY, isoDate);
      return true;
    } catch {
      return false;
    }
  }

  function loadWeeklyGoal() {
    try {
      return normalizeStoredWeeklyGoal(localStorage.getItem(WEEKLY_GOAL_STORAGE_KEY));
    } catch {
      return null;
    }
  }

  function saveWeeklyGoal(goalMinutes) {
    const normalizedGoal = normalizeStoredWeeklyGoal(goalMinutes);
    if (normalizedGoal === null) {
      return false;
    }

    try {
      localStorage.setItem(WEEKLY_GOAL_STORAGE_KEY, String(normalizedGoal));
      return true;
    } catch {
      return false;
    }
  }

  function removeWeeklyGoal() {
    try {
      localStorage.removeItem(WEEKLY_GOAL_STORAGE_KEY);
      return true;
    } catch {
      return false;
    }
  }

  function mostrarError(texto) {
    mensajeError.textContent = texto;
    mensajeError.hidden = false;
  }

  function limpiarError() {
    mensajeError.textContent = "";
    mensajeError.hidden = true;
  }

  function formatearUnidadDias(cantidad) {
    return cantidad === 1 ? "día" : "días";
  }

  function renderizarRacha(sesiones) {
    const rachaActual = calcularRacha(sesiones);
    const mejorRacha = calcularMejorRacha(sesiones);

    elementoRachaNumero.textContent = String(rachaActual);
    elementoRachaTexto.textContent = formatearUnidadDias(rachaActual);

    elementoMejorRachaNumero.textContent = String(mejorRacha);
    elementoMejorRachaTexto.textContent = formatearUnidadDias(mejorRacha);
  }

  function showWeeklyGoalError(message, markInvalid = false) {
    if (!weeklyGoalError.hidden && weeklyGoalError.textContent === message) {
      weeklyGoalError.textContent = "";
      void weeklyGoalError.offsetWidth;
    }
    weeklyGoalError.textContent = message;
    weeklyGoalError.hidden = false;
    if (markInvalid) {
      weeklyGoalInput.setAttribute("aria-invalid", "true");
    } else {
      weeklyGoalInput.removeAttribute("aria-invalid");
    }
  }

  function clearWeeklyGoalError() {
    weeklyGoalError.textContent = "";
    weeklyGoalError.hidden = true;
    weeklyGoalInput.removeAttribute("aria-invalid");
  }

  function renderWeeklyGoal(sessions, today = obtenerFechaLocal()) {
    const progress = calculateWeeklyGoalProgress(sessions, weeklyGoal, today);

    elementoMinutosSemana.textContent = progress.summaryText;

    weeklyGoalTrigger.hidden = isGoalEditorOpen;
    weeklyGoalTrigger.textContent = progress.hasGoal ? "Editar" : "Fijar objetivo";
    weeklyGoalTrigger.setAttribute(
      "aria-label",
      progress.hasGoal ? "Editar objetivo semanal" : "Fijar objetivo semanal"
    );

    weeklyGoalProgress.hidden = !progress.hasGoal;
    const isAchieved = progress.status === "achieved" || progress.status === "exceeded";
    weeklyGoalProgress.classList.toggle("is-achieved", progress.hasGoal && isAchieved);

    if (progress.hasGoal) {
      weeklyGoalBarFill.style.width = `${progress.barFillPercent}%`;
      weeklyGoalBar.setAttribute("aria-valuenow", String(progress.ariaValueNow));
      weeklyGoalBar.setAttribute("aria-valuetext", progress.ariaValueText);
      weeklyGoalPercent.textContent = progress.percentText;
      weeklyGoalStatus.textContent = progress.statusText;
    } else {
      weeklyGoalBarFill.style.width = "0%";
      weeklyGoalBar.setAttribute("aria-valuenow", "0");
      weeklyGoalBar.setAttribute("aria-valuetext", "");
      weeklyGoalPercent.textContent = "";
      weeklyGoalStatus.textContent = "";
    }

    weeklyGoalForm.hidden = !isGoalEditorOpen;
    weeklyGoalRemove.hidden = !progress.hasGoal;
  }

  function renderizarDiasMes(sesiones) {
    const totalDias = calcularDiasMes(sesiones);
    elementoDiasMes.textContent = `${totalDias} ${formatearUnidadDias(totalDias)}`;
  }

  function resetHeatmapDetail() {
    heatmapDetail.textContent = HEATMAP_DEFAULT_DETAIL;
  }

  function renderHeatmap(sesiones) {
    const today = obtenerFechaLocal();
    const { weeks, monthLabels } = buildHeatmapData(sesiones, today);

    heatmapMonths.innerHTML = "";
    for (const label of monthLabels) {
      const monthEl = document.createElement("span");
      monthEl.className = "heatmap-month-label";
      monthEl.textContent = label;
      heatmapMonths.append(monthEl);
    }

    heatmapGrid.innerHTML = "";
    for (const week of weeks) {
      for (const cell of week) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "heatmap-cell";

        if (cell.isFuture) {
          button.classList.add("heatmap-cell-future");
        } else {
          button.classList.add(`heatmap-level-${cell.level}`);
        }

        if (cell.isToday) {
          button.classList.add("heatmap-cell-today");
        }

        const detail = formatHeatmapDetail(cell);
        button.setAttribute("aria-label", detail);
        button.dataset.detail = detail;
        heatmapGrid.append(button);
      }
    }

    if (!hasScrolledHeatmapToEnd) {
      heatmapScroll.scrollLeft = heatmapScroll.scrollWidth;
      hasScrolledHeatmapToEnd = true;
    }
  }

  function updateNoteOverflowStates() {
    if (renderedNoteEntries.length === 0) {
      return;
    }

    // Batch 1 (write): clamp all notes temporarily to measure 2-line overflow accurately.
    for (const entry of renderedNoteEntries) {
      entry.noteElement.classList.add("is-clamped");
    }

    // Batch 2 (read): measure heights in one pass to avoid layout thrashing.
    const overflowStates = renderedNoteEntries.map(
      (entry) => entry.noteElement.scrollHeight > entry.noteElement.clientHeight + 1
    );

    // Batch 3 (write): apply final visibility, clamp class, and ARIA state.
    for (let i = 0; i < renderedNoteEntries.length; i += 1) {
      const entry = renderedNoteEntries[i];
      const overflows = overflowStates[i];
      const isExpanded = expandedNoteKeys.has(entry.noteKey);

      if (overflows) {
        entry.noteElement.classList.toggle("is-clamped", !isExpanded);
        entry.toggleButton.hidden = false;
        entry.toggleButton.setAttribute("aria-expanded", String(isExpanded));
        entry.toggleButton.textContent = isExpanded ? "Ver menos" : "Ver más";
      } else {
        entry.noteElement.classList.remove("is-clamped");
        entry.toggleButton.hidden = true;
        entry.toggleButton.setAttribute("aria-expanded", "false");
      }
    }
  }

  function scheduleNoteOverflowUpdate() {
    if (noteOverflowFrame !== null) {
      return;
    }

    if (
      typeof window !== "undefined" &&
      typeof window.requestAnimationFrame === "function"
    ) {
      noteOverflowFrame = window.requestAnimationFrame(() => {
        noteOverflowFrame = null;
        updateNoteOverflowStates();
      });
    } else {
      updateNoteOverflowStates();
    }
  }

  function renderizarSesiones(sesiones) {
    const sesionesOrdenadas = ordenarSesiones(sesiones);
    listaSesiones.innerHTML = "";
    renderedNoteEntries = [];

    if (sesionesOrdenadas.length === 0) {
      estadoVacio.hidden = false;
      return;
    }

    estadoVacio.hidden = true;

    // Assign occurrence indices in registration order so new duplicates added on top
    // never shift the temporal expansion key of existing sessions.
    const occurrenceCounts = new Map();
    const noteKeysBySession = new Map();
    for (const sesion of sesiones) {
      if (!sesion || typeof sesion.note !== "string" || !sesion.note) {
        continue;
      }

      const baseKey = buildSessionNoteKey(sesion, 0);
      const occurrence = (occurrenceCounts.get(baseKey) || 0) + 1;
      occurrenceCounts.set(baseKey, occurrence);

      const noteKey = buildSessionNoteKey(sesion, occurrence);
      const existingKeys = noteKeysBySession.get(sesion);
      if (existingKeys) {
        existingKeys.push(noteKey);
      } else {
        noteKeysBySession.set(sesion, [noteKey]);
      }
    }

    let noteElementIndex = 0;

    for (const sesion of sesionesOrdenadas) {
      const item = document.createElement("li");
      item.className = "sesion-item";

      const info = document.createElement("div");
      info.className = "sesion-info";

      const tema = document.createElement("p");
      tema.className = "sesion-tema";
      tema.textContent = sesion.topic;

      const fecha = document.createElement("p");
      fecha.className = "sesion-fecha";
      fecha.textContent = formatearFechaLegible(sesion.date);

      const minutos = document.createElement("span");
      minutos.className = "sesion-minutos";
      minutos.textContent = `${sesion.minutes} min`;

      info.append(tema, fecha);

      if (typeof sesion.note === "string" && sesion.note) {
        const queuedKeys = noteKeysBySession.get(sesion);
        const noteKey =
          queuedKeys && queuedKeys.length > 0
            ? queuedKeys.pop()
            : buildSessionNoteKey(sesion, 1);
        const isExpanded = expandedNoteKeys.has(noteKey);
        noteElementIndex += 1;

        const noteBlock = document.createElement("div");
        noteBlock.className = "sesion-nota-bloque";
        noteBlock.dataset.noteKey = noteKey;

        const noteElement = document.createElement("p");
        noteElement.className = "sesion-nota";
        noteElement.id = `sesion-nota-${noteElementIndex}`;
        noteElement.textContent = sesion.note;
        if (!isExpanded) {
          noteElement.classList.add("is-clamped");
        }

        const toggleButton = document.createElement("button");
        toggleButton.type = "button";
        toggleButton.className = "sesion-nota-toggle";
        toggleButton.hidden = true;
        toggleButton.setAttribute("aria-controls", noteElement.id);
        toggleButton.setAttribute("aria-expanded", String(isExpanded));
        toggleButton.textContent = isExpanded ? "Ver menos" : "Ver más";

        toggleButton.addEventListener("click", () => {
          const nextExpanded = !expandedNoteKeys.has(noteKey);
          if (nextExpanded) {
            expandedNoteKeys.add(noteKey);
          } else {
            expandedNoteKeys.delete(noteKey);
          }

          noteElement.classList.toggle("is-clamped", !nextExpanded);
          toggleButton.setAttribute("aria-expanded", String(nextExpanded));
          toggleButton.textContent = nextExpanded ? "Ver menos" : "Ver más";
          toggleButton.focus();
        });

        noteBlock.append(noteElement, toggleButton);
        info.append(noteBlock);
        renderedNoteEntries.push({ noteElement, toggleButton, noteKey });
      }

      item.append(info, minutos);
      listaSesiones.append(item);
    }

    scheduleNoteOverflowUpdate();
  }

  function renderizarTodo(sesiones) {
    const hoy = obtenerFechaLocal();
    renderizarRacha(sesiones);
    renderWeeklyGoal(sesiones, hoy);
    renderizarDiasMes(sesiones);
    renderHeatmap(sesiones);
    renderizarSesiones(sesiones);
  }

  function prepararFechaPorDefecto() {
    const hoy = obtenerFechaLocal();
    inputFecha.value = isoAFechaEsp(hoy);
    inputFechaPicker.value = hoy;
    inputFechaPicker.max = hoy;
  }

  function showCellDetail(target) {
    const cellButton = target.closest(".heatmap-cell");
    if (!cellButton) {
      return;
    }
    heatmapDetail.textContent = cellButton.dataset.detail;
  }

  function showCleanupNotice(message) {
    if (!notesCleanupNotice || !notesCleanupNoticeText || !message) {
      return;
    }
    notesCleanupNoticeText.textContent = message;
    notesCleanupNotice.hidden = false;
  }

  function hideCleanupNotice() {
    if (!notesCleanupNotice || !notesCleanupNoticeText) {
      return;
    }
    notesCleanupNoticeText.textContent = "";
    notesCleanupNotice.hidden = true;
  }

  function updateNoteCounter() {
    if (!inputNota || !notaContador) {
      return;
    }

    const state = getNoteCounterState(inputNota.value);
    notaContador.textContent = `${state.count} / ${NOTE_MAX_LENGTH}`;
    notaContador.classList.toggle("is-warning", state.status === "warning");
    notaContador.classList.toggle("is-limit", state.status === "limit");
    notaContador.classList.toggle("is-overflow", state.status === "overflow");

    if (notaEstadoVisual) {
      notaEstadoVisual.classList.toggle("is-warning", state.status === "warning");
      notaEstadoVisual.classList.toggle("is-limit", state.status === "limit");
      notaEstadoVisual.classList.toggle("is-overflow", state.status === "overflow");
      if (state.label) {
        notaEstadoVisual.textContent = state.label;
        notaEstadoVisual.hidden = false;
      } else {
        notaEstadoVisual.textContent = "";
        notaEstadoVisual.hidden = true;
      }
    }

    if (notaAnuncioLimite) {
      if (state.status === "limit" && lastNoteCounterStatus !== "limit") {
        notaAnuncioLimite.textContent = "";
        void notaAnuncioLimite.offsetWidth;
        notaAnuncioLimite.textContent = NOTE_COUNTER_LIMIT_LABEL;
      } else if (state.status !== "limit" && state.status !== "overflow") {
        notaAnuncioLimite.textContent = "";
      }
    }

    lastNoteCounterStatus = state.status;
  }

  // Limpieza automática fail-safe evaluada solo en la carga inicial (sin temporizadores)
  const initialToday = obtenerFechaLocal();
  let rawSessionsResult = readRawSessionsSafe();
  let cleanupState = loadCleanupPreference();
  const lastVisitResult = loadLastVisitSafe();
  let pendingCleanupNotice = "";

  if (rawSessionsResult.ok && lastVisitResult.ok) {
    if (cleanupState === "enabled") {
      if (shouldClearNotes(lastVisitResult.value, cleanupState, initialToday)) {
        const cleanupResult = clearSessionNotes(
          rawSessionsResult.rawSessions,
          initialToday
        );
        if (cleanupResult.changed) {
          const saved = guardarSesiones(cleanupResult.sessions);
          if (saved) {
            rawSessionsResult = { ok: true, rawSessions: cleanupResult.sessions };
            saveLastVisit(initialToday);
            if (cleanupResult.removedCount > 0) {
              pendingCleanupNotice = formatCleanupNotice(cleanupResult.removedCount);
            }
          }
        } else {
          saveLastVisit(initialToday);
        }
      } else {
        saveLastVisit(initialToday);
      }
    } else if (cleanupState === "disabled") {
      saveLastVisit(initialToday);
    }
  }

  // Mantiene compatibilidad si había sesiones guardadas con { fecha, tema, minutos, nota }
  const sesiones = rawSessionsResult.rawSessions.map(normalizarSesion).filter(Boolean);
  let weeklyGoal = loadWeeklyGoal();
  let isGoalEditorOpen = false;

  function openWeeklyGoalEditor() {
    isGoalEditorOpen = true;
    clearWeeklyGoalError();
    weeklyGoalInput.value = weeklyGoal === null ? "" : String(weeklyGoal);
    renderWeeklyGoal(sesiones);
    weeklyGoalInput.focus();
  }

  function cancelWeeklyGoalEditor() {
    isGoalEditorOpen = false;
    clearWeeklyGoalError();
    weeklyGoalInput.value = weeklyGoal === null ? "" : String(weeklyGoal);
    renderWeeklyGoal(sesiones);
    weeklyGoalTrigger.focus();
  }

  weeklyGoalTrigger.addEventListener("click", openWeeklyGoalEditor);

  weeklyGoalForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const parsedGoal = parseWeeklyGoalInput(weeklyGoalInput.value);
    if (parsedGoal === null) {
      showWeeklyGoalError(WEEKLY_GOAL_INVALID_ERROR, true);
      weeklyGoalInput.focus();
      return;
    }

    if (!saveWeeklyGoal(parsedGoal)) {
      showWeeklyGoalError(WEEKLY_GOAL_STORAGE_ERROR, false);
      weeklyGoalInput.focus();
      return;
    }

    weeklyGoal = parsedGoal;
    isGoalEditorOpen = false;
    clearWeeklyGoalError();
    renderWeeklyGoal(sesiones);
    weeklyGoalTrigger.focus();
  });

  weeklyGoalInput.addEventListener("input", () => {
    clearWeeklyGoalError();
  });

  weeklyGoalCancel.addEventListener("click", cancelWeeklyGoalEditor);

  weeklyGoalForm.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isGoalEditorOpen) {
      event.preventDefault();
      cancelWeeklyGoalEditor();
    }
  });

  weeklyGoalRemove.addEventListener("click", () => {
    if (!removeWeeklyGoal()) {
      showWeeklyGoalError(WEEKLY_GOAL_STORAGE_ERROR, false);
      weeklyGoalInput.focus();
      return;
    }

    weeklyGoal = null;
    isGoalEditorOpen = false;
    clearWeeklyGoalError();
    weeklyGoalInput.value = "";
    renderWeeklyGoal(sesiones);
    weeklyGoalTrigger.focus();
  });

  heatmapGrid.addEventListener("pointerover", (event) => {
    showCellDetail(event.target);
  });

  heatmapGrid.addEventListener("focusin", (event) => {
    showCellDetail(event.target);
  });

  heatmapGrid.addEventListener("click", (event) => {
    showCellDetail(event.target);
  });

  heatmapGrid.addEventListener("pointerleave", resetHeatmapDetail);
  heatmapGrid.addEventListener("focusout", resetHeatmapDetail);

  heatmapGrid.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      resetHeatmapDetail();
      if (document.activeElement && heatmapGrid.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    }
  });

  inputFecha.addEventListener("input", (evento) => {
    const alFinal = inputFecha.selectionStart === inputFecha.value.length;
    const esBorrado = evento.inputType && evento.inputType.startsWith("delete");
    if (!alFinal || esBorrado || evento.data === "/") {
      return;
    }

    // Inserta "/" automáticamente solo si el usuario escribe dígitos seguidos
    if (/^\d{1,2}\//.test(inputFecha.value) && !/^\d{2}\//.test(inputFecha.value)) {
      return;
    }

    const soloDigitos = inputFecha.value.replace(/\D/g, "").slice(0, 8);
    if (soloDigitos.length > 4) {
      inputFecha.value = `${soloDigitos.slice(0, 2)}/${soloDigitos.slice(2, 4)}/${soloDigitos.slice(4)}`;
    } else if (soloDigitos.length > 2) {
      inputFecha.value = `${soloDigitos.slice(0, 2)}/${soloDigitos.slice(2)}`;
    }
  });

  inputFecha.addEventListener("blur", () => {
    const fechaIso = fechaEspAIso(inputFecha.value);
    if (!fechaIso) {
      return;
    }
    inputFecha.value = isoAFechaEsp(fechaIso);
    if (fechaIso <= obtenerFechaLocal()) {
      inputFechaPicker.value = fechaIso;
    }
  });

  botonCalendario.addEventListener("click", () => {
    const hoy = obtenerFechaLocal();
    inputFechaPicker.max = hoy;
    const fechaActualIso = fechaEspAIso(inputFecha.value);
    inputFechaPicker.value = fechaActualIso && fechaActualIso <= hoy ? fechaActualIso : hoy;

    try {
      if (typeof inputFechaPicker.showPicker === "function") {
        inputFechaPicker.showPicker();
        return;
      }
    } catch {
      // Fallback para navegadores sin showPicker o si se bloquea la llamada
    }
    inputFechaPicker.click();
  });

  inputFechaPicker.addEventListener("change", () => {
    if (!inputFechaPicker.value) {
      return;
    }
    inputFecha.value = isoAFechaEsp(inputFechaPicker.value);
    limpiarError();
  });

  if (inputNota) {
    inputNota.addEventListener("input", () => {
      updateNoteCounter();
      if (
        !mensajeError.hidden &&
        mensajeError.textContent === NOTE_TOO_LONG_ERROR &&
        normalizeLineBreaks(inputNota.value).length <= NOTE_MAX_LENGTH
      ) {
        limpiarError();
      }
    });
  }

  if (notesCleanupToggle) {
    notesCleanupToggle.addEventListener("change", () => {
      const enabled = notesCleanupToggle.checked;
      cleanupState = enabled ? "enabled" : "disabled";
      saveCleanupPreference(enabled);
      if (enabled) {
        saveLastVisit(obtenerFechaLocal());
      }
    });
  }

  if (notesCleanupNoticeClose) {
    notesCleanupNoticeClose.addEventListener("click", () => {
      hideCleanupNotice();
      pendingCleanupNotice = "";
      if (notesCleanupToggle) {
        notesCleanupToggle.focus();
      }
    });
  }

  if (listaSesiones && typeof ResizeObserver === "function") {
    const noteResizeObserver = new ResizeObserver(() => {
      scheduleNoteOverflowUpdate();
    });
    noteResizeObserver.observe(listaSesiones);
  }

  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("resize", scheduleNoteOverflowUpdate);
  }

  if (
    document.fonts &&
    document.fonts.ready &&
    typeof document.fonts.ready.then === "function"
  ) {
    document.fonts.ready.then(() => {
      scheduleNoteOverflowUpdate();
    });
  }

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    limpiarError();

    const fechaTexto = inputFecha.value.trim();
    const topic = inputTema.value.trim();
    const minutes = Number(inputMinutos.value);
    const hoy = obtenerFechaLocal();

    if (!fechaTexto) {
      mostrarError("Introduce una fecha.");
      return;
    }

    const date = fechaEspAIso(fechaTexto);
    if (!date) {
      mostrarError("Usa el formato DD/MM/AAAA con una fecha válida.");
      return;
    }

    if (date > hoy) {
      mostrarError("La fecha no puede ser futura.");
      return;
    }

    if (!topic) {
      mostrarError("Escribe el tema que has estudiado.");
      return;
    }

    if (!Number.isFinite(minutes) || minutes <= 0) {
      mostrarError("Introduce un número de minutos mayor que 0.");
      return;
    }

    const rawNote = inputNota ? inputNota.value : "";
    if (normalizeLineBreaks(rawNote).length > NOTE_MAX_LENGTH) {
      mostrarError(NOTE_TOO_LONG_ERROR);
      updateNoteCounter();
      if (inputNota) {
        inputNota.focus();
      }
      return;
    }

    const note = normalizeSessionNote(rawNote);
    const nuevaSesion = {
      date,
      topic,
      minutes,
      ...(note !== null ? { note } : {}),
    };

    sesiones.push(nuevaSesion);
    if (!guardarSesiones(sesiones)) {
      sesiones.pop();
      mostrarError("No se pudieron guardar los datos en este navegador.");
      return;
    }

    renderizarTodo(sesiones);

    formulario.reset();
    prepararFechaPorDefecto();
    lastNoteCounterStatus = "normal";
    if (notaAnuncioLimite) {
      notaAnuncioLimite.textContent = "";
    }
    updateNoteCounter();
    inputTema.focus();
  });

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const currentTheme = document.documentElement.getAttribute("data-theme");
      const nextTheme = getNextTheme(currentTheme);
      saveStoredTheme(nextTheme);
      applyTheme(nextTheme, true);
    });
  }

  subscribeMediaQuery(darkMediaQuery, (event) => {
    if (loadStoredTheme() !== null) {
      return;
    }
    applyTheme(event && event.matches ? THEME_DARK : THEME_LIGHT, true);
  });

  subscribeMediaQuery(reducedMotionQuery, (event) => {
    if (event && event.matches) {
      clearThemeTransition();
    }
  });

  // Inicialización al cargar la página
  const initialTheme = resolveEffectiveTheme(
    loadStoredTheme(),
    getSystemPrefersDark()
  );
  applyTheme(initialTheme, false);
  if (notesCleanupToggle) {
    notesCleanupToggle.checked = cleanupState === "enabled";
  }
  if (pendingCleanupNotice) {
    showCleanupNotice(pendingCleanupNotice);
  } else {
    hideCleanupNotice();
  }
  prepararFechaPorDefecto();
  renderizarTodo(sesiones);
  updateNoteCounter();
}
