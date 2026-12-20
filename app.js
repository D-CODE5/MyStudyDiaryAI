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
const SESSION_MIN_YEAR = 1900;
const SESSION_MIN_ISO_DATE = "1900-01-01";
const SESSION_MIN_MINUTES = 0.01;
const SESSION_DATE_EMPTY_ERROR = "Introduce una fecha.";
const SESSION_DATE_INVALID_ERROR =
  "Usa el formato DD/MM/AAAA con una fecha válida.";
const SESSION_DATE_MIN_YEAR_ERROR =
  "Introduce una fecha válida a partir del año 1900.";
const SESSION_DATE_FUTURE_ERROR = "La fecha no puede ser futura.";
const SESSION_TOPIC_EMPTY_ERROR = "Escribe el tema que has estudiado.";
const SESSION_MINUTES_INVALID_ERROR =
  "Introduce un número de minutos de al menos 0.01 (usa punto para decimales).";
const SESSION_SAVE_ERROR =
  "No se pudieron guardar los cambios. Libera espacio o revisa los permisos del navegador e inténtalo de nuevo.";
const SESSION_DELETE_ERROR =
  "No se pudo eliminar la sesión. Libera espacio o revisa los permisos del navegador e inténtalo de nuevo.";
const SESSION_MISSING_ERROR =
  "Esta sesión ya no está disponible. Recarga la página si el problema continúa.";
const SESSION_STORAGE_DEGRADED_NOTICE =
  "No se pudieron leer las sesiones guardadas. La edición y el borrado están desactivados para proteger tus datos.";
const SESSION_UNSAVED_NOTICE = "Tienes cambios sin guardar en esta sesión.";
const SESSION_DELETE_CONFIRM_TEXT = "¿Eliminar esta sesión?";
const TOPIC_BREAKDOWN_DEFAULT_PERIOD = "month";
const TOPIC_BREAKDOWN_PERIODS = [
  { id: "week", label: "1 semana" },
  { id: "month", label: "Mes actual" },
  { id: "3months", label: "3 meses" },
  { id: "all", label: "Todo" },
];
const TOPIC_BREAKDOWN_EMPTY_ALL_TEXT =
  "Todavía no hay sesiones para desglosar.";
const TOPIC_BREAKDOWN_EMPTY_PERIOD_TEXT =
  "No hay sesiones registradas en este periodo.";
const TOPIC_BREAKDOWN_EMPTY_UNCOMPUTABLE_TEXT =
  "Las sesiones registradas no se pueden computar porque tienen fecha futura o datos no válidos.";
const TOPIC_BREAKDOWN_STORAGE_DEGRADED_TEXT =
  "No se pudieron leer las sesiones guardadas. El desglose no está disponible para proteger tus datos.";
const TOPIC_FILTER_CLEAR_LABEL = "Limpiar filtro";
const TOPIC_FILTER_SHOW_ALL_LABEL = "Ver todas las sesiones";
const TOPIC_FILTER_BADGE_TEXT = "Filtrado";
const TOPIC_ZERO_WIDTH_RE = /[\u200B\u200C\u200D\u2060\uFEFF]/g;
const TOPIC_SPANISH_COLLATOR = new Intl.Collator("es", {
  sensitivity: "base",
  usage: "sort",
});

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

/**
 * Parses an editable Spanish date string ("DD/MM/AAAA" or "D/M/AAAA") strictly in local time.
 * Uses setFullYear explicitly so years 0..99 are never coerced into 1900..1999.
 */
function parseEditableSpanishDate(dateText) {
  if (typeof dateText !== "string") {
    return { status: "invalid", iso: null };
  }

  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(dateText.trim());
  if (!match) {
    return { status: "invalid", iso: null };
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const localDate = new Date(0);
  localDate.setFullYear(year, month - 1, day);
  localDate.setHours(12, 0, 0, 0);

  if (
    localDate.getFullYear() !== year ||
    localDate.getMonth() !== month - 1 ||
    localDate.getDate() !== day
  ) {
    return { status: "invalid", iso: null };
  }

  if (year < SESSION_MIN_YEAR) {
    return { status: "before_min", iso: null };
  }

  const iso = obtenerFechaLocal(localDate);
  if (!isValidIsoDate(iso)) {
    return { status: "invalid", iso: null };
  }

  return { status: "ok", iso };
}

/**
 * Parses a strict positive decimal minutes string using "." as separator and minimum 0.01.
 */
function parseStrictDecimalMinutes(minutesText) {
  if (typeof minutesText !== "string") {
    return null;
  }

  const trimmed = minutesText.trim();
  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return null;
  }

  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < SESSION_MIN_MINUTES) {
    return null;
  }

  return value;
}

/**
 * Validates session draft fields in fixed order (date -> topic -> minutes -> note)
 * and returns a canonical session object without the note property when empty.
 */
function validateSessionInput(rawInput, today) {
  const input = rawInput && typeof rawInput === "object" ? rawInput : {};
  const dateRaw = typeof input.dateText === "string" ? input.dateText.trim() : "";
  const topicRaw = typeof input.topic === "string" ? input.topic.trim() : "";
  const minutesRaw = input.minutesText;
  const noteRaw = typeof input.noteText === "string" ? input.noteText : "";

  if (!dateRaw) {
    return {
      ok: false,
      field: "date",
      error: SESSION_DATE_EMPTY_ERROR,
      session: null,
    };
  }

  const parsedDate = parseEditableSpanishDate(dateRaw);
  if (parsedDate.status === "invalid") {
    return {
      ok: false,
      field: "date",
      error: SESSION_DATE_INVALID_ERROR,
      session: null,
    };
  }

  if (parsedDate.status === "before_min") {
    return {
      ok: false,
      field: "date",
      error: SESSION_DATE_MIN_YEAR_ERROR,
      session: null,
    };
  }

  if (parsedDate.iso > today) {
    return {
      ok: false,
      field: "date",
      error: SESSION_DATE_FUTURE_ERROR,
      session: null,
    };
  }

  if (!topicRaw) {
    return {
      ok: false,
      field: "topic",
      error: SESSION_TOPIC_EMPTY_ERROR,
      session: null,
    };
  }

  const minutes = parseStrictDecimalMinutes(minutesRaw);
  if (minutes === null) {
    return {
      ok: false,
      field: "minutes",
      error: SESSION_MINUTES_INVALID_ERROR,
      session: null,
    };
  }

  if (normalizeLineBreaks(noteRaw).length > NOTE_MAX_LENGTH) {
    return {
      ok: false,
      field: "note",
      error: NOTE_TOO_LONG_ERROR,
      session: null,
    };
  }

  const note = normalizeSessionNote(noteRaw);
  const session =
    note !== null
      ? { date: parsedDate.iso, topic: topicRaw, minutes, note }
      : { date: parsedDate.iso, topic: topicRaw, minutes };

  return { ok: true, field: null, error: "", session };
}

/**
 * Returns true if any normalized draft field differs from the original session
 * or if any field in the draft is currently invalid.
 */
function hasUnsavedSessionChanges(originalSession, draft) {
  if (
    !originalSession ||
    typeof originalSession !== "object" ||
    !draft ||
    typeof draft !== "object"
  ) {
    return true;
  }

  const parsedDate = parseEditableSpanishDate(draft.dateText);
  if (parsedDate.status !== "ok" || parsedDate.iso !== originalSession.date) {
    return true;
  }

  const originalTopic =
    typeof originalSession.topic === "string" ? originalSession.topic.trim() : "";
  const draftTopic = typeof draft.topic === "string" ? draft.topic.trim() : null;
  if (draftTopic === null || draftTopic === "" || draftTopic !== originalTopic) {
    return true;
  }

  const parsedMinutes = parseStrictDecimalMinutes(draft.minutesText);
  if (
    parsedMinutes === null ||
    parsedMinutes !== Number(originalSession.minutes)
  ) {
    return true;
  }

  if (
    draft.noteText !== undefined &&
    draft.noteText !== null &&
    typeof draft.noteText !== "string"
  ) {
    return true;
  }

  const rawDraftNote =
    typeof draft.noteText === "string" ? draft.noteText : "";
  if (normalizeLineBreaks(rawDraftNote).length > NOTE_MAX_LENGTH) {
    return true;
  }

  const draftNote = normalizeSessionNote(rawDraftNote);
  const originalNote = normalizeSessionNote(originalSession.note);
  if (draftNote !== originalNote) {
    return true;
  }

  return false;
}

/**
 * Builds sortable history records preserving each entry's original rawIndex.
 * Tolerates legacy formats, duplicate entries, and future or invalid dates without throwing.
 */
function buildSessionRecords(rawSessions) {
  if (!Array.isArray(rawSessions)) {
    return [];
  }

  const records = [];
  for (let rawIndex = 0; rawIndex < rawSessions.length; rawIndex += 1) {
    const session = normalizarSesion(rawSessions[rawIndex]);
    if (!session) {
      continue;
    }

    const hasValidDate = isValidIsoDate(session.date);
    const displayDateText = hasValidDate
      ? formatearFechaLegible(session.date)
      : typeof session.date === "string" && session.date.trim()
        ? session.date.trim()
        : "Fecha inválida";

    records.push({ rawIndex, session, hasValidDate, displayDateText });
  }

  records.sort((a, b) => {
    if (a.hasValidDate !== b.hasValidDate) {
      return a.hasValidDate ? -1 : 1;
    }
    const dateComparison = String(b.session.date).localeCompare(
      String(a.session.date)
    );
    if (dateComparison !== 0) {
      return dateComparison;
    }
    return b.rawIndex - a.rawIndex;
  });

  return records;
}

/**
 * Immutably replaces only rawIndex with updatedSession while preserving all other entries.
 */
function updateSessionAtIndex(rawSessions, rawIndex, updatedSession) {
  if (
    !Array.isArray(rawSessions) ||
    !Number.isInteger(rawIndex) ||
    rawIndex < 0 ||
    rawIndex >= rawSessions.length ||
    !normalizarSesion(rawSessions[rawIndex]) ||
    !normalizarSesion(updatedSession)
  ) {
    return { ok: false, sessions: rawSessions };
  }

  const sessions = rawSessions.slice();
  sessions[rawIndex] = { ...updatedSession };
  return { ok: true, sessions };
}

/**
 * Immutably removes only rawIndex while preserving all other entries.
 */
function deleteSessionAtIndex(rawSessions, rawIndex) {
  if (
    !Array.isArray(rawSessions) ||
    !Number.isInteger(rawIndex) ||
    rawIndex < 0 ||
    rawIndex >= rawSessions.length ||
    !normalizarSesion(rawSessions[rawIndex])
  ) {
    return { ok: false, sessions: rawSessions };
  }

  const sessions = rawSessions.slice();
  sessions.splice(rawIndex, 1);
  return { ok: true, sessions };
}

/**
 * Maps each rawIndex containing a valid non-empty note to its registration-order note key.
 */
function buildNoteKeysByRawIndex(rawSessions) {
  const occurrenceCounts = new Map();
  const keyByRawIndex = new Map();

  for (let rawIndex = 0; rawIndex < rawSessions.length; rawIndex += 1) {
    const normalized = normalizarSesion(rawSessions[rawIndex]);
    if (!normalized || typeof normalized.note !== "string" || !normalized.note) {
      continue;
    }

    const baseKey = buildSessionNoteKey(normalized, 0);
    const occurrence = (occurrenceCounts.get(baseKey) || 0) + 1;
    occurrenceCounts.set(baseKey, occurrence);
    keyByRawIndex.set(rawIndex, buildSessionNoteKey(normalized, occurrence));
  }

  return keyByRawIndex;
}

/**
 * Remaps expanded note keys after an immutable update or delete so duplicate siblings
 * never lose or swap their expansion state.
 */
function remapExpandedNoteKeysAfterChange(expandedKeys, oldRawSessions, action) {
  if (!(expandedKeys instanceof Set)) {
    return new Set();
  }
  if (!Array.isArray(oldRawSessions) || !action || typeof action !== "object") {
    return new Set(expandedKeys);
  }

  let changeResult;
  if (action.type === "update") {
    changeResult = updateSessionAtIndex(
      oldRawSessions,
      action.rawIndex,
      action.session
    );
  } else if (action.type === "delete") {
    changeResult = deleteSessionAtIndex(oldRawSessions, action.rawIndex);
  } else {
    return new Set(expandedKeys);
  }

  if (!changeResult.ok) {
    return new Set(expandedKeys);
  }

  const oldKeysByIndex = buildNoteKeysByRawIndex(oldRawSessions);
  const newKeysByIndex = buildNoteKeysByRawIndex(changeResult.sessions);
  const remapped = new Set();

  for (const [newIndex, newKey] of newKeysByIndex.entries()) {
    const oldIndex =
      action.type === "delete"
        ? newIndex < action.rawIndex
          ? newIndex
          : newIndex + 1
        : newIndex;
    const oldKey = oldKeysByIndex.get(oldIndex);
    if (oldKey && expandedKeys.has(oldKey)) {
      remapped.add(newKey);
    }
  }

  return remapped;
}

/**
 * Determines which control should receive focus after deleting the row at removedDisplayIndex.
 */
function getNextFocusTargetAfterDelete(orderedRawIndices, removedDisplayIndex) {
  if (
    !Array.isArray(orderedRawIndices) ||
    !Number.isInteger(removedDisplayIndex) ||
    removedDisplayIndex < 0 ||
    removedDisplayIndex >= orderedRawIndices.length
  ) {
    return { type: "topic-input", rawIndex: null };
  }

  const remaining = orderedRawIndices.slice();
  remaining.splice(removedDisplayIndex, 1);

  if (remaining.length === 0) {
    return { type: "topic-input", rawIndex: null };
  }

  const nextIndex =
    removedDisplayIndex < remaining.length
      ? removedDisplayIndex
      : remaining.length - 1;
  return { type: "delete-button", rawIndex: remaining[nextIndex] };
}

/**
 * Cleans a topic string for display by removing zero-width invisible characters
 * and trimming/collapsing all whitespace (including non-breaking spaces) into single spaces.
 */
function cleanTopicDisplay(rawTopic) {
  if (typeof rawTopic !== "string") {
    return "";
  }
  return rawTopic
    .replace(TOPIC_ZERO_WIDTH_RE, "")
    .replace(/[\s\u00A0]+/g, " ")
    .trim();
}

/**
 * Builds the grouping key for a topic: ignores case, extra whitespace, zero-width characters,
 * and diacritics, while strictly preserving ñ/Ñ distinct from n/N (precomposed or NFD).
 */
function normalizeTopicKey(rawTopic) {
  const cleaned = cleanTopicDisplay(rawTopic);
  if (!cleaned) {
    return "";
  }

  return cleaned
    .toLowerCase()
    .normalize("NFD")
    .replace(/n(\u0303)|[\u0300-\u036f]/g, (_, tildeOnN) => (tildeOnN ? "ñ" : ""))
    .normalize("NFC");
}

/**
 * Returns the inclusive local "YYYY-MM-DD" range for a topic breakdown period ending on today.
 * Uses integer calendar arithmetic for "3months" to avoid Date.setMonth overflow bugs.
 */
function getTopicPeriodRange(period, today) {
  if (!isValidIsoDate(today)) {
    return null;
  }

  const validPeriod = TOPIC_BREAKDOWN_PERIODS.some((item) => item.id === period)
    ? period
    : TOPIC_BREAKDOWN_DEFAULT_PERIOD;

  if (validPeriod === "week") {
    return { startDate: getWeekStartDate(today), endDate: today };
  }

  if (validPeriod === "month") {
    return { startDate: `${today.slice(0, 7)}-01`, endDate: today };
  }

  if (validPeriod === "3months") {
    const [year, month] = today.split("-").map(Number);
    const zeroBasedMonth = month - 1 - 2;
    const startYear = year + Math.floor(zeroBasedMonth / 12);
    const startMonth = ((zeroBasedMonth % 12) + 12) % 12 + 1;
    const startDate = `${String(startYear).padStart(4, "0")}-${String(startMonth).padStart(2, "0")}-01`;
    return { startDate, endDate: today };
  }

  return { startDate: null, endDate: today };
}

/**
 * Extracts a computable breakdown entry directly from a raw session object without mutating
 * or delegating to normalizarSesion (excludes string minutes and values below 0.01).
 */
function getComputableSessionForBreakdown(rawSession, today) {
  if (
    !rawSession ||
    typeof rawSession !== "object" ||
    Array.isArray(rawSession) ||
    !isValidIsoDate(today)
  ) {
    return null;
  }

  const date = typeof rawSession.date === "string" ? rawSession.date : rawSession.fecha;
  if (typeof date !== "string" || !isValidIsoDate(date) || date > today) {
    return null;
  }

  const rawTopic =
    typeof rawSession.topic === "string" ? rawSession.topic : rawSession.tema;
  if (typeof rawTopic !== "string") {
    return null;
  }

  const displayName = cleanTopicDisplay(rawTopic);
  const key = normalizeTopicKey(rawTopic);
  if (!displayName || !key) {
    return null;
  }

  const rawMinutes =
    rawSession.minutes !== undefined ? rawSession.minutes : rawSession.minutos;
  if (
    typeof rawMinutes !== "number" ||
    !Number.isFinite(rawMinutes) ||
    rawMinutes < SESSION_MIN_MINUTES
  ) {
    return null;
  }

  return { date, displayName, key, minutes: rawMinutes };
}

/**
 * Stabilizes positive finite minutes with toPrecision(12) to eliminate binary float drift
 * (e.g. 0.1 + 0.2 -> 0.3) without prematurely rounding hundredths.
 */
function normalizeExactMinutes(value) {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Number(value.toPrecision(12));
}

/**
 * Computes the rounded integer share of a topic over the period total (half-up)
 * plus exact unrounded barPercent and "< 1 %" handling for positive shares below 0.5 %.
 */
function calculateTopicPercent(topicMinutes, totalMinutes) {
  if (
    !Number.isFinite(topicMinutes) ||
    topicMinutes <= 0 ||
    !Number.isFinite(totalMinutes) ||
    totalMinutes <= 0
  ) {
    return {
      isLessThanOne: false,
      percent: 0,
      text: "0 %",
      barPercent: 0,
    };
  }

  const barPercent = Math.min(100, (topicMinutes * 100) / totalMinutes);
  const isLessThanOne =
    normalizeExactMinutes(topicMinutes * 200) <
    normalizeExactMinutes(totalMinutes);

  if (isLessThanOne) {
    return {
      isLessThanOne: true,
      percent: 0,
      text: "< 1 %",
      barPercent,
    };
  }

  const scaled = normalizeExactMinutes((topicMinutes * 100) / totalMinutes);
  const percent = Math.floor(
    scaled + 0.5 + Number.EPSILON * Math.max(1, scaled) * 16
  );

  return {
    isLessThanOne: false,
    percent,
    text: `${percent} %`,
    barPercent,
  };
}

/**
 * Deterministic comparator for topic breakdown items:
 * exactMinutes desc -> sessionsCount desc -> Spanish collator asc -> normalized key asc.
 */
function compareTopicItems(a, b) {
  if (b.exactMinutes !== a.exactMinutes) {
    return b.exactMinutes - a.exactMinutes;
  }
  if (b.sessionsCount !== a.sessionsCount) {
    return b.sessionsCount - a.sessionsCount;
  }
  const nameComparison = TOPIC_SPANISH_COLLATOR.compare(
    a.displayName,
    b.displayName
  );
  if (nameComparison !== 0) {
    return nameComparison;
  }
  if (a.key < b.key) {
    return -1;
  }
  if (a.key > b.key) {
    return 1;
  }
  return 0;
}

/**
 * Formats a session count in Spanish using singular "1 sesión" or plural "<N> sesiones".
 */
function formatSessionCountSpanish(count) {
  return count === 1 ? "1 sesión" : `${count} sesiones`;
}

/**
 * Formats a topic count in Spanish using singular "1 tema" or plural "<N> temas".
 */
function formatTopicCountSpanish(count) {
  return count === 1 ? "1 tema" : `${count} temas`;
}

/**
 * Formats the topic breakdown period summary using Spanish comma decimals.
 */
function formatTopicBreakdownSummary(totalMinutes, totalSessions) {
  return `${formatMinutesSpanish(totalMinutes)} · ${formatSessionCountSpanish(totalSessions)}`;
}

/**
 * Builds the pure topic breakdown result for a given local period and explicit today date.
 * Uses Map to stay immune to reserved object keys and preserves all topics without "Otros".
 */
function buildTopicBreakdown(rawSessions, period, today) {
  const periodEntry =
    TOPIC_BREAKDOWN_PERIODS.find((item) => item.id === period) ||
    TOPIC_BREAKDOWN_PERIODS.find(
      (item) => item.id === TOPIC_BREAKDOWN_DEFAULT_PERIOD
    );
  const periodId = periodEntry.id;
  const periodLabel = periodEntry.label;
  const hasAnyRawSessions = Array.isArray(rawSessions) && rawSessions.length > 0;
  const range = getTopicPeriodRange(periodId, today);

  if (!range) {
    const emptyState = !hasAnyRawSessions
      ? "no-sessions"
      : periodId === "all"
        ? "no-computable-all"
        : "no-sessions-period";
    const emptyMessage =
      emptyState === "no-sessions"
        ? TOPIC_BREAKDOWN_EMPTY_ALL_TEXT
        : emptyState === "no-computable-all"
          ? TOPIC_BREAKDOWN_EMPTY_UNCOMPUTABLE_TEXT
          : TOPIC_BREAKDOWN_EMPTY_PERIOD_TEXT;

    return {
      period: periodId,
      periodLabel,
      range: null,
      totalMinutes: 0,
      totalSessions: 0,
      summaryText: formatTopicBreakdownSummary(0, 0),
      emptyState,
      emptyMessage,
      items: [],
    };
  }

  const groups = new Map();
  let totalRawSum = 0;
  let totalSessions = 0;

  if (hasAnyRawSessions) {
    for (let rawIndex = 0; rawIndex < rawSessions.length; rawIndex += 1) {
      const entry = getComputableSessionForBreakdown(rawSessions[rawIndex], today);
      if (!entry) {
        continue;
      }
      if (range.startDate !== null && entry.date < range.startDate) {
        continue;
      }
      if (entry.date > range.endDate) {
        continue;
      }

      let group = groups.get(entry.key);
      if (!group) {
        group = {
          key: entry.key,
          rawMinutesSum: 0,
          sessionsCount: 0,
          displayName: entry.displayName,
          latestDate: entry.date,
          latestRawIndex: rawIndex,
        };
        groups.set(entry.key, group);
      } else if (
        entry.date > group.latestDate ||
        (entry.date === group.latestDate && rawIndex > group.latestRawIndex)
      ) {
        group.displayName = entry.displayName;
        group.latestDate = entry.date;
        group.latestRawIndex = rawIndex;
      }

      group.rawMinutesSum += entry.minutes;
      group.sessionsCount += 1;
      totalRawSum += entry.minutes;
      totalSessions += 1;
    }
  }

  const totalMinutes = normalizeExactMinutes(totalRawSum);
  const items = [...groups.values()]
    .map((group) => {
      const exactMinutes = normalizeExactMinutes(group.rawMinutesSum);
      const percentInfo = calculateTopicPercent(exactMinutes, totalMinutes);
      return {
        key: group.key,
        displayName: group.displayName,
        minutes: exactMinutes,
        exactMinutes,
        minutesText: formatMinutesSpanish(exactMinutes),
        sessionsCount: group.sessionsCount,
        sessionsText: formatSessionCountSpanish(group.sessionsCount),
        percent: percentInfo.percent,
        isLessThanOne: percentInfo.isLessThanOne,
        percentText: percentInfo.text,
        barPercent: percentInfo.barPercent,
      };
    })
    .sort(compareTopicItems);

  let emptyState = "none";
  let emptyMessage = "";
  if (items.length === 0) {
    if (!hasAnyRawSessions) {
      emptyState = "no-sessions";
      emptyMessage = TOPIC_BREAKDOWN_EMPTY_ALL_TEXT;
    } else if (periodId === "all") {
      emptyState = "no-computable-all";
      emptyMessage = TOPIC_BREAKDOWN_EMPTY_UNCOMPUTABLE_TEXT;
    } else {
      emptyState = "no-sessions-period";
      emptyMessage = TOPIC_BREAKDOWN_EMPTY_PERIOD_TEXT;
    }
  }

  return {
    period: periodId,
    periodLabel,
    range,
    totalMinutes,
    totalSessions,
    summaryText: formatTopicBreakdownSummary(totalMinutes, totalSessions),
    emptyState,
    emptyMessage,
    items,
  };
}

/**
 * Filters history records across the complete history by normalized topic key
 * (including future or invalid sessions that share that topic text).
 */
function filterSessionRecordsByTopic(records, topicKey) {
  if (!Array.isArray(records)) {
    return [];
  }
  if (topicKey === null || topicKey === undefined) {
    return records;
  }
  return records.filter(
    (record) =>
      record &&
      record.session &&
      normalizeTopicKey(record.session.topic) === topicKey
  );
}

/**
 * Resolves the display name for the active topic filter across the complete history:
 * computable sessions take priority over non-computable ones, then valid ISO date,
 * latest date, and highest rawIndex. Falls back to fallbackDisplayName if none remain.
 */
function resolveFilterTopicDisplayName(
  rawSessions,
  topicKey,
  today,
  fallbackDisplayName = ""
) {
  if (!Array.isArray(rawSessions) || typeof topicKey !== "string" || !topicKey) {
    return fallbackDisplayName || "";
  }

  let best = null;
  for (let rawIndex = 0; rawIndex < rawSessions.length; rawIndex += 1) {
    const raw = rawSessions[rawIndex];
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      continue;
    }

    const rawTopic = typeof raw.topic === "string" ? raw.topic : raw.tema;
    if (typeof rawTopic !== "string") {
      continue;
    }

    const displayName = cleanTopicDisplay(rawTopic);
    const key = normalizeTopicKey(rawTopic);
    if (!displayName || key !== topicKey) {
      continue;
    }

    const isComputable = getComputableSessionForBreakdown(raw, today) !== null;
    const rawDate = typeof raw.date === "string" ? raw.date : raw.fecha;
    const hasValidDate = typeof rawDate === "string" && isValidIsoDate(rawDate);
    const dateValue = hasValidDate ? rawDate : "";

    if (!best) {
      best = { displayName, isComputable, hasValidDate, dateValue, rawIndex };
      continue;
    }

    const isBetter =
      isComputable !== best.isComputable
        ? isComputable
        : hasValidDate !== best.hasValidDate
          ? hasValidDate
          : dateValue !== best.dateValue
            ? dateValue > best.dateValue
            : rawIndex > best.rawIndex;

    if (isBetter) {
      best = { displayName, isComputable, hasValidDate, dateValue, rawIndex };
    }
  }

  return best ? best.displayName : fallbackDisplayName || "";
}

/**
 * Checks whether a session would remain visible under the next filter key,
 * evaluating strictly against its saved original topic.
 */
function wouldSessionRemainVisibleUnderFilter(originalSession, nextFilterKey) {
  if (nextFilterKey === null || nextFilterKey === undefined) {
    return true;
  }
  if (
    !originalSession ||
    typeof originalSession !== "object" ||
    typeof originalSession.topic !== "string"
  ) {
    return false;
  }
  return normalizeTopicKey(originalSession.topic) === nextFilterKey;
}

/**
 * Formats the polite live-region announcement emitted when the breakdown period changes.
 */
function formatPeriodChangeAnnouncement(breakdown) {
  if (!breakdown || breakdown.totalSessions === 0) {
    const label = breakdown && breakdown.periodLabel ? breakdown.periodLabel : "";
    return `Periodo: ${label}. 0 min en 0 sesiones.`;
  }

  return `Periodo: ${breakdown.periodLabel}. ${formatMinutesSpanish(
    breakdown.totalMinutes
  )} en ${formatSessionCountSpanish(
    breakdown.totalSessions
  )}, ${formatTopicCountSpanish(breakdown.items.length)}.`;
}

/**
 * Formats the polite live-region announcement emitted when the topic filter is set or cleared.
 */
function formatFilterChangeAnnouncement(mode, displayName, count) {
  if (mode === "set") {
    return `Filtrando historial por ${displayName}. ${formatSessionCountSpanish(count)}.`;
  }
  if (!Number.isFinite(count) || count <= 0) {
    return "Filtro quitado. No hay sesiones registradas.";
  }
  return `Filtro quitado. Mostrando todas las sesiones (${formatSessionCountSpanish(count)}).`;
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
    parseEditableSpanishDate,
    parseStrictDecimalMinutes,
    validateSessionInput,
    hasUnsavedSessionChanges,
    buildSessionRecords,
    updateSessionAtIndex,
    deleteSessionAtIndex,
    buildNoteKeysByRawIndex,
    remapExpandedNoteKeysAfterChange,
    getNextFocusTargetAfterDelete,
    TOPIC_BREAKDOWN_DEFAULT_PERIOD,
    TOPIC_BREAKDOWN_PERIODS,
    TOPIC_BREAKDOWN_EMPTY_ALL_TEXT,
    TOPIC_BREAKDOWN_EMPTY_PERIOD_TEXT,
    TOPIC_BREAKDOWN_EMPTY_UNCOMPUTABLE_TEXT,
    TOPIC_BREAKDOWN_STORAGE_DEGRADED_TEXT,
    TOPIC_FILTER_CLEAR_LABEL,
    TOPIC_FILTER_SHOW_ALL_LABEL,
    TOPIC_FILTER_BADGE_TEXT,
    TOPIC_ZERO_WIDTH_RE,
    TOPIC_SPANISH_COLLATOR,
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
    filterSessionRecordsByTopic,
    resolveFilterTopicDisplayName,
    wouldSessionRemainVisibleUnderFilter,
    formatPeriodChangeAnnouncement,
    formatFilterChangeAnnouncement,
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
  const topicBreakdownPanel = document.getElementById("panel-desglose");
  const topicBreakdownTitle = document.getElementById("titulo-desglose");
  const topicBreakdownPeriodButtons = topicBreakdownPanel
    ? Array.from(topicBreakdownPanel.querySelectorAll(".desglose-periodo-btn"))
    : [];
  const topicBreakdownSummary = document.getElementById("desglose-resumen");
  const topicBreakdownState = document.getElementById("desglose-estado");
  const topicBreakdownList = document.getElementById("desglose-lista");
  const topicBreakdownLive = document.getElementById("desglose-live");
  const historyTitle = document.getElementById("titulo-sesiones");
  const topicFilterBar = document.getElementById("historial-filtro-barra");
  const topicFilterText = document.getElementById("historial-filtro-texto");
  const topicFilterClearButton = document.getElementById("historial-filtro-limpiar");
  const topicFilterEmpty = document.getElementById("historial-filtro-vacio");
  const topicFilterEmptyText = document.getElementById("historial-filtro-vacio-texto");
  const topicFilterShowAllButton = document.getElementById("historial-filtro-ver-todas");

  let hasScrolledHeatmapToEnd = false;
  let themeTransitionTimer = null;
  let lastNoteCounterStatus = "normal";
  const expandedNoteKeys = new Set();
  let renderedNoteEntries = [];
  let noteOverflowFrame = null;
  let storageDegradedNotice = null;
  let openRowState = null;
  let activeTopicPeriod = TOPIC_BREAKDOWN_DEFAULT_PERIOD;
  let activeTopicFilter = null;

  function getNormalizedSessions(sourceRawSessions = rawSessions) {
    if (!Array.isArray(sourceRawSessions)) {
      return [];
    }
    return sourceRawSessions.map(normalizarSesion).filter(Boolean);
  }

  function createActionIcon(action) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    const appendShape = (tag, attrs) => {
      const shape = document.createElementNS(svgNS, tag);
      for (const [key, value] of Object.entries(attrs)) {
        shape.setAttribute(key, value);
      }
      svg.append(shape);
    };

    if (action === "edit") {
      appendShape("path", {
        d: "M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z",
      });
      appendShape("path", { d: "m15 5 4 4" });
    } else {
      appendShape("path", { d: "M3 6h18" });
      appendShape("path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" });
      appendShape("path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" });
      appendShape("line", { x1: "10", y1: "11", x2: "10", y2: "17" });
      appendShape("line", { x1: "14", y1: "11", x2: "14", y2: "17" });
    }

    return svg;
  }

  function createCalendarIcon() {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    const appendShape = (tag, attrs) => {
      const shape = document.createElementNS(svgNS, tag);
      for (const [key, value] of Object.entries(attrs)) {
        shape.setAttribute(key, value);
      }
      svg.append(shape);
    };

    appendShape("rect", { x: "3", y: "4", width: "18", height: "18", rx: "2", ry: "2" });
    appendShape("line", { x1: "16", y1: "2", x2: "16", y2: "6" });
    appendShape("line", { x1: "8", y1: "2", x2: "8", y2: "6" });
    appendShape("line", { x1: "3", y1: "10", x2: "21", y2: "10" });

    return svg;
  }

  function applyDateAutoSlash(input, event) {
    const atEnd = input.selectionStart === input.value.length;
    const isDelete = event.inputType && event.inputType.startsWith("delete");
    if (!atEnd || isDelete || event.data === "/") {
      return;
    }

    // Inserta "/" automáticamente solo si el usuario escribe dígitos seguidos
    if (/^\d{1,2}\//.test(input.value) && !/^\d{2}\//.test(input.value)) {
      return;
    }

    const digitsOnly = input.value.replace(/\D/g, "").slice(0, 8);
    if (digitsOnly.length > 4) {
      input.value = `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2, 4)}/${digitsOnly.slice(4)}`;
    } else if (digitsOnly.length > 2) {
      input.value = `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2)}`;
    }
  }

  function findRowElement(rawIndex) {
    if (!listaSesiones || !listaSesiones.children) {
      return null;
    }
    const target = String(rawIndex);
    for (const child of listaSesiones.children) {
      if (child.dataset && child.dataset.rawIndex === target) {
        return child;
      }
    }
    return null;
  }

  function findRowActionButton(rawIndex, action) {
    const row = findRowElement(rawIndex);
    if (!row) {
      return null;
    }
    const selector =
      action === "edit" ? ".sesion-accion-editar" : ".sesion-accion-eliminar";
    return row.querySelector(selector);
  }

  function renderNoteCounterDisplay(rawText, stateEl, counterEl) {
    const state = getNoteCounterState(rawText);
    counterEl.textContent = `${state.count} / ${NOTE_MAX_LENGTH}`;
    counterEl.classList.toggle("is-warning", state.status === "warning");
    counterEl.classList.toggle("is-limit", state.status === "limit");
    counterEl.classList.toggle("is-overflow", state.status === "overflow");

    if (stateEl) {
      stateEl.classList.toggle("is-warning", state.status === "warning");
      stateEl.classList.toggle("is-limit", state.status === "limit");
      stateEl.classList.toggle("is-overflow", state.status === "overflow");
      if (state.label) {
        stateEl.textContent = state.label;
        stateEl.hidden = false;
      } else {
        stateEl.textContent = "";
        stateEl.hidden = true;
      }
    }

    return state;
  }

  function reAnnounceElement(element, message) {
    if (!element) {
      return;
    }
    if (!element.hidden && element.textContent === message) {
      element.textContent = "";
      void element.offsetWidth;
    }
    element.textContent = message;
    element.hidden = false;
  }

  function sessionExistsAtRawIndex(rawIndex) {
    return (
      Array.isArray(rawSessions) &&
      Number.isInteger(rawIndex) &&
      rawIndex >= 0 &&
      rawIndex < rawSessions.length &&
      Boolean(normalizarSesion(rawSessions[rawIndex]))
    );
  }

  function findSessionRecord(sourceRawSessions, rawIndex) {
    const records = buildSessionRecords(sourceRawSessions);
    return records.find((entry) => entry.rawIndex === rawIndex) || null;
  }

  function showInlineEditError(errorEl, message, fieldInputs, errorField) {
    if (!errorEl) {
      return;
    }
    reAnnounceElement(errorEl, message);

    for (const [key, inputEl] of Object.entries(fieldInputs)) {
      if (!inputEl) {
        continue;
      }
      if (key === errorField) {
        inputEl.setAttribute("aria-invalid", "true");
      } else {
        inputEl.removeAttribute("aria-invalid");
      }
    }
  }

  function clearInlineEditFieldError(fieldKey, errorEl, inputEl) {
    if (!openRowState || openRowState.errorField !== fieldKey) {
      return;
    }
    openRowState.errorField = null;
    openRowState.errorMessage = "";
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.hidden = true;
    }
    if (inputEl) {
      inputEl.removeAttribute("aria-invalid");
    }
  }

  function openEditRow(record) {
    if (!sessionsReadOk || (openRowState && openRowState.inFlight)) {
      return;
    }

    const initialDateText = record.hasValidDate
      ? isoAFechaEsp(record.session.date)
      : typeof record.session.date === "string"
        ? record.session.date.trim()
        : "";
    const initialNoteText =
      typeof record.session.note === "string" ? record.session.note : "";

    openRowState = {
      mode: "edit",
      rawIndex: record.rawIndex,
      originalSession: { ...record.session },
      draft: {
        dateText: initialDateText,
        topic: record.session.topic,
        minutesText: String(record.session.minutes),
        noteText: initialNoteText,
      },
      noteStatus: getNoteCounterState(initialNoteText).status,
      pendingAction: null,
      errorMessage: "",
      errorField: null,
      isMissing: false,
      inFlight: false,
    };

    renderizarSesiones(rawSessions);

    const row = findRowElement(record.rawIndex);
    const dateInput = row ? row.querySelector(".sesion-edit-input-fecha") : null;
    if (dateInput && typeof dateInput.focus === "function") {
      dateInput.focus();
    }
  }

  function cancelEditRow(rawIndex) {
    if (openRowState && openRowState.inFlight) {
      return;
    }

    openRowState = null;
    renderizarSesiones(rawSessions);

    const editButton = findRowActionButton(rawIndex, "edit");
    if (editButton && typeof editButton.focus === "function") {
      editButton.focus();
    }
  }

  function closeMissingEditRow() {
    if (openRowState && openRowState.inFlight) {
      return;
    }
    openRowState = null;
    sesiones = getNormalizedSessions(rawSessions);
    renderizarTodo(sesiones);
  }

  function openDeleteConfirmRow(record) {
    if (!sessionsReadOk || (openRowState && openRowState.inFlight)) {
      return;
    }

    openRowState = {
      mode: "delete",
      rawIndex: record.rawIndex,
      originalSession: { ...record.session },
      errorMessage: "",
      isMissing: false,
      inFlight: false,
    };

    renderizarSesiones(rawSessions);

    const row = findRowElement(record.rawIndex);
    const cancelButton = row
      ? row.querySelector(".sesion-delete-confirm .sesion-btn-secundario")
      : null;
    if (cancelButton && typeof cancelButton.focus === "function") {
      cancelButton.focus();
    }
  }

  function cancelDeleteConfirmRow(rawIndex) {
    if (openRowState && openRowState.inFlight) {
      return;
    }

    openRowState = null;
    renderizarSesiones(rawSessions);

    const deleteButton = findRowActionButton(rawIndex, "delete");
    if (deleteButton && typeof deleteButton.focus === "function") {
      deleteButton.focus();
    }
  }

  function dismissUnsavedNotice(rawIndex) {
    if (
      !openRowState ||
      openRowState.mode !== "edit" ||
      openRowState.rawIndex !== rawIndex
    ) {
      return;
    }

    openRowState.pendingAction = null;
    const row = findRowElement(rawIndex);
    if (!row) {
      return;
    }

    const notice = row.querySelector(".sesion-unsaved-notice");
    if (notice && notice.parentNode) {
      notice.parentNode.removeChild(notice);
    }

    const dateInput = row.querySelector(".sesion-edit-input-fecha");
    if (dateInput && typeof dateInput.focus === "function") {
      dateInput.focus();
    }
  }

  function discardAndRunPendingAction() {
    if (!openRowState || openRowState.inFlight || !openRowState.pendingAction) {
      return;
    }

    const pending = openRowState.pendingAction;
    openRowState = null;

    if (pending.type === "filter") {
      applyTopicFilterChange(pending);
      return;
    }

    const targetRecord = findSessionRecord(rawSessions, pending.rawIndex);
    if (!targetRecord) {
      renderizarSesiones(rawSessions);
      return;
    }

    if (pending.action === "edit") {
      openEditRow(targetRecord);
    } else {
      openDeleteConfirmRow(targetRecord);
    }
  }

  function createUnsavedNoticeElement(rawIndex) {
    const notice = document.createElement("div");
    notice.className = "sesion-unsaved-notice";
    notice.setAttribute("role", "alert");
    notice.setAttribute("aria-live", "assertive");

    const text = document.createElement("p");
    text.className = "sesion-unsaved-notice-text";
    text.textContent = SESSION_UNSAVED_NOTICE;

    const actions = document.createElement("div");
    actions.className = "sesion-unsaved-actions";

    const keepEditingBtn = document.createElement("button");
    keepEditingBtn.type = "button";
    keepEditingBtn.className = "sesion-btn sesion-btn-secundario";
    keepEditingBtn.textContent = "Seguir editando";
    keepEditingBtn.addEventListener("click", () => {
      dismissUnsavedNotice(rawIndex);
    });

    const discardBtn = document.createElement("button");
    discardBtn.type = "button";
    discardBtn.className = "sesion-btn sesion-btn-peligro";
    discardBtn.textContent = "Descartar cambios";
    discardBtn.addEventListener("click", () => {
      discardAndRunPendingAction();
    });

    actions.append(keepEditingBtn, discardBtn);
    notice.append(text, actions);
    return notice;
  }

  function syncUnsavedNoticeInOpenRow(rawIndex, reAnnounce) {
    const row = findRowElement(rawIndex);
    const form = row ? row.querySelector(".sesion-edit-form") : null;
    if (!form) {
      return;
    }

    let notice = form.querySelector(".sesion-unsaved-notice");
    if (!notice) {
      notice = createUnsavedNoticeElement(rawIndex);
      form.append(notice);
      return;
    }

    if (reAnnounce) {
      const textEl = notice.querySelector(".sesion-unsaved-notice-text");
      if (textEl) {
        reAnnounceElement(textEl, SESSION_UNSAVED_NOTICE);
      }
    }
  }

  function requestRowAction(targetAction, targetRawIndex) {
    if (!sessionsReadOk || (openRowState && openRowState.inFlight)) {
      return;
    }

    const targetRecord = findSessionRecord(rawSessions, targetRawIndex);
    if (!targetRecord) {
      return;
    }

    if (!openRowState) {
      if (targetAction === "edit") {
        openEditRow(targetRecord);
      } else {
        openDeleteConfirmRow(targetRecord);
      }
      return;
    }

    if (openRowState.mode === "delete") {
      openRowState = null;
      if (targetAction === "edit") {
        openEditRow(targetRecord);
      } else {
        openDeleteConfirmRow(targetRecord);
      }
      return;
    }

    if (openRowState.mode === "edit") {
      if (
        openRowState.rawIndex === targetRawIndex &&
        targetAction === "edit"
      ) {
        return;
      }

      if (
        !hasUnsavedSessionChanges(
          openRowState.originalSession,
          openRowState.draft
        )
      ) {
        openRowState = null;
        if (targetAction === "edit") {
          openEditRow(targetRecord);
        } else {
          openDeleteConfirmRow(targetRecord);
        }
        return;
      }

      openRowState.pendingAction = {
        type: "row",
        action: targetAction,
        rawIndex: targetRawIndex,
      };
      syncUnsavedNoticeInOpenRow(openRowState.rawIndex, true);
    }
  }

  function createDeleteConfirmPanel(rawIndex) {
    const state = openRowState;

    const panel = document.createElement("div");
    panel.className = "sesion-delete-confirm";
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", "Confirmar eliminación");

    const prompt = document.createElement("p");
    prompt.className = "sesion-delete-confirm-text";
    prompt.textContent = SESSION_DELETE_CONFIRM_TEXT;

    const errorEl = document.createElement("p");
    errorEl.className = "sesion-edit-error";
    errorEl.setAttribute("role", "alert");
    errorEl.setAttribute("aria-live", "assertive");
    errorEl.hidden = true;

    const actions = document.createElement("div");
    actions.className = "sesion-delete-confirm-actions";

    const confirmButton = document.createElement("button");
    confirmButton.type = "button";
    confirmButton.className = "sesion-btn sesion-btn-peligro";
    confirmButton.textContent = "Confirmar";

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "sesion-btn sesion-btn-secundario";
    cancelButton.textContent = "Cancelar";

    actions.append(confirmButton, cancelButton);

    let refreshButton = null;
    const ensureRefreshButton = () => {
      if (refreshButton) {
        return;
      }
      refreshButton = document.createElement("button");
      refreshButton.type = "button";
      refreshButton.className = "sesion-btn sesion-btn-secundario";
      refreshButton.textContent = "Actualizar vista";
      refreshButton.addEventListener("click", closeMissingEditRow);
      actions.append(refreshButton);
    };

    if (state && state.errorMessage) {
      errorEl.textContent = state.errorMessage;
      errorEl.hidden = false;
    }
    if (state && state.isMissing) {
      ensureRefreshButton();
    }

    cancelButton.addEventListener("click", () => {
      cancelDeleteConfirmRow(rawIndex);
    });

    panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        cancelDeleteConfirmRow(rawIndex);
      }
    });

    confirmButton.addEventListener("click", () => {
      if (
        !openRowState ||
        openRowState.mode !== "delete" ||
        openRowState.rawIndex !== rawIndex ||
        openRowState.inFlight
      ) {
        return;
      }

      if (!sessionExistsAtRawIndex(rawIndex)) {
        openRowState.errorMessage = SESSION_MISSING_ERROR;
        openRowState.isMissing = true;
        reAnnounceElement(errorEl, SESSION_MISSING_ERROR);
        ensureRefreshButton();
        return;
      }

      const allRecordsBefore = buildSessionRecords(rawSessions);
      const visibleRecordsBefore =
        activeTopicFilter !== null
          ? filterSessionRecordsByTopic(allRecordsBefore, activeTopicFilter.key)
          : allRecordsBefore;
      const orderedRawIndices = visibleRecordsBefore.map(
        (entry) => entry.rawIndex
      );
      const removedDisplayIndex = orderedRawIndices.indexOf(rawIndex);

      openRowState.inFlight = true;
      confirmButton.disabled = true;

      const previousRawSessions = rawSessions;
      const deleteResult = deleteSessionAtIndex(rawSessions, rawIndex);

      if (!deleteResult.ok) {
        openRowState.inFlight = false;
        confirmButton.disabled = false;
        openRowState.errorMessage = SESSION_MISSING_ERROR;
        openRowState.isMissing = true;
        reAnnounceElement(errorEl, SESSION_MISSING_ERROR);
        ensureRefreshButton();
        return;
      }

      if (!guardarSesiones(deleteResult.sessions)) {
        openRowState.inFlight = false;
        confirmButton.disabled = false;
        openRowState.errorMessage = SESSION_DELETE_ERROR;
        reAnnounceElement(errorEl, SESSION_DELETE_ERROR);
        if (typeof cancelButton.focus === "function") {
          cancelButton.focus();
        }
        return;
      }

      const remappedKeys = remapExpandedNoteKeysAfterChange(
        expandedNoteKeys,
        previousRawSessions,
        { type: "delete", rawIndex }
      );
      expandedNoteKeys.clear();
      for (const key of remappedKeys) {
        expandedNoteKeys.add(key);
      }

      rawSessions = deleteResult.sessions;
      sesiones = getNormalizedSessions(rawSessions);
      const focusTarget = getNextFocusTargetAfterDelete(
        orderedRawIndices,
        removedDisplayIndex
      );
      openRowState = null;

      if (activeTopicFilter !== null) {
        const totalRecordsAfter = buildSessionRecords(rawSessions);
        if (totalRecordsAfter.length === 0) {
          activeTopicFilter = null;
          renderizarTodo(sesiones);
          reAnnounceElement(
            topicBreakdownLive,
            formatFilterChangeAnnouncement("clear", "", 0)
          );
          if (inputTema && typeof inputTema.focus === "function") {
            inputTema.focus();
          }
          return;
        }

        const filteredAfter = filterSessionRecordsByTopic(
          totalRecordsAfter,
          activeTopicFilter.key
        );
        if (filteredAfter.length === 0) {
          renderizarTodo(sesiones);
          if (
            topicFilterShowAllButton &&
            typeof topicFilterShowAllButton.focus === "function"
          ) {
            topicFilterShowAllButton.focus();
          }
          return;
        }

        activeTopicFilter.lastDisplayName = resolveFilterTopicDisplayName(
          rawSessions,
          activeTopicFilter.key,
          obtenerFechaLocal(),
          activeTopicFilter.lastDisplayName
        );
        renderizarTodo(sesiones);

        const nextRawIndex =
          focusTarget.rawIndex > rawIndex
            ? focusTarget.rawIndex - 1
            : focusTarget.rawIndex;
        const nextDeleteButton = findRowActionButton(nextRawIndex, "delete");
        if (nextDeleteButton && typeof nextDeleteButton.focus === "function") {
          nextDeleteButton.focus();
        }
        return;
      }

      renderizarTodo(sesiones);

      if (focusTarget.type === "topic-input") {
        if (inputTema && typeof inputTema.focus === "function") {
          inputTema.focus();
        }
      } else {
        const nextRawIndex =
          focusTarget.rawIndex > rawIndex
            ? focusTarget.rawIndex - 1
            : focusTarget.rawIndex;
        const nextDeleteButton = findRowActionButton(
          nextRawIndex,
          "delete"
        );
        if (nextDeleteButton && typeof nextDeleteButton.focus === "function") {
          nextDeleteButton.focus();
        }
      }
    });

    panel.append(prompt, errorEl, actions);
    return panel;
  }

  function createInlineEditForm(rawIndex) {
    const state = openRowState;
    const today = obtenerFechaLocal();
    const idPrefix = `sesion-edit-${rawIndex}`;

    const form = document.createElement("form");
    form.className = "sesion-edit-form";
    form.setAttribute("novalidate", "");

    const grid = document.createElement("div");
    grid.className = "sesion-edit-grid";

    // Date field
    const dateField = document.createElement("div");
    dateField.className = "sesion-edit-field";

    const dateLabel = document.createElement("label");
    dateLabel.setAttribute("for", `${idPrefix}-fecha`);
    dateLabel.textContent = "Fecha (día/mes/año)";

    const dateSelector = document.createElement("div");
    dateSelector.className = "selector-fecha";

    const dateInput = document.createElement("input");
    dateInput.type = "text";
    dateInput.id = `${idPrefix}-fecha`;
    dateInput.className = "sesion-edit-input-fecha";
    dateInput.setAttribute("inputmode", "numeric");
    dateInput.setAttribute("maxlength", "10");
    dateInput.setAttribute("placeholder", "DD/MM/AAAA");
    dateInput.setAttribute("autocomplete", "off");
    dateInput.required = true;
    dateInput.value = state.draft.dateText;

    const calendarBtn = document.createElement("button");
    calendarBtn.type = "button";
    calendarBtn.className = "boton-calendario";
    calendarBtn.title = "Abrir calendario";
    calendarBtn.setAttribute("aria-label", "Abrir calendario");
    calendarBtn.append(createCalendarIcon());

    const datePicker = document.createElement("input");
    datePicker.type = "date";
    datePicker.className = "fecha-picker-oculto";
    datePicker.setAttribute("tabindex", "-1");
    datePicker.setAttribute("aria-hidden", "true");
    datePicker.min = SESSION_MIN_ISO_DATE;
    datePicker.max = today;
    const initialParsedDate = parseEditableSpanishDate(state.draft.dateText);
    if (initialParsedDate.status === "ok" && initialParsedDate.iso <= today) {
      datePicker.value = initialParsedDate.iso;
    }

    dateSelector.append(dateInput, calendarBtn, datePicker);
    dateField.append(dateLabel, dateSelector);

    // Minutes field
    const minutesField = document.createElement("div");
    minutesField.className = "sesion-edit-field";

    const minutesLabel = document.createElement("label");
    minutesLabel.setAttribute("for", `${idPrefix}-minutos`);
    minutesLabel.textContent = "Minutos";

    const minutesInput = document.createElement("input");
    minutesInput.type = "text";
    minutesInput.id = `${idPrefix}-minutos`;
    minutesInput.className = "sesion-edit-input-minutos";
    minutesInput.setAttribute("inputmode", "decimal");
    minutesInput.setAttribute("autocomplete", "off");
    minutesInput.setAttribute("placeholder", "Ej. 45");
    minutesInput.required = true;
    minutesInput.value = state.draft.minutesText;

    minutesField.append(minutesLabel, minutesInput);

    // Topic field (full width)
    const topicField = document.createElement("div");
    topicField.className = "sesion-edit-field sesion-edit-field-full";

    const topicLabel = document.createElement("label");
    topicLabel.setAttribute("for", `${idPrefix}-tema`);
    topicLabel.textContent = "Tema";

    const topicInput = document.createElement("input");
    topicInput.type = "text";
    topicInput.id = `${idPrefix}-tema`;
    topicInput.className = "sesion-edit-input-tema";
    topicInput.setAttribute("placeholder", "Ej. JavaScript, Inglés, Historia...");
    topicInput.required = true;
    topicInput.value = state.draft.topic;

    topicField.append(topicLabel, topicInput);

    // Note field (full width)
    const noteField = document.createElement("div");
    noteField.className = "sesion-edit-field sesion-edit-field-full";

    const noteLabel = document.createElement("label");
    noteLabel.setAttribute("for", `${idPrefix}-nota`);
    noteLabel.textContent = "Nota (opcional)";

    const noteInput = document.createElement("textarea");
    noteInput.id = `${idPrefix}-nota`;
    noteInput.className = "sesion-edit-input-nota";
    noteInput.setAttribute("rows", "3");
    noteInput.setAttribute("maxlength", String(NOTE_MAX_LENGTH));
    noteInput.setAttribute(
      "placeholder",
      "Qué has repasado o qué te queda pendiente…"
    );
    noteInput.setAttribute(
      "aria-describedby",
      `${idPrefix}-nota-meta ${idPrefix}-error`
    );
    noteInput.value = state.draft.noteText;

    const noteMeta = document.createElement("div");
    noteMeta.id = `${idPrefix}-nota-meta`;
    noteMeta.className = "nota-meta";

    const noteStateEl = document.createElement("span");
    noteStateEl.className = "nota-estado";
    noteStateEl.hidden = true;

    const noteCounterEl = document.createElement("span");
    noteCounterEl.className = "nota-contador";

    noteMeta.append(noteStateEl, noteCounterEl);

    const noteLiveEl = document.createElement("span");
    noteLiveEl.className = "sr-only";
    noteLiveEl.setAttribute("role", "status");
    noteLiveEl.setAttribute("aria-live", "polite");

    // Initialize visual counter WITHOUT emitting an initial live announcement.
    renderNoteCounterDisplay(state.draft.noteText, noteStateEl, noteCounterEl);

    noteField.append(noteLabel, noteInput, noteMeta, noteLiveEl);

    grid.append(dateField, minutesField, topicField, noteField);

    // Inline error alert
    const errorEl = document.createElement("p");
    errorEl.id = `${idPrefix}-error`;
    errorEl.className = "sesion-edit-error";
    errorEl.setAttribute("role", "alert");
    errorEl.setAttribute("aria-live", "assertive");
    errorEl.hidden = true;

    const fieldInputs = {
      date: dateInput,
      topic: topicInput,
      minutes: minutesInput,
      note: noteInput,
    };

    // Action buttons
    const actions = document.createElement("div");
    actions.className = "sesion-edit-actions";

    const saveButton = document.createElement("button");
    saveButton.type = "submit";
    saveButton.className = "sesion-btn sesion-btn-primario";
    saveButton.textContent = "Guardar";

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "sesion-btn sesion-btn-secundario";
    cancelButton.textContent = "Cancelar";

    actions.append(saveButton, cancelButton);

    let refreshButton = null;
    const ensureRefreshButton = () => {
      if (refreshButton) {
        return;
      }
      refreshButton = document.createElement("button");
      refreshButton.type = "button";
      refreshButton.className = "sesion-btn sesion-btn-secundario";
      refreshButton.textContent = "Actualizar vista";
      refreshButton.addEventListener("click", closeMissingEditRow);
      actions.append(refreshButton);
    };

    if (state.errorMessage) {
      errorEl.textContent = state.errorMessage;
      errorEl.hidden = false;
      if (state.errorField && fieldInputs[state.errorField]) {
        fieldInputs[state.errorField].setAttribute("aria-invalid", "true");
      }
    }
    if (state.isMissing) {
      ensureRefreshButton();
    }

    // Event handlers keeping openRowState.draft synchronized at every keystroke
    dateInput.addEventListener("input", (event) => {
      applyDateAutoSlash(dateInput, event);
      if (openRowState && openRowState.rawIndex === rawIndex) {
        openRowState.draft.dateText = dateInput.value;
      }
      clearInlineEditFieldError("date", errorEl, dateInput);
    });

    dateInput.addEventListener("blur", () => {
      const parsed = parseEditableSpanishDate(dateInput.value);
      if (parsed.status !== "ok") {
        return;
      }
      dateInput.value = isoAFechaEsp(parsed.iso);
      if (openRowState && openRowState.rawIndex === rawIndex) {
        openRowState.draft.dateText = dateInput.value;
      }
      if (parsed.iso <= obtenerFechaLocal()) {
        datePicker.value = parsed.iso;
      }
    });

    calendarBtn.addEventListener("click", () => {
      const currentToday = obtenerFechaLocal();
      datePicker.min = SESSION_MIN_ISO_DATE;
      datePicker.max = currentToday;
      const parsed = parseEditableSpanishDate(dateInput.value);
      datePicker.value =
        parsed.status === "ok" && parsed.iso <= currentToday
          ? parsed.iso
          : currentToday;

      try {
        if (typeof datePicker.showPicker === "function") {
          datePicker.showPicker();
          return;
        }
      } catch {
        // Fallback para navegadores sin showPicker o si se bloquea la llamada
      }
      datePicker.click();
    });

    datePicker.addEventListener("change", () => {
      if (!datePicker.value || !isValidIsoDate(datePicker.value)) {
        return;
      }
      dateInput.value = isoAFechaEsp(datePicker.value);
      if (openRowState && openRowState.rawIndex === rawIndex) {
        openRowState.draft.dateText = dateInput.value;
      }
      clearInlineEditFieldError("date", errorEl, dateInput);
    });

    topicInput.addEventListener("input", () => {
      if (openRowState && openRowState.rawIndex === rawIndex) {
        openRowState.draft.topic = topicInput.value;
      }
      clearInlineEditFieldError("topic", errorEl, topicInput);
    });

    minutesInput.addEventListener("input", () => {
      if (openRowState && openRowState.rawIndex === rawIndex) {
        openRowState.draft.minutesText = minutesInput.value;
      }
      clearInlineEditFieldError("minutes", errorEl, minutesInput);
    });

    noteInput.addEventListener("input", () => {
      if (!openRowState || openRowState.rawIndex !== rawIndex) {
        return;
      }
      openRowState.draft.noteText = noteInput.value;

      const previousStatus = openRowState.noteStatus;
      const counterState = renderNoteCounterDisplay(
        noteInput.value,
        noteStateEl,
        noteCounterEl
      );

      if (
        counterState.status === "limit" &&
        previousStatus !== "limit" &&
        previousStatus !== "overflow"
      ) {
        noteLiveEl.textContent = "";
        void noteLiveEl.offsetWidth;
        noteLiveEl.textContent = NOTE_COUNTER_LIMIT_LABEL;
      } else if (
        counterState.status !== "limit" &&
        counterState.status !== "overflow"
      ) {
        noteLiveEl.textContent = "";
      }

      openRowState.noteStatus = counterState.status;
      clearInlineEditFieldError("note", errorEl, noteInput);
    });

    cancelButton.addEventListener("click", () => {
      cancelEditRow(rawIndex);
    });

    form.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        if (
          openRowState &&
          openRowState.rawIndex === rawIndex &&
          openRowState.pendingAction !== null
        ) {
          dismissUnsavedNotice(rawIndex);
        } else {
          cancelEditRow(rawIndex);
        }
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (
        !openRowState ||
        openRowState.mode !== "edit" ||
        openRowState.rawIndex !== rawIndex ||
        openRowState.inFlight
      ) {
        return;
      }

      if (!sessionExistsAtRawIndex(rawIndex)) {
        openRowState.errorField = null;
        openRowState.errorMessage = SESSION_MISSING_ERROR;
        openRowState.isMissing = true;
        showInlineEditError(errorEl, SESSION_MISSING_ERROR, fieldInputs, null);
        ensureRefreshButton();
        return;
      }

      openRowState.draft.dateText = dateInput.value;
      openRowState.draft.topic = topicInput.value;
      openRowState.draft.minutesText = minutesInput.value;
      openRowState.draft.noteText = noteInput.value;

      const validation = validateSessionInput(
        openRowState.draft,
        obtenerFechaLocal()
      );
      if (!validation.ok) {
        openRowState.errorField = validation.field;
        openRowState.errorMessage = validation.error;
        showInlineEditError(
          errorEl,
          validation.error,
          fieldInputs,
          validation.field
        );
        const invalidInput = fieldInputs[validation.field];
        if (invalidInput && typeof invalidInput.focus === "function") {
          invalidInput.focus();
        }
        return;
      }

      openRowState.inFlight = true;
      saveButton.disabled = true;

      const previousRawSessions = rawSessions;
      const previousExpandedKeys = expandedNoteKeys;
      const updateResult = updateSessionAtIndex(
        rawSessions,
        rawIndex,
        validation.session
      );

      if (!updateResult.ok) {
        openRowState.inFlight = false;
        saveButton.disabled = false;
        openRowState.errorField = null;
        openRowState.errorMessage = SESSION_MISSING_ERROR;
        openRowState.isMissing = true;
        showInlineEditError(errorEl, SESSION_MISSING_ERROR, fieldInputs, null);
        ensureRefreshButton();
        return;
      }

      if (!guardarSesiones(updateResult.sessions)) {
        openRowState.inFlight = false;
        saveButton.disabled = false;
        openRowState.errorField = null;
        openRowState.errorMessage = SESSION_SAVE_ERROR;
        showInlineEditError(errorEl, SESSION_SAVE_ERROR, fieldInputs, null);
        if (typeof saveButton.focus === "function") {
          saveButton.focus();
        }
        return;
      }

      const remappedKeys = remapExpandedNoteKeysAfterChange(
        previousExpandedKeys,
        previousRawSessions,
        { type: "update", rawIndex, session: validation.session }
      );
      expandedNoteKeys.clear();
      for (const key of remappedKeys) {
        expandedNoteKeys.add(key);
      }

      const dateChanged =
        openRowState.originalSession.date !== validation.session.date;
      rawSessions = updateResult.sessions;
      sesiones = getNormalizedSessions(rawSessions);
      openRowState = null;

      if (activeTopicFilter !== null) {
        const totalRecordsAfter = buildSessionRecords(rawSessions);
        const filteredAfter = filterSessionRecordsByTopic(
          totalRecordsAfter,
          activeTopicFilter.key
        );
        if (filteredAfter.length === 0 && totalRecordsAfter.length > 0) {
          renderizarTodo(sesiones);
          if (
            topicFilterShowAllButton &&
            typeof topicFilterShowAllButton.focus === "function"
          ) {
            topicFilterShowAllButton.focus();
          }
          return;
        }
        if (filteredAfter.length > 0) {
          activeTopicFilter.lastDisplayName = resolveFilterTopicDisplayName(
            rawSessions,
            activeTopicFilter.key,
            obtenerFechaLocal(),
            activeTopicFilter.lastDisplayName
          );
        }
      }

      renderizarTodo(sesiones);

      const restoredEditButton = findRowActionButton(rawIndex, "edit");
      if (restoredEditButton && typeof restoredEditButton.focus === "function") {
        restoredEditButton.focus();
      }
      if (dateChanged) {
        const relocatedRow = findRowElement(rawIndex);
        if (relocatedRow && typeof relocatedRow.scrollIntoView === "function") {
          relocatedRow.scrollIntoView({
            block: "nearest",
            behavior: getPrefersReducedMotion() ? "auto" : "smooth",
          });
        }
      }
    });

    form.append(grid, errorEl, actions);
    if (state.pendingAction !== null) {
      form.append(createUnsavedNoticeElement(rawIndex));
    }
    return form;
  }

  function renderStorageDegradedNotice() {
    if (!listaSesiones || !listaSesiones.parentNode) {
      return;
    }

    if (sessionsReadOk) {
      if (storageDegradedNotice && storageDegradedNotice.parentNode) {
        storageDegradedNotice.parentNode.removeChild(storageDegradedNotice);
      }
      return;
    }

    if (!storageDegradedNotice) {
      storageDegradedNotice = document.createElement("p");
      storageDegradedNotice.id = "sessions-storage-notice";
      storageDegradedNotice.className = "sessions-storage-notice";
      storageDegradedNotice.setAttribute("role", "status");
      storageDegradedNotice.textContent = SESSION_STORAGE_DEGRADED_NOTICE;
    }

    if (storageDegradedNotice.parentNode !== listaSesiones.parentNode) {
      listaSesiones.parentNode.insertBefore(storageDegradedNotice, listaSesiones);
    }
  }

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

  function renderizarSesiones(sourceRawSessions = rawSessions) {
    const allRecords = buildSessionRecords(sourceRawSessions);
    const noteKeysByRawIndex = buildNoteKeysByRawIndex(sourceRawSessions);
    const today = obtenerFechaLocal();
    renderStorageDegradedNotice();
    listaSesiones.innerHTML = "";
    renderedNoteEntries = [];

    const hasActiveFilter = sessionsReadOk && activeTopicFilter !== null;
    let records = allRecords;

    if (hasActiveFilter) {
      records = filterSessionRecordsByTopic(allRecords, activeTopicFilter.key);
      const resolvedDisplayName = resolveFilterTopicDisplayName(
        sourceRawSessions,
        activeTopicFilter.key,
        today,
        activeTopicFilter.lastDisplayName
      );
      if (resolvedDisplayName) {
        activeTopicFilter.lastDisplayName = resolvedDisplayName;
      }
      const displayName = activeTopicFilter.lastDisplayName || resolvedDisplayName;

      if (topicFilterText) {
        topicFilterText.textContent = `Filtrando por: ${displayName} (${formatSessionCountSpanish(records.length)})`;
      }
      if (topicFilterBar) {
        topicFilterBar.hidden = false;
      }
    } else {
      if (topicFilterBar) {
        topicFilterBar.hidden = true;
      }
      if (topicFilterText) {
        topicFilterText.textContent = "";
      }
    }

    if (allRecords.length === 0) {
      if (topicFilterEmpty) {
        topicFilterEmpty.hidden = true;
      }
      if (topicFilterEmptyText) {
        topicFilterEmptyText.textContent = "";
      }
      listaSesiones.hidden = false;
      estadoVacio.hidden = false;
      return { totalCount: 0, filteredCount: 0 };
    }

    if (hasActiveFilter && records.length === 0) {
      estadoVacio.hidden = true;
      listaSesiones.hidden = true;
      if (topicFilterEmptyText) {
        topicFilterEmptyText.textContent = `No quedan sesiones para «${activeTopicFilter.lastDisplayName}».`;
      }
      if (topicFilterEmpty) {
        topicFilterEmpty.hidden = false;
      }
      return { totalCount: allRecords.length, filteredCount: 0 };
    }

    if (topicFilterEmpty) {
      topicFilterEmpty.hidden = true;
    }
    if (topicFilterEmptyText) {
      topicFilterEmptyText.textContent = "";
    }
    listaSesiones.hidden = false;
    estadoVacio.hidden = true;
    let noteElementIndex = 0;

    for (const record of records) {
      const { rawIndex, session, displayDateText } = record;
      const isEditingThisRow =
        openRowState !== null &&
        openRowState.rawIndex === rawIndex &&
        openRowState.mode === "edit";
      const isConfirmingThisRow =
        openRowState !== null &&
        openRowState.rawIndex === rawIndex &&
        openRowState.mode === "delete";

      const item = document.createElement("li");
      item.className = "sesion-item";
      item.dataset.rawIndex = String(rawIndex);

      if (isEditingThisRow) {
        item.classList.add("is-editing", "is-open");
        item.append(createInlineEditForm(rawIndex));
        listaSesiones.append(item);
        continue;
      }

      const info = document.createElement("div");
      info.className = "sesion-info";

      const tema = document.createElement("p");
      tema.className = "sesion-tema";
      tema.textContent = session.topic;

      const fecha = document.createElement("p");
      fecha.className = "sesion-fecha";
      fecha.textContent = displayDateText;

      info.append(tema, fecha);

      if (typeof session.note === "string" && session.note) {
        const noteKey =
          noteKeysByRawIndex.get(rawIndex) || buildSessionNoteKey(session, 1);
        const isExpanded = expandedNoteKeys.has(noteKey);
        noteElementIndex += 1;

        const noteBlock = document.createElement("div");
        noteBlock.className = "sesion-nota-bloque";
        noteBlock.dataset.noteKey = noteKey;

        const noteElement = document.createElement("p");
        noteElement.className = "sesion-nota";
        noteElement.id = `sesion-nota-${noteElementIndex}`;
        noteElement.textContent = session.note;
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

      const side = document.createElement("div");
      side.className = "sesion-lado";

      const minutos = document.createElement("span");
      minutos.className = "sesion-minutos";
      minutos.textContent = `${session.minutes} min`;
      side.append(minutos);

      if (!isEditingThisRow) {
        const actions = document.createElement("div");
        actions.className = "sesion-acciones";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "sesion-accion-btn sesion-accion-editar";
        editButton.title = "Editar sesión";
        editButton.setAttribute(
          "aria-label",
          `Editar sesión: ${session.topic} (${displayDateText})`
        );
        editButton.dataset.action = "edit";
        editButton.dataset.rawIndex = String(rawIndex);
        editButton.disabled = !sessionsReadOk;
        editButton.append(createActionIcon("edit"));
        editButton.addEventListener("click", () => {
          requestRowAction("edit", rawIndex);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "sesion-accion-btn sesion-accion-eliminar";
        deleteButton.title = "Eliminar sesión";
        deleteButton.setAttribute(
          "aria-label",
          `Eliminar sesión: ${session.topic} (${displayDateText})`
        );
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.rawIndex = String(rawIndex);
        deleteButton.disabled = !sessionsReadOk;
        deleteButton.append(createActionIcon("delete"));
        deleteButton.addEventListener("click", () => {
          requestRowAction("delete", rawIndex);
        });

        actions.append(editButton, deleteButton);
        side.append(actions);
      }

      item.append(info, side);
      if (isConfirmingThisRow) {
        item.classList.add("is-confirming", "is-open");
        item.append(createDeleteConfirmPanel(rawIndex));
      }
      listaSesiones.append(item);
    }

    scheduleNoteOverflowUpdate();
    return { totalCount: allRecords.length, filteredCount: records.length };
  }

  function findTopicBreakdownButton(topicKey) {
    if (!topicBreakdownList || typeof topicKey !== "string") {
      return null;
    }
    for (const button of topicBreakdownList.querySelectorAll(".desglose-tema-btn")) {
      if (button.dataset && button.dataset.topicKey === topicKey) {
        return button;
      }
    }
    return null;
  }

  function focusTopicBreakdownButton(topicKey) {
    const button = findTopicBreakdownButton(topicKey);
    if (button && typeof button.focus === "function") {
      button.focus();
      return true;
    }
    return false;
  }

  function requestTopicFilterChange(request) {
    if (!sessionsReadOk || !request || (openRowState && openRowState.inFlight)) {
      return;
    }

    const nextFilterKey =
      request.mode === "clear"
        ? null
        : activeTopicFilter && activeTopicFilter.key === request.topicKey
          ? null
          : request.topicKey;

    if (openRowState !== null) {
      const remainsVisible = wouldSessionRemainVisibleUnderFilter(
        openRowState.originalSession,
        nextFilterKey
      );
      if (!remainsVisible) {
        if (
          openRowState.mode === "delete" ||
          !hasUnsavedSessionChanges(
            openRowState.originalSession,
            openRowState.draft
          )
        ) {
          openRowState = null;
        } else {
          openRowState.pendingAction =
            request.mode === "set"
              ? {
                  type: "filter",
                  mode: "set",
                  topicKey: request.topicKey,
                  displayName: request.displayName,
                }
              : {
                  type: "filter",
                  mode: "clear",
                  source: request.source,
                };
          syncUnsavedNoticeInOpenRow(openRowState.rawIndex, true);
          return;
        }
      }
    }

    applyTopicFilterChange(request);
  }

  function applyTopicFilterChange(request) {
    if (!sessionsReadOk || !request || (openRowState && openRowState.inFlight)) {
      return;
    }

    const today = obtenerFechaLocal();
    const preservingEditRow =
      openRowState !== null && openRowState.mode === "edit";
    const preservedEditRawIndex = preservingEditRow
      ? openRowState.rawIndex
      : null;
    const prevKey = activeTopicFilter ? activeTopicFilter.key : null;

    if (request.mode === "set") {
      if (prevKey === request.topicKey) {
        activeTopicFilter = null;
        renderTopicBreakdown(today);
        const counts = renderizarSesiones(rawSessions);
        reAnnounceElement(
          topicBreakdownLive,
          formatFilterChangeAnnouncement("clear", "", counts.totalCount)
        );
        focusTopicBreakdownButton(request.topicKey);
        return;
      }

      const displayName = resolveFilterTopicDisplayName(
        rawSessions,
        request.topicKey,
        today,
        request.displayName
      );
      activeTopicFilter = {
        key: request.topicKey,
        lastDisplayName: displayName,
      };
      renderTopicBreakdown(today);
      const counts = renderizarSesiones(rawSessions);
      reAnnounceElement(
        topicBreakdownLive,
        formatFilterChangeAnnouncement(
          "set",
          activeTopicFilter.lastDisplayName,
          counts.filteredCount
        )
      );
      focusTopicBreakdownButton(request.topicKey);
      return;
    }

    activeTopicFilter = null;
    renderTopicBreakdown(today);
    const counts = renderizarSesiones(rawSessions);
    reAnnounceElement(
      topicBreakdownLive,
      formatFilterChangeAnnouncement("clear", "", counts.totalCount)
    );

    if (request.source === "empty-button") {
      if (historyTitle && typeof historyTitle.focus === "function") {
        historyTitle.focus();
      }
      return;
    }

    if (preservingEditRow && preservedEditRawIndex !== null) {
      const openRow = findRowElement(preservedEditRawIndex);
      const dateInput = openRow
        ? openRow.querySelector(".sesion-edit-input-fecha")
        : null;
      if (dateInput && typeof dateInput.focus === "function") {
        dateInput.focus();
        return;
      }
    }

    if (prevKey !== null && focusTopicBreakdownButton(prevKey)) {
      return;
    }

    if (topicBreakdownTitle && typeof topicBreakdownTitle.focus === "function") {
      topicBreakdownTitle.focus();
    }
  }

  function syncTopicPeriodButtons(disabled) {
    for (const button of topicBreakdownPeriodButtons) {
      const isSelected = button.dataset.period === activeTopicPeriod;
      button.setAttribute("aria-pressed", String(isSelected));
      button.disabled = Boolean(disabled);
    }
  }

  function renderTopicBreakdown(today = obtenerFechaLocal()) {
    if (!topicBreakdownPanel) {
      return null;
    }

    if (!sessionsReadOk) {
      syncTopicPeriodButtons(true);
      if (topicBreakdownSummary) {
        topicBreakdownSummary.hidden = true;
      }
      if (topicBreakdownList) {
        topicBreakdownList.replaceChildren();
        topicBreakdownList.hidden = true;
      }
      if (topicFilterBar) {
        topicFilterBar.hidden = true;
      }
      if (topicFilterEmpty) {
        topicFilterEmpty.hidden = true;
      }
      if (topicBreakdownState) {
        topicBreakdownState.textContent = TOPIC_BREAKDOWN_STORAGE_DEGRADED_TEXT;
        topicBreakdownState.hidden = false;
      }
      return null;
    }

    const breakdown = buildTopicBreakdown(rawSessions, activeTopicPeriod, today);
    syncTopicPeriodButtons(false);

    if (topicBreakdownSummary) {
      topicBreakdownSummary.textContent = breakdown.summaryText;
      topicBreakdownSummary.hidden = false;
    }

    if (!topicBreakdownList) {
      return breakdown;
    }

    topicBreakdownList.replaceChildren();

    if (breakdown.emptyState !== "none") {
      topicBreakdownList.hidden = true;
      if (topicBreakdownState) {
        topicBreakdownState.textContent = breakdown.emptyMessage;
        topicBreakdownState.hidden = false;
      }
      return breakdown;
    }

    if (topicBreakdownState) {
      topicBreakdownState.textContent = "";
      topicBreakdownState.hidden = true;
    }

    const activeKey = activeTopicFilter ? activeTopicFilter.key : null;

    for (const item of breakdown.items) {
      const isFiltered = activeKey !== null && activeKey === item.key;

      const listItem = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "desglose-tema-btn";
      button.dataset.topicKey = item.key;
      button.setAttribute("aria-pressed", String(isFiltered));

      const header = document.createElement("span");
      header.className = "desglose-tema-cabecera";

      const nameEl = document.createElement("span");
      nameEl.className = "desglose-tema-nombre";
      nameEl.textContent = item.displayName;
      header.append(nameEl);

      if (isFiltered) {
        const badge = document.createElement("span");
        badge.className = "desglose-badge-filtrado";
        badge.textContent = TOPIC_FILTER_BADGE_TEXT;
        header.append(badge);
      }

      const metrics = document.createElement("span");
      metrics.className = "desglose-tema-metricas";

      const minutesEl = document.createElement("span");
      minutesEl.className = "desglose-minutos";
      minutesEl.textContent = item.minutesText;

      const percentEl = document.createElement("span");
      percentEl.className = "desglose-porcentaje";
      percentEl.textContent = item.percentText;

      const sessionsEl = document.createElement("span");
      sessionsEl.className = "desglose-sesiones";
      sessionsEl.textContent = item.sessionsText;

      metrics.append(minutesEl, percentEl, sessionsEl);

      const barTrack = document.createElement("span");
      barTrack.className = "desglose-barra";
      barTrack.setAttribute("aria-hidden", "true");

      const barFill = document.createElement("span");
      barFill.className = "desglose-barra-relleno";
      barFill.style.width = `${item.barPercent}%`;
      barTrack.append(barFill);

      button.append(header, metrics, barTrack);
      listItem.append(button);
      topicBreakdownList.append(listItem);
    }

    topicBreakdownList.hidden = false;
    return breakdown;
  }

  function renderizarTodo(sourceSessions = sesiones) {
    const hoy = obtenerFechaLocal();
    renderizarRacha(sourceSessions);
    renderWeeklyGoal(sourceSessions, hoy);
    renderizarDiasMes(sourceSessions);
    renderHeatmap(sourceSessions);
    renderTopicBreakdown(hoy);
    renderizarSesiones(rawSessions);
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
  let rawSessions = rawSessionsResult.ok ? rawSessionsResult.rawSessions.slice() : [];
  let sessionsReadOk = rawSessionsResult.ok;
  let sesiones = getNormalizedSessions(rawSessions);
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

  if (topicBreakdownPanel) {
    topicBreakdownPanel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
      }
    });
  }

  for (const button of topicBreakdownPeriodButtons) {
    button.addEventListener("click", () => {
      if (!sessionsReadOk) {
        return;
      }
      const nextPeriod = button.dataset.period;
      if (!TOPIC_BREAKDOWN_PERIODS.some((entry) => entry.id === nextPeriod)) {
        return;
      }
      const periodChanged = nextPeriod !== activeTopicPeriod;
      activeTopicPeriod = nextPeriod;
      const breakdown = renderTopicBreakdown(obtenerFechaLocal());
      if (periodChanged && breakdown) {
        reAnnounceElement(
          topicBreakdownLive,
          formatPeriodChangeAnnouncement(breakdown)
        );
      }
    });
  }

  if (topicBreakdownList) {
    topicBreakdownList.addEventListener("click", (event) => {
      if (!sessionsReadOk || (openRowState && openRowState.inFlight)) {
        return;
      }
      const button =
        event.target && typeof event.target.closest === "function"
          ? event.target.closest(".desglose-tema-btn")
          : null;
      if (!button || !topicBreakdownList.contains(button)) {
        return;
      }
      const topicKey = button.dataset ? button.dataset.topicKey : "";
      if (!topicKey) {
        return;
      }
      const nameEl = button.querySelector(".desglose-tema-nombre");
      const displayName = nameEl ? nameEl.textContent : "";
      requestTopicFilterChange({ mode: "set", topicKey, displayName });
    });
  }

  if (topicFilterClearButton) {
    topicFilterClearButton.addEventListener("click", () => {
      if (
        !sessionsReadOk ||
        activeTopicFilter === null ||
        (openRowState && openRowState.inFlight)
      ) {
        return;
      }
      requestTopicFilterChange({ mode: "clear", source: "clear-button" });
    });
  }

  if (topicFilterShowAllButton) {
    topicFilterShowAllButton.addEventListener("click", () => {
      if (
        !sessionsReadOk ||
        activeTopicFilter === null ||
        (openRowState && openRowState.inFlight)
      ) {
        return;
      }
      requestTopicFilterChange({ mode: "clear", source: "empty-button" });
    });
  }

  inputFecha.addEventListener("input", (evento) => {
    applyDateAutoSlash(inputFecha, evento);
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

    rawSessions.push(nuevaSesion);
    if (!guardarSesiones(rawSessions)) {
      rawSessions.pop();
      mostrarError("No se pudieron guardar los datos en este navegador.");
      return;
    }

    sesiones = getNormalizedSessions(rawSessions);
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
