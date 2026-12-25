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
  light: "#f2f3f0",
  dark: "#111214",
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
const TIMER_STORAGE_KEY = "diario-estudio-temporizador";
const TIMER_STORAGE_VERSION = 1;
const TIMER_DEFAULT_MODE = "pomodoro";
const TIMER_DEFAULT_TITLE = "Diario de Estudio";
const TIMER_MIN_SAVE_SECONDS = 30;
// Strictly the stopwatch max duration (never calendar-day milliseconds).
const MAX_STOPWATCH_SECONDS = 24 * 3600;
const MAX_STOPWATCH_MS = MAX_STOPWATCH_SECONDS * 1000;
const MAX_TIMER_MINUTES = 1440;
const TIMER_DEFAULT_SETTINGS = {
  studyMinutes: 25,
  includeBreaks: true,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  roundsBeforeLongBreak: 4,
};
const TIMER_PRESETS = [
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
];
const TIMER_LIMITS = {
  studyMinutes: { min: 1, max: 180 },
  shortBreakMinutes: { min: 1, max: 60 },
  longBreakMinutes: { min: 1, max: 60 },
  roundsBeforeLongBreak: { min: 1, max: 12 },
};
const TIMER_SETTING_ERRORS = {
  studyMinutes:
    "La duración de estudio debe ser un entero entre 1 y 180 minutos.",
  shortBreakMinutes:
    "El descanso corto debe ser un entero entre 1 y 60 minutos.",
  longBreakMinutes:
    "El descanso largo debe ser un entero entre 1 y 60 minutos.",
  roundsBeforeLongBreak: "Las rondas deben ser un entero entre 1 y 12.",
};
const TIMER_DISCARDED_SHORT_TEXT = "Tiempo menor de 30 s: sesión descartada.";
const TIMER_QUEUED_SETTINGS_TEXT = "Cambios aplicados al próximo bloque.";
const TIMER_CAP_REACHED_TEXT =
  "Se alcanzó el límite máximo de 24 h (1440 min). Pulsa Detener y usar para pasarlo al formulario o Reiniciar para descartar.";
const TIMER_CONFIRM_SWITCH_MODE_TEXT =
  "Hay un temporizador activo o pendiente. ¿Cambiar de modo y descartar el estado actual?";
const TIMER_CONFIRM_RESET_TEXT = "¿Reiniciar y descartar el tiempo actual?";
const TIMER_AUDIO_BLOCKED_TEXT =
  "El navegador bloqueó el sonido automático. Pulsa en la página para activarlo.";
const TIMER_NOTIFICATION_UNAVAILABLE_TEXT =
  "Las notificaciones del navegador no están disponibles en este entorno o al abrir la página como archivo local. Seguirás viendo el aviso visual, el título de la pestaña y el sonido si lo activas.";
const TIMER_NOTIFICATION_DENIED_TEXT =
  "Permiso de notificaciones denegado. Puedes activarlo en la configuración del navegador.";
const TIMER_NOTIFICATION_DISMISSED_TEXT =
  "No se concedió permiso para las notificaciones.";
const TIMER_STORAGE_WRITE_ERROR_TEXT =
  "No se pudo guardar el estado del temporizador en este navegador; funcionará mientras la pestaña esté abierta.";
const SESSION_SAVE_DEGRADED_ERROR =
  "No se pudieron leer las sesiones guardadas. El guardado está desactivado para proteger tus datos.";
const FORM_DATE_OR_MINUTES_ERRORS = [
  SESSION_DATE_EMPTY_ERROR,
  SESSION_DATE_INVALID_ERROR,
  SESSION_DATE_MIN_YEAR_ERROR,
  SESSION_DATE_FUTURE_ERROR,
  SESSION_MINUTES_INVALID_ERROR,
  "Introduce un número de minutos mayor que 0.",
];
const TIMER_VALID_MODES = new Set(["pomodoro", "stopwatch"]);
const TIMER_VALID_PHASES = new Set(["study", "short_break", "long_break"]);
const TIMER_VALID_STATUSES = new Set([
  "idle",
  "running",
  "paused",
  "break_ready",
  "limit_reached",
]);
const TIMER_VALID_PENDING_NOTICES = new Set([
  "study_finished",
  "break_finished",
  "limit_reached",
]);
const TIMER_MAX_PENDING_NOTICE_LENGTH = 300;
const HISTORY_RANGE_TODAY = "today";
const HISTORY_RANGE_30_DAYS = "30days";
const HISTORY_RANGE_6_MONTHS = "6months";
const HISTORY_RANGE_REVIEW = "review";
const HISTORY_RANGE_YEAR_PREFIX = "year:";
const HISTORY_RANGE_LABELS = {
  [HISTORY_RANGE_TODAY]: "Hoy",
  [HISTORY_RANGE_30_DAYS]: "Últimos 30 días",
  [HISTORY_RANGE_6_MONTHS]: "Últimos 6 meses",
  [HISTORY_RANGE_REVIEW]: "Por revisar (futuras o inválidas)",
};
const HISTORY_EMPTY_TODAY_TEXT = "No hay sesiones registradas hoy.";
const HISTORY_RANGE_PAUSED_TEXT = "En pausa mientras filtras por tema.";
const HISTORY_SESSION_SAVED_TEXT = "Sesión guardada.";
const HISTORY_SESSION_SAVED_OUTSIDE_ANNOUNCEMENT =
  "Sesión guardada. Queda fuera del periodo actual.";
const TOPIC_FILTER_CLEAR_EMPTY_LABEL = "Quitar filtro";
const TIMER_BREAK_READY_LABEL = "Temporizador · Descanso listo";
const REGISTER_BUTTON_LABELS = {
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
};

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
  if (
    typeof date !== "string" ||
    !isValidIsoDate(date) ||
    date < SESSION_MIN_ISO_DATE ||
    date > today
  ) {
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

// --- Temporizador de estudio y Pomodoro (funciones puras) ---

/**
 * Returns a fresh default timer state with an independent copy of default settings.
 */
function createDefaultTimerState() {
  return {
    version: TIMER_STORAGE_VERSION,
    mode: TIMER_DEFAULT_MODE,
    phase: "study",
    round: 1,
    status: "idle",
    settings: { ...TIMER_DEFAULT_SETTINGS },
    queuedSettings: null,
    soundEnabled: false,
    notificationsEnabled: false,
    accumulatedMs: 0,
    startedAtMs: null,
    targetDurationMs: TIMER_DEFAULT_SETTINGS.studyMinutes * 60000,
    pendingNotice: null,
    pendingNoticeText: "",
    alertFired: false,
    unsavedTransferMinutes: null,
  };
}

/**
 * Validates one numeric timer setting field strictly as an integer within TIMER_LIMITS.
 * Trims surrounding spaces and normalizes leading zeros while rejecting decimals,
 * signs, scientific notation, empty text, and out-of-range values.
 */
function parseTimerSettingField(fieldKey, rawValue) {
  if (!Object.prototype.hasOwnProperty.call(TIMER_LIMITS, fieldKey)) {
    return { ok: false, value: null, error: "" };
  }

  const limits = TIMER_LIMITS[fieldKey];
  const errorMessage = TIMER_SETTING_ERRORS[fieldKey];
  if (typeof rawValue !== "string") {
    return { ok: false, value: null, error: errorMessage };
  }

  const trimmed = rawValue.trim();
  if (!/^\d+$/.test(trimmed)) {
    return { ok: false, value: null, error: errorMessage };
  }

  const normalizedDigits = trimmed.replace(/^0+/, "");
  if (!normalizedDigits) {
    return { ok: false, value: null, error: errorMessage };
  }

  const value = Number(normalizedDigits);
  if (
    !Number.isSafeInteger(value) ||
    value < limits.min ||
    value > limits.max
  ) {
    return { ok: false, value: null, error: errorMessage };
  }

  return { ok: true, value, error: "" };
}

/**
 * Returns the active preset id only when all four numeric settings match exactly
 * and includeBreaks is strictly true.
 */
function getActiveTimerPresetId(settings) {
  if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
    return null;
  }
  if (settings.includeBreaks !== true) {
    return null;
  }

  for (const preset of TIMER_PRESETS) {
    if (
      settings.studyMinutes === preset.studyMinutes &&
      settings.shortBreakMinutes === preset.shortBreakMinutes &&
      settings.longBreakMinutes === preset.longBreakMinutes &&
      settings.roundsBeforeLongBreak === preset.roundsBeforeLongBreak
    ) {
      return preset.id;
    }
  }

  return null;
}

/**
 * Sanitizes timer settings field by field, falling back to TIMER_DEFAULT_SETTINGS
 * only for missing or invalid properties.
 */
function sanitizeTimerSettings(rawSettings) {
  if (
    !rawSettings ||
    typeof rawSettings !== "object" ||
    Array.isArray(rawSettings)
  ) {
    return { ...TIMER_DEFAULT_SETTINGS };
  }

  const sanitized = { ...TIMER_DEFAULT_SETTINGS };
  for (const fieldKey of Object.keys(TIMER_LIMITS)) {
    const rawValue = rawSettings[fieldKey];
    const limits = TIMER_LIMITS[fieldKey];
    if (
      typeof rawValue === "number" &&
      Number.isInteger(rawValue) &&
      rawValue >= limits.min &&
      rawValue <= limits.max
    ) {
      sanitized[fieldKey] = rawValue;
    }
  }

  if (typeof rawSettings.includeBreaks === "boolean") {
    sanitized.includeBreaks = rawSettings.includeBreaks;
  }

  return sanitized;
}

/**
 * Returns the configured duration in milliseconds for the given mode, phase, and settings.
 */
function getTimerPhaseDurationMs(mode, phase, settings) {
  if (mode === "stopwatch") {
    return MAX_STOPWATCH_MS;
  }
  if (phase === "short_break") {
    return settings.shortBreakMinutes * 60000;
  }
  if (phase === "long_break") {
    return settings.longBreakMinutes * 60000;
  }
  return settings.studyMinutes * 60000;
}

/**
 * Returns the maximum valid duration in milliseconds allowed for a Pomodoro phase.
 */
function getTimerPhaseMaxMs(phase) {
  if (phase === "short_break") {
    return TIMER_LIMITS.shortBreakMinutes.max * 60000;
  }
  if (phase === "long_break") {
    return TIMER_LIMITS.longBreakMinutes.max * 60000;
  }
  return TIMER_LIMITS.studyMinutes.max * 60000;
}

/**
 * Sanitizes persisted timer state field by field and corrects impossible combinations
 * without throwing exceptions on corrupted or manipulated input.
 */
function sanitizeTimerState(rawState) {
  const defaults = createDefaultTimerState();
  if (!rawState || typeof rawState !== "object" || Array.isArray(rawState)) {
    return defaults;
  }

  const mode = TIMER_VALID_MODES.has(rawState.mode)
    ? rawState.mode
    : defaults.mode;
  let phase =
    mode === "stopwatch"
      ? "study"
      : TIMER_VALID_PHASES.has(rawState.phase)
        ? rawState.phase
        : "study";
  const settings = sanitizeTimerSettings(rawState.settings);
  const queuedSettings =
    rawState.queuedSettings &&
    typeof rawState.queuedSettings === "object" &&
    !Array.isArray(rawState.queuedSettings)
      ? sanitizeTimerSettings(rawState.queuedSettings)
      : null;

  const round =
    typeof rawState.round === "number" &&
    Number.isInteger(rawState.round) &&
    rawState.round >= 1 &&
    rawState.round <= TIMER_LIMITS.roundsBeforeLongBreak.max
      ? rawState.round
      : 1;

  let status = TIMER_VALID_STATUSES.has(rawState.status)
    ? rawState.status
    : "idle";

  if (mode === "stopwatch" && status === "break_ready") {
    status = "idle";
  } else if (mode === "pomodoro" && status === "limit_reached") {
    status = "idle";
  } else if (
    mode === "pomodoro" &&
    status === "break_ready" &&
    phase === "study"
  ) {
    status = "idle";
  }

  if (mode === "pomodoro" && status === "idle" && phase !== "study") {
    phase = "study";
  }

  const soundEnabled =
    typeof rawState.soundEnabled === "boolean" ? rawState.soundEnabled : false;
  const notificationsEnabled =
    typeof rawState.notificationsEnabled === "boolean"
      ? rawState.notificationsEnabled
      : false;

  let accumulatedMs =
    typeof rawState.accumulatedMs === "number" &&
    Number.isFinite(rawState.accumulatedMs) &&
    rawState.accumulatedMs >= 0
      ? Math.min(rawState.accumulatedMs, MAX_STOPWATCH_MS)
      : 0;

  let startedAtMs =
    typeof rawState.startedAtMs === "number" &&
    Number.isFinite(rawState.startedAtMs) &&
    rawState.startedAtMs >= 0
      ? rawState.startedAtMs
      : null;

  if (status === "running" && startedAtMs === null) {
    status = accumulatedMs > 0 ? "paused" : "idle";
  }

  if (status !== "running") {
    startedAtMs = null;
  }

  if (status === "idle" || status === "break_ready") {
    accumulatedMs = 0;
  } else if (status === "limit_reached") {
    accumulatedMs = MAX_STOPWATCH_MS;
  }

  const fallbackTargetDurationMs = getTimerPhaseDurationMs(
    mode,
    phase,
    settings
  );
  let targetDurationMs = fallbackTargetDurationMs;
  if (
    mode === "pomodoro" &&
    (status === "running" || status === "paused") &&
    typeof rawState.targetDurationMs === "number" &&
    Number.isFinite(rawState.targetDurationMs) &&
    rawState.targetDurationMs >= 60000 &&
    rawState.targetDurationMs <= getTimerPhaseMaxMs(phase)
  ) {
    targetDurationMs = rawState.targetDurationMs;
  }

  const pendingNotice = TIMER_VALID_PENDING_NOTICES.has(rawState.pendingNotice)
    ? rawState.pendingNotice
    : null;
  const pendingNoticeText =
    pendingNotice !== null && typeof rawState.pendingNoticeText === "string"
      ? rawState.pendingNoticeText.slice(0, TIMER_MAX_PENDING_NOTICE_LENGTH)
      : "";
  const alertFired =
    typeof rawState.alertFired === "boolean" ? rawState.alertFired : false;
  const unsavedTransferMinutes =
    typeof rawState.unsavedTransferMinutes === "number" &&
    Number.isInteger(rawState.unsavedTransferMinutes) &&
    rawState.unsavedTransferMinutes >= 1 &&
    rawState.unsavedTransferMinutes <= MAX_TIMER_MINUTES
      ? rawState.unsavedTransferMinutes
      : null;

  return {
    version: TIMER_STORAGE_VERSION,
    mode,
    phase,
    round,
    status,
    settings,
    queuedSettings,
    soundEnabled,
    notificationsEnabled,
    accumulatedMs,
    startedAtMs,
    targetDurationMs,
    pendingNotice,
    pendingNoticeText,
    alertFired,
    unsavedTransferMinutes,
  };
}

/**
 * Computes real elapsed milliseconds from accumulated segments plus the active segment.
 * Clamps negative deltas to 0 if the system clock moves backwards.
 */
function computeElapsedMs(state, nowMs) {
  if (!state || typeof state !== "object") {
    return 0;
  }
  if (state.status === "limit_reached") {
    return MAX_STOPWATCH_MS;
  }

  const base =
    typeof state.accumulatedMs === "number" &&
    Number.isFinite(state.accumulatedMs) &&
    state.accumulatedMs >= 0
      ? state.accumulatedMs
      : 0;

  if (
    state.status === "running" &&
    typeof state.startedAtMs === "number" &&
    Number.isFinite(state.startedAtMs) &&
    typeof nowMs === "number" &&
    Number.isFinite(nowMs)
  ) {
    const segment = Math.max(0, nowMs - state.startedAtMs);
    return base + segment;
  }

  return base;
}

/**
 * Returns milliseconds to display: capped elapsed time in stopwatch mode,
 * or remaining time floored at 0 in Pomodoro mode.
 */
function getTimerDisplayMs(state, nowMs) {
  if (!state || typeof state !== "object") {
    return 0;
  }

  const elapsedMs = computeElapsedMs(state, nowMs);
  if (state.mode === "stopwatch") {
    return Math.min(MAX_STOPWATCH_MS, elapsedMs);
  }

  const target =
    typeof state.targetDurationMs === "number" &&
    Number.isFinite(state.targetDurationMs) &&
    state.targetDurationMs >= 0
      ? state.targetDurationMs
      : 0;
  return Math.max(0, target - elapsedMs);
}

/**
 * Formats non-negative seconds as MM:SS under 1 hour and H:MM:SS from 1 hour upward.
 */
function formatTimerClock(totalSeconds) {
  const safeSeconds =
    typeof totalSeconds === "number" &&
    Number.isFinite(totalSeconds) &&
    totalSeconds > 0
      ? Math.floor(totalSeconds)
      : 0;

  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Converts timer display milliseconds into displayed integer seconds:
 * floored for stopwatch count-up, ceiled for Pomodoro countdown so 00:00 appears only at 0.
 */
function getDisplaySecondsForTimer(state, nowMs) {
  const displayMs = getTimerDisplayMs(state, nowMs);
  if (state && state.mode === "stopwatch") {
    return Math.floor(displayMs / 1000);
  }
  return Math.ceil(displayMs / 1000);
}

/**
 * Truncates elapsed milliseconds to whole seconds, discards durations under 30 s,
 * rounds half-up to the nearest minute, and caps at MAX_TIMER_MINUTES (1440 min).
 */
function calculateSessionMinutesFromElapsedMs(elapsedMs) {
  const safeMs =
    typeof elapsedMs === "number" && Number.isFinite(elapsedMs) && elapsedMs > 0
      ? elapsedMs
      : 0;
  const wholeSeconds = Math.floor(safeMs / 1000);

  if (wholeSeconds < TIMER_MIN_SAVE_SECONDS) {
    return { discarded: true, wholeSeconds, minutes: 0 };
  }

  const rounded = Math.floor((wholeSeconds + 30) / 60);
  const minutes = Math.min(MAX_TIMER_MINUTES, rounded);
  return { discarded: false, wholeSeconds, minutes };
}

/**
 * Converts a timestamp in milliseconds to the local "YYYY-MM-DD" calendar date.
 */
function getLocalIsoDateFromTimestamp(timestampMs) {
  return obtenerFechaLocal(new Date(timestampMs));
}

/**
 * Advances the Pomodoro cycle after finishing a study block or finishing/skipping a break.
 * Triggers a long break whenever round >= roundsBeforeLongBreak (including lowered limits or 1).
 */
function advancePomodoroCycle(phase, round, settings) {
  const safeSettings = sanitizeTimerSettings(settings);
  const safeRound =
    typeof round === "number" && Number.isInteger(round) && round >= 1
      ? round
      : 1;

  if (phase === "study") {
    if (safeSettings.includeBreaks) {
      if (safeRound >= safeSettings.roundsBeforeLongBreak) {
        return {
          phase: "long_break",
          round: safeRound,
          status: "break_ready",
          targetDurationMs: safeSettings.longBreakMinutes * 60000,
        };
      }
      return {
        phase: "short_break",
        round: safeRound,
        status: "break_ready",
        targetDurationMs: safeSettings.shortBreakMinutes * 60000,
      };
    }

    const nextRound =
      safeRound >= safeSettings.roundsBeforeLongBreak ? 1 : safeRound + 1;
    return {
      phase: "study",
      round: nextRound,
      status: "idle",
      targetDurationMs: safeSettings.studyMinutes * 60000,
    };
  }

  if (phase === "short_break") {
    return {
      phase: "study",
      round: safeRound + 1,
      status: "idle",
      targetDurationMs: safeSettings.studyMinutes * 60000,
    };
  }

  return {
    phase: "study",
    round: 1,
    status: "idle",
    targetDurationMs: safeSettings.studyMinutes * 60000,
  };
}

/**
 * Applies valid timer settings immediately when idle or break_ready,
 * or queues them for the next block while running, paused, or limit_reached.
 */
function applyTimerSettingsChange(state, nextSettings) {
  const safeSettings = sanitizeTimerSettings(nextSettings);

  if (
    state.status === "running" ||
    state.status === "paused" ||
    state.status === "limit_reached"
  ) {
    return {
      nextState: {
        ...state,
        settings: { ...state.settings },
        queuedSettings: safeSettings,
      },
      queuedNotice: true,
    };
  }

  if (state.status === "break_ready") {
    if (!safeSettings.includeBreaks) {
      const advanced = advancePomodoroCycle(
        state.phase,
        state.round,
        safeSettings
      );
      return {
        nextState: {
          ...state,
          ...advanced,
          settings: safeSettings,
          queuedSettings: null,
          accumulatedMs: 0,
          startedAtMs: null,
        },
        queuedNotice: false,
      };
    }

    return {
      nextState: {
        ...state,
        settings: safeSettings,
        queuedSettings: null,
        targetDurationMs: getTimerPhaseDurationMs(
          "pomodoro",
          state.phase,
          safeSettings
        ),
      },
      queuedNotice: false,
    };
  }

  return {
    nextState: {
      ...state,
      settings: safeSettings,
      queuedSettings: null,
      targetDurationMs:
        state.mode === "pomodoro"
          ? getTimerPhaseDurationMs("pomodoro", state.phase, safeSettings)
          : MAX_STOPWATCH_MS,
    },
    queuedNotice: false,
  };
}

/**
 * Returns true only when errorText matches a form date or minutes validation error.
 */
function isFormDateOrMinutesError(errorText) {
  return (
    typeof errorText === "string" &&
    FORM_DATE_OR_MINUTES_ERRORS.includes(errorText)
  );
}

/**
 * Returns true when state represents an active Pomodoro break phase.
 */
function isTimerBreakPhase(state) {
  return (
    Boolean(state) &&
    state.mode === "pomodoro" &&
    (state.phase === "short_break" || state.phase === "long_break")
  );
}

/**
 * Returns the exact Spanish collapsed toggle label summarizing timer state.
 */
function getTimerCollapsedLabel(state, nowMs) {
  if (!state || typeof state !== "object") {
    return "Usar temporizador";
  }

  const isBreak = isTimerBreakPhase(state);
  if (state.status === "running") {
    const clock = formatTimerClock(getDisplaySecondsForTimer(state, nowMs));
    return isBreak ? `Descanso · ${clock}` : `Temporizador · ${clock}`;
  }
  if (state.status === "paused") {
    const clock = formatTimerClock(getDisplaySecondsForTimer(state, nowMs));
    return isBreak
      ? `Descanso · ${clock} (pausa)`
      : `Temporizador · ${clock} (pausa)`;
  }
  if (state.pendingNotice === "study_finished") {
    return "Temporizador · Estudio terminado";
  }
  if (state.pendingNotice === "break_finished") {
    return "Temporizador · Descanso terminado";
  }
  if (
    state.pendingNotice === "limit_reached" ||
    state.status === "limit_reached"
  ) {
    return "Temporizador · Límite 24 h";
  }
  if (state.status === "break_ready") {
    return TIMER_BREAK_READY_LABEL;
  }

  return "Usar temporizador";
}

/**
 * Returns the browser tab title using strict priority:
 * running/paused block > unacknowledged completion notice > default app title.
 */
function getTimerDocumentTitle(state, nowMs) {
  if (!state || typeof state !== "object") {
    return TIMER_DEFAULT_TITLE;
  }

  const isBreak = isTimerBreakPhase(state);
  if (state.status === "running") {
    const clock = formatTimerClock(getDisplaySecondsForTimer(state, nowMs));
    return isBreak
      ? `Descanso ${clock} · ${TIMER_DEFAULT_TITLE}`
      : `${clock} · ${TIMER_DEFAULT_TITLE}`;
  }
  if (state.status === "paused") {
    const clock = formatTimerClock(getDisplaySecondsForTimer(state, nowMs));
    return isBreak
      ? `Pausa descanso ${clock} · ${TIMER_DEFAULT_TITLE}`
      : `Pausa ${clock} · ${TIMER_DEFAULT_TITLE}`;
  }
  if (state.pendingNotice === "study_finished") {
    return `¡Terminado! · ${TIMER_DEFAULT_TITLE}`;
  }
  if (state.pendingNotice === "break_finished") {
    return `¡Descanso terminado! · ${TIMER_DEFAULT_TITLE}`;
  }
  if (
    state.pendingNotice === "limit_reached" ||
    state.status === "limit_reached"
  ) {
    return `Límite 24 h · ${TIMER_DEFAULT_TITLE}`;
  }

  return TIMER_DEFAULT_TITLE;
}

/**
 * Formats the exact Spanish completion notice for live and reload transitions.
 */
function formatTimerCompletionNotice({
  kind,
  minutes,
  previousMinutes,
  fromReload = false,
} = {}) {
  const hasPrevious =
    typeof previousMinutes === "number" &&
    Number.isFinite(previousMinutes) &&
    previousMinutes > 0;

  if (kind === "study_finished") {
    if (fromReload) {
      return hasPrevious
        ? `Bloque de estudio terminado mientras la página estaba cerrada. Se reemplazaron los ${previousMinutes} min sin guardar por ${minutes} min en el formulario.`
        : `Bloque de estudio terminado mientras la página estaba cerrada. Se pasaron ${minutes} min al formulario.`;
    }
    return hasPrevious
      ? `Bloque de estudio terminado. Se reemplazaron los ${previousMinutes} min sin guardar por ${minutes} min en el formulario. Revisa y pulsa Guardar sesión.`
      : `Bloque de estudio terminado. Se pasaron ${minutes} min al formulario. Revisa y pulsa Guardar sesión.`;
  }

  if (kind === "break_finished") {
    return fromReload
      ? "Descanso terminado mientras la página estaba cerrada."
      : "Descanso terminado. ¿Listo para estudiar?";
  }

  if (kind === "limit_reached") {
    return TIMER_CAP_REACHED_TEXT;
  }

  return "";
}

/**
 * Resolves whether a running timer has reached its target duration at nowMs.
 * Pomodoro study blocks always transfer their configured targetDurationMs (never elapsedMs)
 * and record the local calendar date of the actual completion instant.
 */
function resolveTimerCompletion(state, nowMs, options = {}) {
  const fromReload = Boolean(options && options.fromReload);
  const noCompletion = {
    completed: false,
    nextState: state,
    transfer: null,
    noticeKind: null,
    noticeText: "",
  };

  if (!state || typeof state !== "object" || state.status !== "running") {
    return noCompletion;
  }

  const elapsedMs = computeElapsedMs(state, nowMs);

  if (state.mode === "stopwatch") {
    if (elapsedMs < MAX_STOPWATCH_MS) {
      return noCompletion;
    }

    const noticeText = formatTimerCompletionNotice({
      kind: "limit_reached",
      fromReload,
    });
    return {
      completed: true,
      nextState: {
        ...state,
        status: "limit_reached",
        accumulatedMs: MAX_STOPWATCH_MS,
        startedAtMs: null,
        targetDurationMs: MAX_STOPWATCH_MS,
        pendingNotice: "limit_reached",
        pendingNoticeText: noticeText,
        alertFired: fromReload ? true : false,
      },
      transfer: null,
      noticeKind: "limit_reached",
      noticeText,
    };
  }

  const currentSettings = sanitizeTimerSettings(state.settings);
  const targetDurationMs =
    typeof state.targetDurationMs === "number" &&
    Number.isFinite(state.targetDurationMs) &&
    state.targetDurationMs > 0
      ? state.targetDurationMs
      : getTimerPhaseDurationMs("pomodoro", state.phase, currentSettings);

  if (elapsedMs < targetDurationMs) {
    return noCompletion;
  }

  const baseAccumulatedMs =
    typeof state.accumulatedMs === "number" &&
    Number.isFinite(state.accumulatedMs) &&
    state.accumulatedMs >= 0
      ? state.accumulatedMs
      : 0;
  const remainingAtStartMs = Math.max(0, targetDurationMs - baseAccumulatedMs);
  const completedAtMs =
    typeof state.startedAtMs === "number" && Number.isFinite(state.startedAtMs)
      ? state.startedAtMs + remainingAtStartMs
      : nowMs;
  const completionIsoDate = getLocalIsoDateFromTimestamp(completedAtMs);
  const nextSettings = state.queuedSettings
    ? sanitizeTimerSettings(state.queuedSettings)
    : currentSettings;

  if (state.phase === "study") {
    const minutes = Math.min(
      MAX_TIMER_MINUTES,
      Math.max(1, Math.floor((Math.floor(targetDurationMs / 1000) + 30) / 60))
    );
    const previousMinutes =
      typeof state.unsavedTransferMinutes === "number" &&
      Number.isInteger(state.unsavedTransferMinutes) &&
      state.unsavedTransferMinutes >= 1
        ? state.unsavedTransferMinutes
        : null;
    const advance = advancePomodoroCycle("study", state.round, nextSettings);
    const noticeText = formatTimerCompletionNotice({
      kind: "study_finished",
      minutes,
      previousMinutes,
      fromReload,
    });

    return {
      completed: true,
      nextState: {
        ...state,
        ...advance,
        settings: nextSettings,
        queuedSettings: null,
        accumulatedMs: 0,
        startedAtMs: null,
        pendingNotice: "study_finished",
        pendingNoticeText: noticeText,
        alertFired: fromReload ? true : false,
        unsavedTransferMinutes: minutes,
      },
      transfer: {
        minutes,
        isoDate: completionIsoDate,
        previousMinutes,
      },
      noticeKind: "study_finished",
      noticeText,
    };
  }

  const advance = advancePomodoroCycle(state.phase, state.round, nextSettings);
  const noticeText = formatTimerCompletionNotice({
    kind: "break_finished",
    fromReload,
  });

  return {
    completed: true,
    nextState: {
      ...state,
      ...advance,
      settings: nextSettings,
      queuedSettings: null,
      accumulatedMs: 0,
      startedAtMs: null,
      pendingNotice: "break_finished",
      pendingNoticeText: noticeText,
      alertFired: fromReload ? true : false,
    },
    transfer: null,
    noticeKind: "break_finished",
    noticeText,
  };
}

/**
 * Returns true when switching timer modes requires an inline confirmation.
 */
function shouldConfirmModeSwitch(state) {
  if (!state || typeof state !== "object") {
    return false;
  }
  return state.status !== "idle" || state.pendingNotice !== null;
}

/**
 * Returns true when resetting the timer requires an inline confirmation
 * (at least 30 whole elapsed seconds or stopwatch limit reached).
 */
function shouldConfirmReset(state, nowMs) {
  if (!state || typeof state !== "object") {
    return false;
  }
  if (state.status === "limit_reached") {
    return true;
  }
  return Math.floor(computeElapsedMs(state, nowMs) / 1000) >= TIMER_MIN_SAVE_SECONDS;
}

/**
 * Returns exact Spanish notification title and body for a timer completion kind.
 */
function getTimerNotificationContent(kind, minutes) {
  if (kind === "study_finished") {
    return {
      title: "¡Bloque de estudio terminado!",
      body: `Se pasaron ${minutes} min al formulario. Vuelve para revisar y guardar.`,
    };
  }
  if (kind === "break_finished") {
    return {
      title: "¡Descanso terminado!",
      body: "¿Listo para el siguiente bloque de estudio?",
    };
  }
  if (kind === "limit_reached") {
    return {
      title: "Límite de 24 h alcanzado",
      body: "El cronómetro se detuvo en 1440 min.",
    };
  }
  return null;
}

/**
 * Returns a fresh array describing the local synthesized tone sequence (total <= 1 s).
 */
function getTimerAudioPattern(kind) {
  if (kind === "study_finished" || kind === "test") {
    return [{ freq: 587.33, durationMs: 220, delayMs: 0 }];
  }
  if (kind === "break_finished") {
    return [
      { freq: 523.25, durationMs: 140, delayMs: 0 },
      { freq: 659.25, durationMs: 140, delayMs: 260 },
    ];
  }
  if (kind === "limit_reached") {
    return [
      { freq: 440, durationMs: 120, delayMs: 0 },
      { freq: 440, durationMs: 120, delayMs: 230 },
      { freq: 587.33, durationMs: 120, delayMs: 460 },
    ];
  }
  return [];
}

// --- Organización visual de la pantalla principal (008) ---

/**
 * Returns inclusive local "YYYY-MM-DD" bounds for a history dropdown range key.
 * Uses local calendar arithmetic (setDate for 30 days, integer months for 6 months).
 */
function getHistoryRangeBounds(rangeValue, today) {
  if (!isValidIsoDate(today) || typeof rangeValue !== "string") {
    return null;
  }

  if (rangeValue === HISTORY_RANGE_TODAY) {
    return { startDate: today, endDate: today };
  }

  if (rangeValue === HISTORY_RANGE_30_DAYS) {
    const cursor = crearFechaLocal(today);
    cursor.setDate(cursor.getDate() - 29);
    return { startDate: obtenerFechaLocal(cursor), endDate: today };
  }

  if (rangeValue === HISTORY_RANGE_6_MONTHS) {
    const [year, month] = today.split("-").map(Number);
    const zeroBasedMonth = month - 1 - 5;
    const startYear = year + Math.floor(zeroBasedMonth / 12);
    const startMonth = ((zeroBasedMonth % 12) + 12) % 12 + 1;
    const startDate = `${String(startYear).padStart(4, "0")}-${String(startMonth).padStart(2, "0")}-01`;
    return { startDate, endDate: today };
  }

  if (rangeValue === HISTORY_RANGE_REVIEW) {
    return { startDate: null, endDate: null, isReview: true };
  }

  if (rangeValue.startsWith(HISTORY_RANGE_YEAR_PREFIX)) {
    const yearText = rangeValue.slice(HISTORY_RANGE_YEAR_PREFIX.length);
    if (!/^\d{4}$/.test(yearText)) {
      return null;
    }
    const year = Number(yearText);
    if (year < SESSION_MIN_YEAR) {
      return null;
    }
    return {
      startDate: `${yearText}-01-01`,
      endDate: yearText === today.slice(0, 4) ? today : `${yearText}-12-31`,
    };
  }

  return null;
}

/**
 * Returns true if a raw stored session is computable in local history ranges
 * (strict valid YYYY-MM-DD >= 1900-01-01 and <= today, non-empty string topic, numeric minutes >= 0.01).
 */
function isComputableSessionForHistory(rawSession, today) {
  return getComputableSessionForBreakdown(rawSession, today) !== null;
}

/**
 * Returns the exact Spanish dropdown label for a history range key, or "" if invalid.
 */
function getHistoryRangeLabel(rangeValue) {
  if (typeof rangeValue !== "string") {
    return "";
  }
  if (Object.prototype.hasOwnProperty.call(HISTORY_RANGE_LABELS, rangeValue)) {
    return HISTORY_RANGE_LABELS[rangeValue];
  }
  if (rangeValue.startsWith(HISTORY_RANGE_YEAR_PREFIX)) {
    const yearText = rangeValue.slice(HISTORY_RANGE_YEAR_PREFIX.length);
    if (/^\d{4}$/.test(yearText)) {
      return yearText;
    }
  }
  return "";
}

/**
 * Returns the exact Spanish quick-action button label for jumping to a history range.
 */
function getHistoryQuickActionLabel(rangeValue) {
  if (typeof rangeValue !== "string") {
    return "";
  }
  if (rangeValue === HISTORY_RANGE_TODAY) {
    return "Ver hoy";
  }
  if (rangeValue === HISTORY_RANGE_30_DAYS) {
    return "Ver últimos 30 días";
  }
  if (rangeValue === HISTORY_RANGE_6_MONTHS) {
    return "Ver últimos 6 meses";
  }
  if (rangeValue === HISTORY_RANGE_REVIEW) {
    return "Ver sesiones por revisar";
  }
  if (rangeValue.startsWith(HISTORY_RANGE_YEAR_PREFIX)) {
    const yearText = rangeValue.slice(HISTORY_RANGE_YEAR_PREFIX.length);
    if (/^\d{4}$/.test(yearText)) {
      return `Ver ${yearText}`;
    }
  }
  return "";
}

/**
 * Resolves the original raw session for a history record when available,
 * falling back to the normalized record.session if rawSessions is omitted.
 */
function resolveRawSessionForRecord(record, rawSessions) {
  if (
    Array.isArray(rawSessions) &&
    Number.isInteger(record.rawIndex) &&
    record.rawIndex >= 0 &&
    record.rawIndex < rawSessions.length
  ) {
    return rawSessions[record.rawIndex];
  }
  return record.session;
}

/**
 * Builds the dynamic history dropdown options for an explicit local today date.
 * Always includes "Hoy", never includes "Todo", and only adds ranges that reveal extra sessions.
 */
function getHistoryRangeOptions(records, rawSessions, today) {
  const options = [
    {
      value: HISTORY_RANGE_TODAY,
      label: HISTORY_RANGE_LABELS[HISTORY_RANGE_TODAY],
    },
  ];
  if (!Array.isArray(records) || !isValidIsoDate(today)) {
    return options;
  }

  const bounds30 = getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, today);
  const bounds6 = getHistoryRangeBounds(HISTORY_RANGE_6_MONTHS, today);
  let has30DaysExtra = false;
  let has6MonthsExtra = false;
  let hasReview = false;
  const years = new Set();

  for (const record of records) {
    if (!record || typeof record !== "object") {
      continue;
    }
    const rawSession = resolveRawSessionForRecord(record, rawSessions);
    const computable = getComputableSessionForBreakdown(rawSession, today);
    if (!computable) {
      hasReview = true;
      continue;
    }

    const date = computable.date;
    years.add(Number(date.slice(0, 4)));

    if (date >= bounds30.startDate && date < today) {
      has30DaysExtra = true;
    } else if (date >= bounds6.startDate && date < bounds30.startDate) {
      has6MonthsExtra = true;
    }
  }

  if (has30DaysExtra) {
    options.push({
      value: HISTORY_RANGE_30_DAYS,
      label: HISTORY_RANGE_LABELS[HISTORY_RANGE_30_DAYS],
    });
  }

  if (has6MonthsExtra) {
    options.push({
      value: HISTORY_RANGE_6_MONTHS,
      label: HISTORY_RANGE_LABELS[HISTORY_RANGE_6_MONTHS],
    });
  }

  const sortedYears = [...years].sort((a, b) => b - a);
  for (const year of sortedYears) {
    options.push({
      value: `${HISTORY_RANGE_YEAR_PREFIX}${year}`,
      label: String(year),
    });
  }

  if (hasReview) {
    options.push({
      value: HISTORY_RANGE_REVIEW,
      label: HISTORY_RANGE_LABELS[HISTORY_RANGE_REVIEW],
    });
  }

  return options;
}

/**
 * Returns true if rangeValue is currently present in the available dropdown options.
 */
function isHistoryRangeValid(rangeValue, options) {
  return (
    typeof rangeValue === "string" &&
    Array.isArray(options) &&
    options.some((opt) => opt && opt.value === rangeValue)
  );
}

/**
 * Checks whether a history record belongs to rangeValue using its original saved raw session.
 */
function isRecordInHistoryRange(record, rawSessions, rangeValue, today) {
  if (
    !record ||
    typeof record !== "object" ||
    typeof rangeValue !== "string" ||
    !isValidIsoDate(today)
  ) {
    return false;
  }

  const rawSession = resolveRawSessionForRecord(record, rawSessions);
  if (rangeValue === HISTORY_RANGE_REVIEW) {
    return !isComputableSessionForHistory(rawSession, today);
  }

  const bounds = getHistoryRangeBounds(rangeValue, today);
  if (!bounds || bounds.isReview) {
    return false;
  }

  const computable = getComputableSessionForBreakdown(rawSession, today);
  if (!computable) {
    return false;
  }

  return computable.date >= bounds.startDate && computable.date <= bounds.endDate;
}

/**
 * Filters history records to those visible under rangeValue for an explicit local today date.
 */
function filterSessionRecordsByRange(records, rawSessions, rangeValue, today) {
  if (!Array.isArray(records)) {
    return [];
  }
  return records.filter((record) =>
    isRecordInHistoryRange(record, rawSessions, rangeValue, today)
  );
}

/**
 * Returns the next available range after "Hoy" following the fixed priority order:
 * 30days -> 6months -> most recent concrete year -> review.
 */
function getNextAvailableHistoryRange(options) {
  if (!Array.isArray(options)) {
    return null;
  }

  const candidates = options.filter(
    (opt) => opt && typeof opt.value === "string" && opt.value !== HISTORY_RANGE_TODAY
  );
  if (candidates.length === 0) {
    return null;
  }

  const byPriority = (value) => {
    if (value === HISTORY_RANGE_30_DAYS) {
      return { rank: 0, year: 0 };
    }
    if (value === HISTORY_RANGE_6_MONTHS) {
      return { rank: 1, year: 0 };
    }
    if (value.startsWith(HISTORY_RANGE_YEAR_PREFIX)) {
      const yearText = value.slice(HISTORY_RANGE_YEAR_PREFIX.length);
      if (/^\d{4}$/.test(yearText)) {
        const year = Number(yearText);
        if (year >= SESSION_MIN_YEAR) {
          return { rank: 2, year };
        }
      }
    }
    if (value === HISTORY_RANGE_REVIEW) {
      return { rank: 3, year: 0 };
    }
    return null;
  };

  let best = null;
  let bestScore = null;
  for (const opt of candidates) {
    const score = byPriority(opt.value);
    if (!score) {
      continue;
    }
    if (
      !bestScore ||
      score.rank < bestScore.rank ||
      (score.rank === bestScore.rank && score.year > bestScore.year)
    ) {
      best = opt;
      bestScore = score;
    }
  }

  if (!best) {
    return null;
  }

  return {
    value: best.value,
    label: best.label || getHistoryRangeLabel(best.value),
    quickActionLabel: getHistoryQuickActionLabel(best.value),
  };
}

/**
 * Returns the shortest history range containing a computable local ISO date.
 */
function getShortestRangeContainingDate(isoDate, today) {
  if (
    !isValidIsoDate(today) ||
    !isValidIsoDate(isoDate) ||
    isoDate < SESSION_MIN_ISO_DATE ||
    isoDate > today
  ) {
    return null;
  }

  const bounds30 = getHistoryRangeBounds(HISTORY_RANGE_30_DAYS, today);
  const bounds6 = getHistoryRangeBounds(HISTORY_RANGE_6_MONTHS, today);

  let value;
  if (isoDate === today) {
    value = HISTORY_RANGE_TODAY;
  } else if (isoDate >= bounds30.startDate) {
    value = HISTORY_RANGE_30_DAYS;
  } else if (isoDate >= bounds6.startDate) {
    value = HISTORY_RANGE_6_MONTHS;
  } else {
    value = `${HISTORY_RANGE_YEAR_PREFIX}${isoDate.slice(0, 4)}`;
  }

  return {
    value,
    label: getHistoryRangeLabel(value),
    quickActionLabel: getHistoryQuickActionLabel(value),
  };
}

/**
 * Formats the polite live-region announcement after changing the history range dropdown.
 */
function formatHistoryRangeChangeAnnouncement(rangeLabel, count) {
  const safeCount = Number.isFinite(count) && count > 0 ? count : 0;
  return `Mostrando: ${rangeLabel}. ${formatSessionCountSpanish(safeCount)}.`;
}

/**
 * Formats the notice shown when the previously selected history range becomes empty/invalid.
 */
function formatHistoryRangeLostNotice(rangeLabel) {
  return `El periodo «${rangeLabel}» ya no tiene sesiones. Mostrando hoy.`;
}

/**
 * Formats the polite announcement when clearing the topic filter under the 008 history range model.
 */
function formatFilterClearedForRangeAnnouncement(rangeLabel, count) {
  if (!Number.isFinite(count) || count <= 0) {
    return "Filtro quitado. No hay sesiones registradas.";
  }
  return `Filtro quitado. Mostrando «${rangeLabel}» (${formatSessionCountSpanish(count)}).`;
}

/**
 * Returns true if the register form holds an unsaved draft in memory.
 * Whitespace-only text fields and an untouched preloaded date (even after midnight) are not drafts.
 */
function hasUnsavedRegisterDraft(draft = {}) {
  const input = draft && typeof draft === "object" ? draft : {};
  const hasText = (value) => typeof value === "string" && value.trim().length > 0;

  if (
    hasText(input.topicValue) ||
    hasText(input.minutesValue) ||
    hasText(input.noteValue) ||
    input.hasPendingTimerTransfer === true
  ) {
    return true;
  }

  if (input.isDateTouched === true) {
    const parsed = parseEditableSpanishDate(input.currentDateText);
    if (
      parsed.status !== "ok" ||
      !isValidIsoDate(input.today) ||
      parsed.iso !== input.today
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Returns true when the timer state is active, paused, break_ready, limit_reached,
 * or has an unacknowledged pending notice that should auto-open "Registrar sesión" on load.
 */
function shouldAutoOpenRegisterForTimer(timerState) {
  if (!timerState || typeof timerState !== "object") {
    return false;
  }
  if (
    timerState.status === "running" ||
    timerState.status === "paused" ||
    timerState.status === "break_ready" ||
    timerState.status === "limit_reached"
  ) {
    return true;
  }
  return (
    typeof timerState.pendingNotice === "string" &&
    timerState.pendingNotice.length > 0
  );
}

/**
 * Returns the exact visible label and ariaLabel for the main register toggle button.
 */
function getRegisterButtonState(options = {}) {
  const input = options && typeof options === "object" ? options : {};
  if (input.isOpen) {
    return { ...REGISTER_BUTTON_LABELS.open };
  }
  const hasDraft = Boolean(input.hasDraft);
  const hasTimer = Boolean(input.hasActiveOrPendingTimer);
  if (hasDraft && hasTimer) {
    return { ...REGISTER_BUTTON_LABELS.closedDraftAndTimer };
  }
  if (hasTimer) {
    return { ...REGISTER_BUTTON_LABELS.closedTimer };
  }
  if (hasDraft) {
    return { ...REGISTER_BUTTON_LABELS.closedDraft };
  }
  return { ...REGISTER_BUTTON_LABELS.closedIdle };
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
    hasUnsavedRegisterDraft,
    shouldAutoOpenRegisterForTimer,
    getRegisterButtonState,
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
  const topicBreakdownToggle = document.getElementById("desglose-toggle");
  const topicBreakdownBody = document.getElementById("desglose-cuerpo");
  const topicBreakdownFilterMark = document.getElementById(
    "desglose-filtro-marca"
  );
  const topicBreakdownPeriodButtons = topicBreakdownPanel
    ? Array.from(topicBreakdownPanel.querySelectorAll(".desglose-periodo-btn"))
    : [];
  const topicBreakdownSummary = document.getElementById("desglose-resumen");
  const topicBreakdownState = document.getElementById("desglose-estado");
  const topicBreakdownList = document.getElementById("desglose-lista");
  const topicBreakdownLive = document.getElementById("desglose-live");
  const panelHistorial = document.querySelector(".panel-historial");
  const historyTitle = document.getElementById("titulo-sesiones");
  const historyRangeGroup = document.getElementById("historial-rango-grupo");
  const historyRangeSelect = document.getElementById("historial-rango-select");
  const historyRangePausedNote = document.getElementById("historial-rango-pausa");
  const historyRangeNoticeEl = document.getElementById("historial-rango-aviso");
  const historyRangeNoticeText = document.getElementById(
    "historial-rango-aviso-text"
  );
  const historyRangeNoticeClose = document.getElementById(
    "historial-rango-aviso-close"
  );
  const historyLive = document.getElementById("historial-live");
  const historyRangeEmpty = document.getElementById("historial-rango-vacio");
  const historyRangeEmptyText = document.getElementById(
    "historial-rango-vacio-texto"
  );
  const historyRangeQuickButton = document.getElementById(
    "historial-rango-rapido"
  );
  const topicFilterBar = document.getElementById("historial-filtro-barra");
  const topicFilterText = document.getElementById("historial-filtro-texto");
  const topicFilterClearButton = document.getElementById("historial-filtro-limpiar");
  const topicFilterEmpty = document.getElementById("historial-filtro-vacio");
  const topicFilterEmptyText = document.getElementById("historial-filtro-vacio-texto");
  const topicFilterShowAllButton = document.getElementById("historial-filtro-ver-todas");
  const registerSessionBlock = document.getElementById("register-session-block");
  const registerSessionToggle = document.getElementById("register-session-toggle");
  const registerSessionPanel = document.getElementById("register-session-panel");
  const registerSessionLive = document.getElementById("register-session-live");
  const sessionSavedNoticeEl = document.getElementById("session-saved-notice");
  const sessionSavedNoticeText = document.getElementById(
    "session-saved-notice-text"
  );
  const sessionSavedQuickButton = document.getElementById(
    "session-saved-quick-btn"
  );
  const sessionSavedNoticeClose = document.getElementById(
    "session-saved-notice-close"
  );
  const timerToggle = document.getElementById("timer-toggle");
  const timerLive = document.getElementById("timer-live");
  const timerPanel = document.getElementById("timer-panel");
  const timerModeStopwatch = document.getElementById("timer-mode-stopwatch");
  const timerModePomodoro = document.getElementById("timer-mode-pomodoro");
  const timerPhaseRow = document.getElementById("timer-phase-row");
  const timerPhaseBadge = document.getElementById("timer-phase-badge");
  const timerRoundIndicator = document.getElementById("timer-round-indicator");
  const timerDisplay = document.getElementById("timer-display");
  const timerProgress = document.getElementById("timer-progress");
  const timerProgressFill = document.getElementById("timer-progress-fill");
  const timerActions = document.getElementById("timer-actions");
  const timerConfirm = document.getElementById("timer-confirm");
  const timerConfirmText = document.getElementById("timer-confirm-text");
  const timerConfirmAccept = document.getElementById("timer-confirm-accept");
  const timerConfirmCancel = document.getElementById("timer-confirm-cancel");
  const timerNotice = document.getElementById("timer-notice");
  const timerStorageNotice = document.getElementById("timer-storage-notice");
  const timerAudioNotice = document.getElementById("timer-audio-notice");
  const timerNotificationNoticeEl = document.getElementById(
    "timer-notification-notice"
  );
  const timerSettingsToggle = document.getElementById("timer-settings-toggle");
  const timerSettingsPanel = document.getElementById("timer-settings-panel");
  const timerPomodoroSettings = document.getElementById("timer-pomodoro-settings");
  const timerPresetButtons = timerSettingsPanel
    ? Array.from(timerSettingsPanel.querySelectorAll("[data-preset]"))
    : [];
  const timerIncludeBreaks = document.getElementById("timer-include-breaks");
  const timerSoundToggle = document.getElementById("timer-sound-toggle");
  const timerTestSoundButton = document.getElementById("timer-test-sound");
  const timerNotificationsToggle = document.getElementById(
    "timer-notifications-toggle"
  );
  const timerSettingFields = [
    {
      key: "studyMinutes",
      input: document.getElementById("timer-study-minutes"),
      error: document.getElementById("timer-study-minutes-error"),
      isBreak: false,
    },
    {
      key: "shortBreakMinutes",
      input: document.getElementById("timer-short-break-minutes"),
      error: document.getElementById("timer-short-break-minutes-error"),
      isBreak: true,
    },
    {
      key: "longBreakMinutes",
      input: document.getElementById("timer-long-break-minutes"),
      error: document.getElementById("timer-long-break-minutes-error"),
      isBreak: true,
    },
    {
      key: "roundsBeforeLongBreak",
      input: document.getElementById("timer-rounds"),
      error: document.getElementById("timer-rounds-error"),
      isBreak: false,
    },
  ];
  const submitSessionButton = formulario
    ? formulario.querySelector('button[type="submit"]')
    : null;

  const TIMER_TICK_INTERVAL_MS = 250;
  const TIMER_PHASE_LABELS = {
    study: "Estudio",
    short_break: "Descanso corto",
    long_break: "Descanso largo",
  };

  let hasScrolledHeatmapToEnd = false;
  let themeTransitionTimer = null;
  let lastNoteCounterStatus = "normal";
  const expandedNoteKeys = new Set();
  let renderedNoteEntries = [];
  let noteOverflowFrame = null;
  let storageDegradedNotice = null;
  let openRowState = null;
  let isTopicBreakdownExpanded = false;
  let lastBreakdownSummaryText = "0 min · 0 sesiones";
  let activeTopicPeriod = TOPIC_BREAKDOWN_DEFAULT_PERIOD;
  let activeTopicFilter = null;
  let activeHistoryRange = HISTORY_RANGE_TODAY;
  let historyRangeResetNotice = "";
  let currentEmptyNextRange = null;
  let isRegisterSessionOpen = false;
  let isRegisterDateTouched = false;
  let sessionSavedNotice = null;
  let timerState = createDefaultTimerState();
  let isTimerExpanded = false;
  let isTimerSettingsOpen = false;
  let timerInlineConfirm = null;
  let timerFieldErrors = {
    studyMinutes: "",
    shortBreakMinutes: "",
    longBreakMinutes: "",
    roundsBeforeLongBreak: "",
  };
  let timerStorageWriteError = false;
  let timerAudioBlockedNotice = false;
  let timerAudioUnlockBound = false;
  let audioContext = null;
  let timerNotificationNotice = "";
  let notificationRequestToken = 0;
  let timerTransientNotice = "";
  let timerTickInterval = null;
  let lastTimerActionsKey = "";

  function getNormalizedSessions(sourceRawSessions = rawSessions) {
    if (!Array.isArray(sourceRawSessions)) {
      return [];
    }
    return sourceRawSessions.map(normalizarSesion).filter(Boolean);
  }

  function createActionIcon(action) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.5");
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
    svg.setAttribute("stroke-width", "1.5");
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

    if (pending.type === "range") {
      applyHistoryRangeChange(pending.rangeValue, {
        clearSavedNotice: pending.clearSavedNotice !== false,
        focusSelect: true,
      });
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
          : filterSessionRecordsByRange(
              allRecordsBefore,
              rawSessions,
              activeHistoryRange,
              obtenerFechaLocal()
            );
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
            formatFilterClearedForRangeAnnouncement("", 0)
          );
          if (
            registerSessionToggle &&
            typeof registerSessionToggle.focus === "function"
          ) {
            registerSessionToggle.focus();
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

      const renderResult = renderizarTodo(sesiones);
      const historyResult = renderResult ? renderResult.historyResult : null;

      if (historyResult && historyResult.rangeWasLost) {
        if (
          historyRangeSelect &&
          typeof historyRangeSelect.focus === "function"
        ) {
          historyRangeSelect.focus();
        }
      } else if (historyResult && historyResult.totalCount === 0) {
        if (
          registerSessionToggle &&
          typeof registerSessionToggle.focus === "function"
        ) {
          registerSessionToggle.focus();
        }
      } else if (focusTarget.type === "topic-input") {
        if (
          historyRangeSelect &&
          !historyRangeSelect.disabled &&
          typeof historyRangeSelect.focus === "function"
        ) {
          historyRangeSelect.focus();
        } else if (
          registerSessionToggle &&
          typeof registerSessionToggle.focus === "function"
        ) {
          registerSessionToggle.focus();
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
    datePicker.id = `${idPrefix}-fecha-picker`;
    datePicker.name = `${idPrefix}-fecha-picker`;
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

      const renderResult = renderizarTodo(sesiones);
      const historyResult = renderResult ? renderResult.historyResult : null;

      if (
        activeTopicFilter === null &&
        historyResult &&
        historyResult.rangeWasLost
      ) {
        if (
          historyRangeSelect &&
          typeof historyRangeSelect.focus === "function"
        ) {
          historyRangeSelect.focus();
        }
        return;
      }

      if (activeTopicFilter === null && !findRowElement(rawIndex)) {
        if (
          historyRangeSelect &&
          typeof historyRangeSelect.focus === "function"
        ) {
          historyRangeSelect.focus();
        }
        return;
      }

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
      storageDegradedNotice.setAttribute("role", "alert");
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

  function readTimerStateSafe() {
    try {
      const raw = localStorage.getItem(TIMER_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  function saveTimerStateSafe(state) {
    try {
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(state));
      timerStorageWriteError = false;
      return true;
    } catch {
      timerStorageWriteError = true;
      return false;
    }
  }

  // Selective form transfer and Pomodoro settings UI (T7)
  function applyTimerTransferToForm(transfer, options = {}) {
    if (!transfer || !inputFecha || !inputMinutos) {
      return;
    }
    const { minutes, isoDate } = transfer;
    const moveFocus = Boolean(options && options.moveFocus);

    if (typeof isoDate === "string" && isValidIsoDate(isoDate)) {
      inputFecha.value = isoAFechaEsp(isoDate);
      const todayIso = obtenerFechaLocal();
      if (inputFechaPicker && isoDate <= todayIso) {
        inputFechaPicker.value = isoDate;
      }
    }

    if (Number.isFinite(minutes) && minutes > 0) {
      inputMinutos.value = String(minutes);
    }

    // Preserve topic, note, note counter, open rows, and filters untouched.
    if (
      mensajeError &&
      !mensajeError.hidden &&
      isFormDateOrMinutesError(mensajeError.textContent)
    ) {
      limpiarError();
    }

    if (moveFocus) {
      const hasTopic =
        inputTema &&
        typeof inputTema.value === "string" &&
        inputTema.value.trim().length > 0;
      if (!hasTopic && inputTema && typeof inputTema.focus === "function") {
        inputTema.focus();
      } else if (
        submitSessionButton &&
        typeof submitSessionButton.focus === "function"
      ) {
        submitSessionButton.focus();
      }
    }
  }

  function clearTimerBreakFieldErrors() {
    timerFieldErrors.shortBreakMinutes = "";
    timerFieldErrors.longBreakMinutes = "";
  }

  function syncTimerSettingsUI() {
    if (timerSettingsToggle) {
      timerSettingsToggle.setAttribute("aria-expanded", String(isTimerSettingsOpen));
      timerSettingsToggle.textContent = isTimerSettingsOpen
        ? "Ocultar ajustes"
        : "Personalizar";
    }
    if (timerSettingsPanel) {
      timerSettingsPanel.hidden = !isTimerSettingsOpen;
    }
    if (timerPomodoroSettings) {
      timerPomodoroSettings.hidden = timerState.mode !== "pomodoro";
    }

    const effectiveSettings = getEffectiveSettingsAfterBlock(timerState);
    const activePresetId = getActiveTimerPresetId(effectiveSettings);

    for (const button of timerPresetButtons) {
      const presetId = button.dataset ? button.dataset.preset : "";
      button.setAttribute("aria-pressed", String(activePresetId === presetId));
    }

    if (timerIncludeBreaks) {
      timerIncludeBreaks.checked = effectiveSettings.includeBreaks === true;
    }

    const breaksDisabled = effectiveSettings.includeBreaks !== true;
    for (const field of timerSettingFields) {
      const errorText = timerFieldErrors[field.key] || "";
      if (field.input) {
        if (field.isBreak) {
          field.input.disabled = breaksDisabled;
        }
        if (errorText) {
          field.input.setAttribute("aria-invalid", "true");
        } else {
          field.input.removeAttribute("aria-invalid");
          if (document.activeElement !== field.input) {
            field.input.value = String(effectiveSettings[field.key]);
          }
        }
      }
      if (field.error) {
        field.error.textContent = errorText;
        field.error.hidden = !errorText;
      }
    }

    if (timerSoundToggle) {
      timerSoundToggle.checked = timerState.soundEnabled === true;
    }
    if (timerNotificationsToggle) {
      timerNotificationsToggle.checked = timerState.notificationsEnabled === true;
    }
  }

  function commitTimerSettingsObject(nextSettings) {
    const result = applyTimerSettingsChange(timerState, nextSettings);
    timerState = result.nextState;
    saveTimerStateSafe(timerState);
    renderTimerUI(Date.now());
    if (result.queuedNotice) {
      reAnnounceElement(timerLive, TIMER_QUEUED_SETTINGS_TEXT);
    }
  }

  function commitTimerSettingField(field) {
    if (!field || !field.input || field.input.disabled) {
      return;
    }
    const parsed = parseTimerSettingField(field.key, field.input.value);
    if (!parsed.ok) {
      timerFieldErrors[field.key] = parsed.error;
      syncTimerSettingsUI();
      return;
    }

    timerFieldErrors[field.key] = "";
    field.input.value = String(parsed.value);
    const baseSettings = getEffectiveSettingsAfterBlock(timerState);
    if (parsed.value !== baseSettings[field.key]) {
      commitTimerSettingsObject({
        ...baseSettings,
        [field.key]: parsed.value,
      });
    } else {
      syncTimerSettingsUI();
    }
  }

  function applyTimerPreset(presetId) {
    const preset = TIMER_PRESETS.find((item) => item.id === presetId);
    if (!preset) {
      return;
    }
    const nextSettings = {
      studyMinutes: preset.studyMinutes,
      includeBreaks: true,
      shortBreakMinutes: preset.shortBreakMinutes,
      longBreakMinutes: preset.longBreakMinutes,
      roundsBeforeLongBreak: preset.roundsBeforeLongBreak,
    };
    for (const field of timerSettingFields) {
      timerFieldErrors[field.key] = "";
      if (field.input) {
        field.input.value = String(nextSettings[field.key]);
      }
    }
    commitTimerSettingsObject(nextSettings);
  }

  function handleIncludeBreaksChange() {
    if (!timerIncludeBreaks) {
      return;
    }
    const includeBreaks = timerIncludeBreaks.checked === true;
    if (!includeBreaks) {
      clearTimerBreakFieldErrors();
    }
    const baseSettings = getEffectiveSettingsAfterBlock(timerState);
    commitTimerSettingsObject({
      ...baseSettings,
      includeBreaks,
    });
  }

  // Tab title, synthesized local audio, and optional system notifications (T8)
  function syncTimerAlertNotices() {
    if (timerAudioNotice) {
      if (timerAudioBlockedNotice) {
        timerAudioNotice.textContent = TIMER_AUDIO_BLOCKED_TEXT;
        timerAudioNotice.hidden = false;
      } else {
        timerAudioNotice.textContent = "";
        timerAudioNotice.hidden = true;
      }
    }
    if (timerNotificationNoticeEl) {
      if (timerNotificationNotice) {
        timerNotificationNoticeEl.textContent = timerNotificationNotice;
        timerNotificationNoticeEl.hidden = false;
      } else {
        timerNotificationNoticeEl.textContent = "";
        timerNotificationNoticeEl.hidden = true;
      }
    }
  }

  function syncTimerDocumentTitle(nowMs = Date.now()) {
    const nextTitle = getTimerDocumentTitle(timerState, nowMs);
    if (document.title !== nextTitle) {
      document.title = nextTitle;
    }
  }

  function getAudioContextCtor() {
    if (typeof window === "undefined") {
      return null;
    }
    return window.AudioContext || window.webkitAudioContext || null;
  }

  function unbindTimerAudioUnlock() {
    if (!timerAudioUnlockBound) {
      return;
    }
    timerAudioUnlockBound = false;
    document.removeEventListener("pointerdown", handleDeferredAudioUnlock);
    document.removeEventListener("keydown", handleDeferredAudioUnlock);
  }

  function handleDeferredAudioUnlock() {
    unbindTimerAudioUnlock();
    // Unlock audio for future completions without replaying any past alert.
    unlockTimerAudio({ reportFailure: false });
  }

  function bindTimerAudioUnlock() {
    if (timerAudioUnlockBound) {
      return;
    }
    timerAudioUnlockBound = true;
    document.addEventListener("pointerdown", handleDeferredAudioUnlock, {
      once: true,
    });
    document.addEventListener("keydown", handleDeferredAudioUnlock, {
      once: true,
    });
  }

  function showTimerAudioBlockedNotice() {
    timerAudioBlockedNotice = true;
    syncTimerAlertNotices();
    bindTimerAudioUnlock();
  }

  function clearTimerAudioBlockedNotice() {
    timerAudioBlockedNotice = false;
    unbindTimerAudioUnlock();
    syncTimerAlertNotices();
  }

  function ensureAudioContext() {
    const AudioCtor = getAudioContextCtor();
    if (!AudioCtor) {
      return null;
    }
    try {
      if (!audioContext) {
        audioContext = new AudioCtor();
      }
      return audioContext;
    } catch {
      return null;
    }
  }

  function unlockTimerAudio(options = {}) {
    const reportFailure = Boolean(options && options.reportFailure);
    const ctx = ensureAudioContext();
    if (!ctx) {
      if (reportFailure) {
        showTimerAudioBlockedNotice();
      }
      return;
    }
    try {
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        const result = ctx.resume();
        if (result && typeof result.then === "function") {
          result
            .then(() => {
              if (audioContext && audioContext.state === "running") {
                clearTimerAudioBlockedNotice();
              } else if (reportFailure) {
                showTimerAudioBlockedNotice();
              }
            })
            .catch(() => {
              if (reportFailure) {
                showTimerAudioBlockedNotice();
              }
            });
          return;
        }
      }
      if (ctx.state === "running") {
        clearTimerAudioBlockedNotice();
      }
    } catch {
      if (reportFailure) {
        showTimerAudioBlockedNotice();
      }
    }
  }

  function scheduleTimerAudioPattern(ctx, kind) {
    const pattern = getTimerAudioPattern(kind);
    if (!pattern.length) {
      return;
    }
    const baseTime = ctx.currentTime;
    for (const tone of pattern) {
      const startTime = baseTime + tone.delayMs / 1000;
      const durationSec = tone.durationMs / 1000;
      const endTime = startTime + durationSec;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(tone.freq, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.18, startTime + 0.015);
      gain.gain.setValueAtTime(0.18, Math.max(startTime + 0.015, endTime - 0.03));
      gain.gain.linearRampToValueAtTime(0.0001, endTime);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(startTime);
      oscillator.stop(endTime + 0.01);
    }
  }

  function playTimerSound(kind) {
    const ctx = ensureAudioContext();
    if (!ctx) {
      showTimerAudioBlockedNotice();
      return;
    }
    try {
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        let settled = false;
        let blockedTimeoutId = null;
        if (typeof window !== "undefined" && typeof window.setTimeout === "function") {
          blockedTimeoutId = window.setTimeout(() => {
            if (!settled) {
              settled = true;
              showTimerAudioBlockedNotice();
            }
          }, 250);
        }
        const clearBlockedTimeout = () => {
          if (blockedTimeoutId !== null) {
            clearTimeout(blockedTimeoutId);
            blockedTimeoutId = null;
          }
        };
        const result = ctx.resume();
        if (result && typeof result.then === "function") {
          result
            .then(() => {
              clearBlockedTimeout();
              if (audioContext && audioContext.state === "running") {
                const wasBlocked = settled;
                settled = true;
                clearTimerAudioBlockedNotice();
                if (!wasBlocked) {
                  scheduleTimerAudioPattern(audioContext, kind);
                }
              } else if (!settled) {
                settled = true;
                showTimerAudioBlockedNotice();
              }
            })
            .catch(() => {
              clearBlockedTimeout();
              if (!settled) {
                settled = true;
                showTimerAudioBlockedNotice();
              }
            });
          return;
        }
        clearBlockedTimeout();
      }
      clearTimerAudioBlockedNotice();
      scheduleTimerAudioPattern(ctx, kind);
    } catch {
      showTimerAudioBlockedNotice();
    }
  }

  function getNotificationPermissionState() {
    if (typeof Notification === "undefined") {
      return "unavailable";
    }
    try {
      const permission = Notification.permission;
      if (
        permission === "granted" ||
        permission === "denied" ||
        permission === "default"
      ) {
        return permission;
      }
      return "unavailable";
    } catch {
      return "unavailable";
    }
  }

  function reconcileStoredNotificationPermission() {
    if (!timerState.notificationsEnabled) {
      return;
    }
    const status = getNotificationPermissionState();
    if (status === "granted") {
      timerNotificationNotice = "";
      return;
    }
    timerState = { ...timerState, notificationsEnabled: false };
    if (status === "unavailable") {
      timerNotificationNotice = TIMER_NOTIFICATION_UNAVAILABLE_TEXT;
    } else if (status === "denied") {
      timerNotificationNotice = TIMER_NOTIFICATION_DENIED_TEXT;
    } else {
      timerNotificationNotice = TIMER_NOTIFICATION_DISMISSED_TEXT;
    }
    saveTimerStateSafe(timerState);
  }

  function applyNotificationPermissionOutcome(outcome) {
    if (outcome === "granted") {
      timerState = { ...timerState, notificationsEnabled: true };
      timerNotificationNotice = "";
    } else if (outcome === "denied") {
      timerState = { ...timerState, notificationsEnabled: false };
      timerNotificationNotice = TIMER_NOTIFICATION_DENIED_TEXT;
    } else if (outcome === "unavailable") {
      timerState = { ...timerState, notificationsEnabled: false };
      timerNotificationNotice = TIMER_NOTIFICATION_UNAVAILABLE_TEXT;
    } else {
      timerState = { ...timerState, notificationsEnabled: false };
      timerNotificationNotice = TIMER_NOTIFICATION_DISMISSED_TEXT;
    }
    saveTimerStateSafe(timerState);
    renderTimerUI(Date.now());
  }

  function handleSoundToggleChange() {
    if (!timerSoundToggle) {
      return;
    }
    const enabled = timerSoundToggle.checked === true;
    timerState = { ...timerState, soundEnabled: enabled };
    saveTimerStateSafe(timerState);
    if (enabled) {
      unlockTimerAudio({ reportFailure: true });
    } else {
      clearTimerAudioBlockedNotice();
    }
    renderTimerUI(Date.now());
  }

  function handleNotificationsToggleChange() {
    if (!timerNotificationsToggle) {
      return;
    }
    notificationRequestToken += 1;
    const currentToken = notificationRequestToken;

    if (!timerNotificationsToggle.checked) {
      timerState = { ...timerState, notificationsEnabled: false };
      timerNotificationNotice = "";
      saveTimerStateSafe(timerState);
      renderTimerUI(Date.now());
      return;
    }

    const status = getNotificationPermissionState();
    if (status === "unavailable") {
      applyNotificationPermissionOutcome("unavailable");
      return;
    }
    if (status === "granted") {
      applyNotificationPermissionOutcome("granted");
      return;
    }
    if (status === "denied") {
      applyNotificationPermissionOutcome("denied");
      return;
    }

    if (typeof Notification.requestPermission !== "function") {
      applyNotificationPermissionOutcome("unavailable");
      return;
    }

    try {
      let settled = false;
      const finish = (outcome) => {
        if (settled || currentToken !== notificationRequestToken) {
          return;
        }
        settled = true;
        const effectiveOutcome =
          outcome === "granted" &&
          getNotificationPermissionState() !== "granted"
            ? "unavailable"
            : outcome;
        applyNotificationPermissionOutcome(effectiveOutcome);
      };
      const result = Notification.requestPermission((legacyResult) => {
        finish(legacyResult);
      });
      if (result && typeof result.then === "function") {
        result
          .then((permission) => finish(permission))
          .catch(() => finish("unavailable"));
      } else if (typeof result === "string") {
        finish(result);
      }
    } catch {
      applyNotificationPermissionOutcome("unavailable");
    }
  }

  function sendTimerNotification(kind, minutes) {
    if (
      !timerState.notificationsEnabled ||
      getNotificationPermissionState() !== "granted"
    ) {
      return;
    }
    const isHiddenOrUnfocused =
      document.visibilityState === "hidden" ||
      document.hidden === true ||
      (typeof document.hasFocus === "function" && !document.hasFocus());
    if (!isHiddenOrUnfocused) {
      return;
    }
    const content = getTimerNotificationContent(kind, minutes);
    if (!content) {
      return;
    }
    try {
      const notification = new Notification(content.title, {
        body: content.body,
      });
      notification.onclick = () => {
        if (
          typeof window !== "undefined" &&
          typeof window.focus === "function"
        ) {
          try {
            window.focus();
          } catch {
            // Ignore browser window focus restrictions
          }
        }
        try {
          notification.close();
        } catch {
          // Ignore close errors
        }
        openRegisterAndTimerFromNotification();
      };
    } catch {
      timerNotificationNotice = TIMER_NOTIFICATION_UNAVAILABLE_TEXT;
      syncTimerAlertNotices();
    }
  }

  function onTimerCompletionAlerts(completion) {
    if (!completion || !completion.noticeKind) {
      return;
    }
    if (timerState.soundEnabled) {
      playTimerSound(completion.noticeKind);
    }
    const minutes =
      completion.transfer && Number.isFinite(completion.transfer.minutes)
        ? completion.transfer.minutes
        : 0;
    sendTimerNotification(completion.noticeKind, minutes);
  }

  function getEffectiveSettingsAfterBlock(state) {
    return state.queuedSettings
      ? sanitizeTimerSettings(state.queuedSettings)
      : sanitizeTimerSettings(state.settings);
  }

  function stopTimerTickLoop() {
    if (timerTickInterval !== null) {
      clearInterval(timerTickInterval);
      timerTickInterval = null;
    }
  }

  function syncTimerTickLoop() {
    if (timerState.status === "running") {
      if (timerTickInterval === null && typeof window !== "undefined") {
        timerTickInterval = window.setInterval(
          reconcileLiveTimer,
          TIMER_TICK_INTERVAL_MS
        );
      }
    } else {
      stopTimerTickLoop();
    }
  }

  function createTimerActionButton(action, label, variant = "") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = variant
      ? `timer-action-btn ${variant}`
      : "timer-action-btn";
    button.dataset.timerAction = action;
    button.textContent = label;
    return button;
  }

  function getTimerActionDescriptors(state) {
    if (state.status === "limit_reached") {
      return [
        { action: "stop-and-use", label: "Detener y usar", variant: "timer-action-primary" },
        { action: "reset", label: "Reiniciar", variant: "" },
      ];
    }
    if (state.status === "break_ready") {
      return [
        { action: "start-break", label: "Iniciar descanso", variant: "timer-action-primary" },
        { action: "skip-break", label: "Saltar descanso", variant: "" },
      ];
    }

    const isBreak = isTimerBreakPhase(state);
    if (state.status === "running") {
      if (isBreak) {
        return [
          { action: "pause", label: "Pausar", variant: "timer-action-primary" },
          { action: "skip-break", label: "Saltar descanso", variant: "" },
        ];
      }
      return [
        { action: "pause", label: "Pausar", variant: "timer-action-primary" },
        { action: "stop-and-use", label: "Detener y usar", variant: "" },
        { action: "reset", label: "Reiniciar", variant: "" },
      ];
    }

    if (state.status === "paused") {
      if (isBreak) {
        return [
          { action: "resume", label: "Reanudar", variant: "timer-action-primary" },
          { action: "skip-break", label: "Saltar descanso", variant: "" },
        ];
      }
      return [
        { action: "resume", label: "Reanudar", variant: "timer-action-primary" },
        { action: "stop-and-use", label: "Detener y usar", variant: "" },
        { action: "reset", label: "Reiniciar", variant: "" },
      ];
    }

    return [{ action: "start", label: "Iniciar", variant: "timer-action-primary" }];
  }

  function focusTimerModeButton(mode) {
    const target =
      mode === "stopwatch" ? timerModeStopwatch : timerModePomodoro;
    if (target && typeof target.focus === "function") {
      target.focus();
    }
  }

  function focusTimerActionButton(action) {
    if (!timerActions) {
      return;
    }
    const button = timerActions.querySelector(`[data-timer-action="${action}"]`);
    if (button && typeof button.focus === "function") {
      button.focus();
    }
  }

  function renderTimerUI(nowMs = Date.now()) {
    if (!timerToggle || !timerPanel) {
      return;
    }

    timerToggle.setAttribute("aria-expanded", String(isTimerExpanded));
    timerToggle.textContent = isTimerExpanded
      ? "Ocultar temporizador"
      : getTimerCollapsedLabel(timerState, nowMs);
    timerPanel.hidden = !isTimerExpanded;

    if (timerModeStopwatch) {
      timerModeStopwatch.setAttribute(
        "aria-pressed",
        String(timerState.mode === "stopwatch")
      );
    }
    if (timerModePomodoro) {
      timerModePomodoro.setAttribute(
        "aria-pressed",
        String(timerState.mode === "pomodoro")
      );
    }

    const isPomodoro = timerState.mode === "pomodoro";
    if (timerPhaseRow) {
      timerPhaseRow.hidden = !isPomodoro;
    }
    if (timerProgress) {
      timerProgress.hidden = !isPomodoro;
    }

    if (isPomodoro) {
      const isBreak = isTimerBreakPhase(timerState);
      if (timerPhaseBadge) {
        timerPhaseBadge.textContent =
          TIMER_PHASE_LABELS[timerState.phase] || TIMER_PHASE_LABELS.study;
        timerPhaseBadge.dataset.phase = timerState.phase;
        timerPhaseBadge.classList.toggle("is-break", isBreak);
      }
      if (timerRoundIndicator) {
        timerRoundIndicator.textContent = `Ronda ${timerState.round} de ${timerState.settings.roundsBeforeLongBreak}`;
      }
      if (timerProgressFill) {
        const elapsedMs = computeElapsedMs(timerState, nowMs);
        const percent =
          timerState.targetDurationMs > 0
            ? Math.max(0, Math.min(100, (elapsedMs / timerState.targetDurationMs) * 100))
            : 0;
        timerProgressFill.style.width = `${percent}%`;
      }
    } else if (timerProgressFill) {
      timerProgressFill.style.width = "0%";
    }

    if (timerDisplay) {
      timerDisplay.textContent = formatTimerClock(
        getDisplaySecondsForTimer(timerState, nowMs)
      );
    }

    if (timerActions) {
      const actionsKey = `${timerState.mode}|${timerState.phase}|${timerState.status}`;
      if (actionsKey !== lastTimerActionsKey) {
        const descriptors = getTimerActionDescriptors(timerState);
        const buttons = descriptors.map((item) =>
          createTimerActionButton(item.action, item.label, item.variant)
        );
        timerActions.replaceChildren(...buttons);
        lastTimerActionsKey = actionsKey;
      }
    }

    if (timerConfirm && timerConfirmText && timerConfirmAccept && timerConfirmCancel) {
      if (timerInlineConfirm === null) {
        timerConfirm.hidden = true;
        timerConfirmText.textContent = "";
        timerConfirmAccept.textContent = "";
        timerConfirmCancel.textContent = "";
      } else if (timerInlineConfirm.type === "switch_mode") {
        timerConfirmText.textContent = TIMER_CONFIRM_SWITCH_MODE_TEXT;
        timerConfirmAccept.textContent = "Cambiar y descartar";
        timerConfirmCancel.textContent = "Seguir con el actual";
        timerConfirm.hidden = false;
      } else if (timerInlineConfirm.type === "reset") {
        timerConfirmText.textContent = TIMER_CONFIRM_RESET_TEXT;
        timerConfirmAccept.textContent = "Reiniciar";
        timerConfirmCancel.textContent = "Cancelar";
        timerConfirm.hidden = false;
      }
    }

    if (timerNotice) {
      const baseNotice = timerState.pendingNoticeText || timerTransientNotice;
      const queuedNoticeText =
        timerState.queuedSettings !== null ? TIMER_QUEUED_SETTINGS_TEXT : "";
      const noticeMessage =
        baseNotice && queuedNoticeText && baseNotice !== queuedNoticeText
          ? `${baseNotice} ${queuedNoticeText}`
          : baseNotice || queuedNoticeText;
      timerNotice.textContent = noticeMessage;
      timerNotice.hidden = !noticeMessage;
    }

    if (timerStorageNotice) {
      if (timerStorageWriteError) {
        timerStorageNotice.textContent = TIMER_STORAGE_WRITE_ERROR_TEXT;
        timerStorageNotice.hidden = false;
      } else {
        timerStorageNotice.textContent = "";
        timerStorageNotice.hidden = true;
      }
    }

    syncTimerAlertNotices();
    syncTimerSettingsUI();
    syncTimerDocumentTitle(nowMs);
    syncRegisterSessionUI();
  }

  function reconcileLiveTimer() {
    const nowMs = Date.now();
    if (timerState.status === "running") {
      const completion = resolveTimerCompletion(timerState, nowMs, {
        fromReload: false,
      });
      if (completion.completed) {
        timerState = completion.nextState;
        if (
          timerInlineConfirm !== null &&
          timerInlineConfirm.type === "reset" &&
          timerState.status !== "limit_reached"
        ) {
          timerInlineConfirm = null;
        }
        stopTimerTickLoop();
        if (completion.transfer !== null) {
          applyTimerTransferToForm(completion.transfer, { moveFocus: false });
        }
        if (!timerState.alertFired) {
          timerState.alertFired = true;
          saveTimerStateSafe(timerState);
          reAnnounceElement(timerLive, completion.noticeText);
          onTimerCompletionAlerts(completion);
        } else {
          saveTimerStateSafe(timerState);
        }
      }
    }
    syncTimerTickLoop();
    renderTimerUI(nowMs);
  }

  // Returns the shortest range quick-action when a newly saved session falls
  // outside the active history range without an active topic filter.
  function getSavedSessionQuickRangeOption(savedRawIndex, savedSession, todayIso) {
    if (activeTopicFilter !== null) {
      return null;
    }
    const savedRecord = { rawIndex: savedRawIndex, session: savedSession };
    if (
      isRecordInHistoryRange(
        savedRecord,
        rawSessions,
        activeHistoryRange,
        todayIso
      )
    ) {
      return null;
    }
    return getShortestRangeContainingDate(savedSession.date, todayIso);
  }

  function syncRegisterSessionUI() {
    if (registerSessionToggle) {
      const hasDraft = hasUnsavedRegisterDraft({
        topicValue: inputTema ? inputTema.value : "",
        minutesValue: inputMinutos ? inputMinutos.value : "",
        noteValue: inputNota ? inputNota.value : "",
        currentDateText: inputFecha ? inputFecha.value : "",
        isDateTouched: isRegisterDateTouched,
        hasPendingTimerTransfer: timerState.unsavedTransferMinutes !== null,
        today: obtenerFechaLocal(),
      });
      const hasActiveOrPendingTimer = shouldAutoOpenRegisterForTimer(timerState);
      const buttonState = getRegisterButtonState({
        isOpen: isRegisterSessionOpen,
        hasDraft,
        hasActiveOrPendingTimer,
      });
      registerSessionToggle.setAttribute(
        "aria-expanded",
        String(isRegisterSessionOpen)
      );
      registerSessionToggle.textContent = buttonState.label;
      registerSessionToggle.setAttribute("aria-label", buttonState.ariaLabel);
    }

    if (registerSessionPanel) {
      registerSessionPanel.hidden = !isRegisterSessionOpen;
    }

    if (sessionSavedNoticeEl && sessionSavedNoticeText && sessionSavedQuickButton) {
      if (sessionSavedNotice === null) {
        sessionSavedNoticeEl.hidden = true;
        sessionSavedNoticeText.textContent = HISTORY_SESSION_SAVED_TEXT;
        sessionSavedQuickButton.hidden = true;
        sessionSavedQuickButton.textContent = "";
        delete sessionSavedQuickButton.dataset.rangeValue;
      } else {
        sessionSavedNoticeText.textContent =
          sessionSavedNotice.text || HISTORY_SESSION_SAVED_TEXT;
        const rangeOption = sessionSavedNotice.rangeOption;
        if (rangeOption && rangeOption.quickActionLabel) {
          sessionSavedQuickButton.textContent = rangeOption.quickActionLabel;
          sessionSavedQuickButton.dataset.rangeValue = rangeOption.value;
          sessionSavedQuickButton.hidden = false;
        } else {
          sessionSavedQuickButton.hidden = true;
          sessionSavedQuickButton.textContent = "";
          delete sessionSavedQuickButton.dataset.rangeValue;
        }
        sessionSavedNoticeEl.hidden = false;
      }
    }
  }

  function openRegisterSessionPanel() {
    if (!isRegisterDateTouched && timerState.unsavedTransferMinutes === null) {
      prepararFechaPorDefecto();
    }
    sessionSavedNotice = null;
    isRegisterSessionOpen = true;
    syncRegisterSessionUI();
    syncHistoryRangeEmptyQuickButton();
    if (inputTema && typeof inputTema.focus === "function") {
      inputTema.focus();
    }
  }

  function collapseRegisterSessionPanel(restoreFocus = true) {
    isRegisterSessionOpen = false;
    if (timerInlineConfirm !== null) {
      timerInlineConfirm = null;
      renderTimerUI(Date.now());
    } else {
      syncRegisterSessionUI();
    }
    if (
      restoreFocus &&
      registerSessionToggle &&
      typeof registerSessionToggle.focus === "function"
    ) {
      registerSessionToggle.focus();
    }
  }

  function openRegisterAndTimerFromNotification() {
    if (!isRegisterSessionOpen) {
      isRegisterSessionOpen = true;
      syncRegisterSessionUI();
    }
    expandTimerPanel();
  }

  function expandTimerPanel() {
    isTimerExpanded = true;
    renderTimerUI(Date.now());
    focusTimerModeButton(timerState.mode);
  }

  function collapseTimerPanel(restoreFocus = true) {
    isTimerExpanded = false;
    timerInlineConfirm = null;
    renderTimerUI(Date.now());
    if (restoreFocus && timerToggle && typeof timerToggle.focus === "function") {
      timerToggle.focus();
    }
  }

  function cancelTimerInlineConfirm() {
    if (timerInlineConfirm === null) {
      return;
    }
    const previous = timerInlineConfirm;
    timerInlineConfirm = null;
    renderTimerUI(Date.now());
    if (previous.type === "switch_mode") {
      focusTimerModeButton(previous.nextMode);
    } else if (previous.type === "reset") {
      focusTimerActionButton("reset");
    }
  }

  function performModeSwitch(nextMode) {
    if (!TIMER_VALID_MODES.has(nextMode)) {
      return;
    }
    const nowMs = Date.now();
    const nextSettings = getEffectiveSettingsAfterBlock(timerState);
    timerState = {
      ...timerState,
      mode: nextMode,
      phase: "study",
      round: 1,
      status: "idle",
      settings: nextSettings,
      queuedSettings: null,
      accumulatedMs: 0,
      startedAtMs: null,
      targetDurationMs: getTimerPhaseDurationMs(nextMode, "study", nextSettings),
      pendingNotice: null,
      pendingNoticeText: "",
      alertFired: false,
    };
    timerInlineConfirm = null;
    timerTransientNotice = "";
    stopTimerTickLoop();
    saveTimerStateSafe(timerState);
    renderTimerUI(nowMs);
    focusTimerModeButton(nextMode);
    reAnnounceElement(
      timerLive,
      nextMode === "stopwatch" ? "Modo Cronómetro." : "Modo Pomodoro."
    );
  }

  function requestModeSwitch(nextMode) {
    if (!TIMER_VALID_MODES.has(nextMode) || nextMode === timerState.mode) {
      return;
    }
    if (shouldConfirmModeSwitch(timerState)) {
      timerInlineConfirm = { type: "switch_mode", nextMode };
      renderTimerUI(Date.now());
      if (timerConfirmCancel && typeof timerConfirmCancel.focus === "function") {
        timerConfirmCancel.focus();
      }
      return;
    }
    performModeSwitch(nextMode);
  }

  function performTimerReset() {
    const nowMs = Date.now();
    const nextSettings = getEffectiveSettingsAfterBlock(timerState);
    timerState = {
      ...timerState,
      phase: "study",
      round: timerState.mode === "stopwatch" ? 1 : timerState.round,
      status: "idle",
      settings: nextSettings,
      queuedSettings: null,
      accumulatedMs: 0,
      startedAtMs: null,
      targetDurationMs: getTimerPhaseDurationMs(
        timerState.mode,
        "study",
        nextSettings
      ),
      pendingNotice: null,
      pendingNoticeText: "",
      alertFired: false,
    };
    timerInlineConfirm = null;
    timerTransientNotice = "";
    stopTimerTickLoop();
    saveTimerStateSafe(timerState);
    renderTimerUI(nowMs);
    focusTimerActionButton("start");
    reAnnounceElement(timerLive, "Temporizador reiniciado.");
  }

  function requestTimerReset() {
    if (shouldConfirmReset(timerState, Date.now())) {
      timerInlineConfirm = { type: "reset" };
      renderTimerUI(Date.now());
      if (timerConfirmCancel && typeof timerConfirmCancel.focus === "function") {
        timerConfirmCancel.focus();
      }
      return;
    }
    performTimerReset();
  }

  function performTimerStart() {
    if (timerState.status !== "idle") {
      return;
    }
    unlockTimerAudio({ reportFailure: timerState.soundEnabled });
    const nowMs = Date.now();
    timerState = {
      ...timerState,
      status: "running",
      accumulatedMs: 0,
      startedAtMs: nowMs,
      targetDurationMs: getTimerPhaseDurationMs(
        timerState.mode,
        timerState.phase,
        timerState.settings
      ),
      pendingNotice: null,
      pendingNoticeText: "",
      alertFired: false,
    };
    timerInlineConfirm = null;
    timerTransientNotice = "";
    saveTimerStateSafe(timerState);
    syncTimerTickLoop();
    renderTimerUI(nowMs);
    focusTimerActionButton("pause");
    reAnnounceElement(
      timerLive,
      timerState.mode === "stopwatch"
        ? "Cronómetro iniciado."
        : "Bloque de estudio iniciado."
    );
  }

  function performTimerPause() {
    if (timerState.status !== "running") {
      return;
    }
    const nowMs = Date.now();
    const completion = resolveTimerCompletion(timerState, nowMs, {
      fromReload: false,
    });
    if (completion.completed) {
      reconcileLiveTimer();
      return;
    }
    const elapsedMs = computeElapsedMs(timerState, nowMs);
    timerState = {
      ...timerState,
      status: "paused",
      accumulatedMs: Math.min(elapsedMs, MAX_STOPWATCH_MS),
      startedAtMs: null,
    };
    stopTimerTickLoop();
    saveTimerStateSafe(timerState);
    renderTimerUI(nowMs);
    focusTimerActionButton("resume");
    reAnnounceElement(
      timerLive,
      isTimerBreakPhase(timerState)
        ? "Descanso en pausa."
        : "Temporizador en pausa."
    );
  }

  function performTimerResume() {
    if (timerState.status !== "paused") {
      return;
    }
    unlockTimerAudio({ reportFailure: timerState.soundEnabled });
    const nowMs = Date.now();
    timerState = {
      ...timerState,
      status: "running",
      startedAtMs: nowMs,
    };
    saveTimerStateSafe(timerState);
    syncTimerTickLoop();
    renderTimerUI(nowMs);
    focusTimerActionButton("pause");
    reAnnounceElement(
      timerLive,
      isTimerBreakPhase(timerState)
        ? "Descanso reanudado."
        : "Temporizador reanudado."
    );
  }

  function performStartBreak() {
    if (timerState.status !== "break_ready") {
      return;
    }
    unlockTimerAudio({ reportFailure: timerState.soundEnabled });
    const nowMs = Date.now();
    const label =
      timerState.phase === "long_break"
        ? "Descanso largo iniciado."
        : "Descanso corto iniciado.";
    timerState = {
      ...timerState,
      status: "running",
      accumulatedMs: 0,
      startedAtMs: nowMs,
      targetDurationMs: getTimerPhaseDurationMs(
        "pomodoro",
        timerState.phase,
        timerState.settings
      ),
      pendingNotice: null,
      pendingNoticeText: "",
      alertFired: false,
    };
    timerInlineConfirm = null;
    timerTransientNotice = "";
    saveTimerStateSafe(timerState);
    syncTimerTickLoop();
    renderTimerUI(nowMs);
    focusTimerActionButton("pause");
    reAnnounceElement(timerLive, label);
  }

  function performSkipBreak() {
    if (!isTimerBreakPhase(timerState)) {
      return;
    }
    const nowMs = Date.now();
    const nextSettings = getEffectiveSettingsAfterBlock(timerState);
    const advanced = advancePomodoroCycle(
      timerState.phase,
      timerState.round,
      nextSettings
    );
    timerState = {
      ...timerState,
      ...advanced,
      settings: nextSettings,
      queuedSettings: null,
      accumulatedMs: 0,
      startedAtMs: null,
      pendingNotice: null,
      pendingNoticeText: "",
      alertFired: false,
    };
    timerInlineConfirm = null;
    timerTransientNotice = "";
    stopTimerTickLoop();
    saveTimerStateSafe(timerState);
    renderTimerUI(nowMs);
    focusTimerActionButton("start");
    reAnnounceElement(timerLive, "Descanso saltado.");
  }

  function performStopAndUse() {
    if (
      timerState.status !== "running" &&
      timerState.status !== "paused" &&
      timerState.status !== "limit_reached"
    ) {
      return;
    }
    if (isTimerBreakPhase(timerState)) {
      return;
    }
    const nowMs = Date.now();
    const elapsedMs = computeElapsedMs(timerState, nowMs);
    const result = calculateSessionMinutesFromElapsedMs(elapsedMs);
    const nextSettings = getEffectiveSettingsAfterBlock(timerState);

    if (result.discarded) {
      timerState = {
        ...timerState,
        phase: "study",
        status: "idle",
        settings: nextSettings,
        queuedSettings: null,
        accumulatedMs: 0,
        startedAtMs: null,
        targetDurationMs: getTimerPhaseDurationMs(
          timerState.mode,
          "study",
          nextSettings
        ),
        pendingNotice: null,
        pendingNoticeText: "",
        alertFired: false,
      };
      timerInlineConfirm = null;
      timerTransientNotice = TIMER_DISCARDED_SHORT_TEXT;
      stopTimerTickLoop();
      saveTimerStateSafe(timerState);
      renderTimerUI(nowMs);
      focusTimerActionButton("start");
      reAnnounceElement(timerLive, TIMER_DISCARDED_SHORT_TEXT);
      return;
    }

    const transfer = {
      minutes: result.minutes,
      isoDate: getLocalIsoDateFromTimestamp(nowMs),
      previousMinutes: timerState.unsavedTransferMinutes,
    };
    timerState = {
      ...timerState,
      phase: "study",
      status: "idle",
      settings: nextSettings,
      queuedSettings: null,
      accumulatedMs: 0,
      startedAtMs: null,
      targetDurationMs: getTimerPhaseDurationMs(
        timerState.mode,
        "study",
        nextSettings
      ),
      pendingNotice: null,
      pendingNoticeText: "",
      alertFired: false,
      unsavedTransferMinutes: result.minutes,
    };
    timerInlineConfirm = null;
    timerTransientNotice = `Se pasaron ${result.minutes} min al formulario. Revisa y pulsa Guardar sesión.`;
    stopTimerTickLoop();
    saveTimerStateSafe(timerState);
    applyTimerTransferToForm(transfer, { moveFocus: true });
    renderTimerUI(nowMs);
    reAnnounceElement(timerLive, timerTransientNotice);
  }

  function handleTimerAction(action) {
    switch (action) {
      case "start":
      case "start-next-study":
        performTimerStart();
        break;
      case "pause":
        performTimerPause();
        break;
      case "resume":
        performTimerResume();
        break;
      case "stop-and-use":
        performStopAndUse();
        break;
      case "reset":
        requestTimerReset();
        break;
      case "start-break":
        performStartBreak();
        break;
      case "skip-break":
        performSkipBreak();
        break;
      default:
        break;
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

  function syncHistoryRangeSelectOptions(options, selectedValue) {
    if (!historyRangeSelect) {
      return;
    }
    const existing = historyRangeSelect.options;
    let isSame = existing.length === options.length;
    if (isSame) {
      for (let i = 0; i < options.length; i += 1) {
        if (
          existing[i].value !== options[i].value ||
          existing[i].textContent !== options[i].label
        ) {
          isSame = false;
          break;
        }
      }
    }
    if (!isSame) {
      const fragment = document.createDocumentFragment();
      for (const opt of options) {
        const optionEl = document.createElement("option");
        optionEl.value = opt.value;
        optionEl.textContent = opt.label;
        fragment.append(optionEl);
      }
      historyRangeSelect.replaceChildren(fragment);
    }
    historyRangeSelect.value = selectedValue;
  }

  function syncHistoryRangeResetNoticeUI(visible) {
    if (!historyRangeNoticeEl) {
      return;
    }
    if (visible && historyRangeResetNotice) {
      if (historyRangeNoticeText) {
        historyRangeNoticeText.textContent = historyRangeResetNotice;
      }
      historyRangeNoticeEl.hidden = false;
    } else {
      historyRangeNoticeEl.hidden = true;
      if (historyRangeNoticeText) {
        historyRangeNoticeText.textContent = "";
      }
    }
  }

  function isSameQuickRangeAsSavedNotice(rangeOption) {
    return Boolean(
      rangeOption &&
        sessionSavedNotice &&
        sessionSavedNotice.rangeOption &&
        sessionSavedNotice.rangeOption.value === rangeOption.value
    );
  }

  function syncHistoryRangeEmptyQuickButton() {
    if (!historyRangeQuickButton) {
      return;
    }
    if (
      !currentEmptyNextRange ||
      !currentEmptyNextRange.quickActionLabel ||
      isSameQuickRangeAsSavedNotice(currentEmptyNextRange)
    ) {
      historyRangeQuickButton.hidden = true;
      historyRangeQuickButton.textContent = "";
      delete historyRangeQuickButton.dataset.rangeValue;
      return;
    }
    historyRangeQuickButton.textContent =
      currentEmptyNextRange.quickActionLabel;
    historyRangeQuickButton.dataset.rangeValue = currentEmptyNextRange.value;
    historyRangeQuickButton.hidden = false;
  }

  function hideHistoryRangeEmptyUI() {
    currentEmptyNextRange = null;
    if (historyRangeEmpty) {
      historyRangeEmpty.hidden = true;
    }
    syncHistoryRangeEmptyQuickButton();
  }

  function applyHistoryRangeChange(
    nextRangeValue,
    { clearSavedNotice = true, focusSelect = true } = {}
  ) {
    if (
      !sessionsReadOk ||
      activeTopicFilter !== null ||
      (openRowState && openRowState.inFlight)
    ) {
      return;
    }

    const today = obtenerFechaLocal();
    const allRecords = buildSessionRecords(rawSessions);
    const options = getHistoryRangeOptions(allRecords, rawSessions, today);

    historyRangeResetNotice = "";
    if (clearSavedNotice) {
      sessionSavedNotice = null;
      syncRegisterSessionUI();
    }

    if (isHistoryRangeValid(nextRangeValue, options)) {
      activeHistoryRange = nextRangeValue;
    } else {
      const lostLabel = getHistoryRangeLabel(nextRangeValue) || nextRangeValue;
      activeHistoryRange = HISTORY_RANGE_TODAY;
      historyRangeResetNotice = formatHistoryRangeLostNotice(lostLabel);
    }

    const result = renderizarSesiones(rawSessions);

    if (result.rangeWasLost) {
      // Lost-range notice already announced inside renderizarSesiones
    } else if (historyRangeResetNotice) {
      reAnnounceElement(historyLive, historyRangeResetNotice);
    } else {
      const rangeLabel = getHistoryRangeLabel(result.rangeValue);
      reAnnounceElement(
        historyLive,
        formatHistoryRangeChangeAnnouncement(rangeLabel, result.filteredCount)
      );
    }

    if (
      focusSelect &&
      historyRangeSelect &&
      typeof historyRangeSelect.focus === "function"
    ) {
      historyRangeSelect.focus();
    }
  }

  function requestHistoryRangeChange(
    nextRangeValue,
    { clearSavedNotice = true } = {}
  ) {
    if (
      !sessionsReadOk ||
      activeTopicFilter !== null ||
      (openRowState && openRowState.inFlight)
    ) {
      if (historyRangeSelect) {
        historyRangeSelect.value = activeHistoryRange;
      }
      return;
    }

    if (typeof nextRangeValue !== "string" || !nextRangeValue) {
      return;
    }

    if (nextRangeValue === activeHistoryRange) {
      return;
    }

    const today = obtenerFechaLocal();
    if (openRowState !== null) {
      const record = findSessionRecord(rawSessions, openRowState.rawIndex);
      const remainsVisible = record
        ? isRecordInHistoryRange(record, rawSessions, nextRangeValue, today)
        : false;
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
          if (historyRangeSelect) {
            historyRangeSelect.value = activeHistoryRange;
          }
          openRowState.pendingAction = {
            type: "range",
            rangeValue: nextRangeValue,
            clearSavedNotice,
          };
          syncUnsavedNoticeInOpenRow(openRowState.rawIndex, true);
          return;
        }
      }
    }

    applyHistoryRangeChange(nextRangeValue, {
      clearSavedNotice,
      focusSelect: true,
    });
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
    let rangeWasLost = false;

    if (!sessionsReadOk) {
      historyRangeResetNotice = "";
      if (topicFilterBar) {
        topicFilterBar.hidden = true;
      }
      if (topicFilterText) {
        topicFilterText.textContent = "";
      }
      if (topicFilterEmpty) {
        topicFilterEmpty.hidden = true;
      }
      if (topicFilterEmptyText) {
        topicFilterEmptyText.textContent = "";
      }
      if (historyRangeGroup) {
        historyRangeGroup.hidden = false;
      }
      syncHistoryRangeSelectOptions(
        [
          {
            value: HISTORY_RANGE_TODAY,
            label: HISTORY_RANGE_LABELS[HISTORY_RANGE_TODAY],
          },
        ],
        HISTORY_RANGE_TODAY
      );
      if (historyRangeSelect) {
        historyRangeSelect.disabled = true;
        historyRangeSelect.removeAttribute("aria-describedby");
      }
      if (historyRangePausedNote) {
        historyRangePausedNote.hidden = true;
      }
      syncHistoryRangeResetNoticeUI(false);
      hideHistoryRangeEmptyUI();
      syncBreakdownAccordionUI();
      if (panelHistorial) {
        panelHistorial.dataset.range = HISTORY_RANGE_TODAY;
        panelHistorial.dataset.topicFiltered =
          activeTopicFilter !== null ? "true" : "false";
      }

      if (allRecords.length === 0) {
        listaSesiones.hidden = false;
        estadoVacio.hidden = false;
        return {
          totalCount: 0,
          filteredCount: 0,
          rangeWasLost: false,
          rangeValue: HISTORY_RANGE_TODAY,
        };
      }
    } else if (allRecords.length === 0) {
      activeHistoryRange = HISTORY_RANGE_TODAY;
      historyRangeResetNotice = "";
      if (topicFilterBar) {
        topicFilterBar.hidden = true;
      }
      if (topicFilterText) {
        topicFilterText.textContent = "";
      }
      if (topicFilterEmpty) {
        topicFilterEmpty.hidden = true;
      }
      if (topicFilterEmptyText) {
        topicFilterEmptyText.textContent = "";
      }
      if (historyRangeGroup) {
        historyRangeGroup.hidden = true;
      }
      if (historyRangeSelect) {
        historyRangeSelect.disabled = true;
        historyRangeSelect.removeAttribute("aria-describedby");
      }
      if (historyRangePausedNote) {
        historyRangePausedNote.hidden = true;
      }
      syncHistoryRangeResetNoticeUI(false);
      hideHistoryRangeEmptyUI();
      syncBreakdownAccordionUI();
      if (panelHistorial) {
        panelHistorial.dataset.range = HISTORY_RANGE_TODAY;
        panelHistorial.dataset.topicFiltered =
          activeTopicFilter !== null ? "true" : "false";
      }
      listaSesiones.hidden = false;
      estadoVacio.hidden = false;
      return {
        totalCount: 0,
        filteredCount: 0,
        rangeWasLost: false,
        rangeValue: HISTORY_RANGE_TODAY,
      };
    } else if (hasActiveFilter) {
      const options = getHistoryRangeOptions(
        allRecords,
        sourceRawSessions,
        today
      );
      const displayRange = isHistoryRangeValid(activeHistoryRange, options)
        ? activeHistoryRange
        : HISTORY_RANGE_TODAY;
      if (historyRangeGroup) {
        historyRangeGroup.hidden = false;
      }
      syncHistoryRangeSelectOptions(options, displayRange);
      if (historyRangeSelect) {
        historyRangeSelect.disabled = true;
        historyRangeSelect.setAttribute(
          "aria-describedby",
          "historial-rango-pausa"
        );
      }
      if (historyRangePausedNote) {
        historyRangePausedNote.textContent = HISTORY_RANGE_PAUSED_TEXT;
        historyRangePausedNote.hidden = false;
      }
      syncHistoryRangeResetNoticeUI(false);
      hideHistoryRangeEmptyUI();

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
      const displayName =
        activeTopicFilter.lastDisplayName || resolvedDisplayName;

      if (topicFilterText) {
        topicFilterText.textContent = `Filtrando por: ${displayName} (${formatSessionCountSpanish(records.length)})`;
      }
      if (topicFilterBar) {
        topicFilterBar.hidden = false;
      }
      syncBreakdownAccordionUI();
      if (panelHistorial) {
        panelHistorial.dataset.range = activeHistoryRange;
        panelHistorial.dataset.topicFiltered =
          activeTopicFilter !== null ? "true" : "false";
      }

      if (records.length === 0) {
        estadoVacio.hidden = true;
        listaSesiones.hidden = true;
        if (topicFilterEmptyText) {
          topicFilterEmptyText.textContent = `No quedan sesiones para «${activeTopicFilter.lastDisplayName}».`;
        }
        if (topicFilterEmpty) {
          topicFilterEmpty.hidden = false;
        }
        return {
          totalCount: allRecords.length,
          filteredCount: 0,
          rangeWasLost: false,
          rangeValue: activeHistoryRange,
        };
      }
    } else {
      if (topicFilterBar) {
        topicFilterBar.hidden = true;
      }
      if (topicFilterText) {
        topicFilterText.textContent = "";
      }
      const options = getHistoryRangeOptions(
        allRecords,
        sourceRawSessions,
        today
      );
      if (!isHistoryRangeValid(activeHistoryRange, options)) {
        const lostLabel =
          getHistoryRangeLabel(activeHistoryRange) || activeHistoryRange;
        activeHistoryRange = HISTORY_RANGE_TODAY;
        historyRangeResetNotice = formatHistoryRangeLostNotice(lostLabel);
        rangeWasLost = true;
        reAnnounceElement(historyLive, historyRangeResetNotice);
      }
      if (historyRangeGroup) {
        historyRangeGroup.hidden = false;
      }
      syncHistoryRangeSelectOptions(options, activeHistoryRange);
      if (historyRangeSelect) {
        historyRangeSelect.disabled = false;
        historyRangeSelect.removeAttribute("aria-describedby");
      }
      if (historyRangePausedNote) {
        historyRangePausedNote.hidden = true;
      }
      syncHistoryRangeResetNoticeUI(true);
      syncBreakdownAccordionUI();
      if (panelHistorial) {
        panelHistorial.dataset.range = activeHistoryRange;
        panelHistorial.dataset.topicFiltered =
          activeTopicFilter !== null ? "true" : "false";
      }

      records = filterSessionRecordsByRange(
        allRecords,
        sourceRawSessions,
        activeHistoryRange,
        today
      );

      if (activeHistoryRange === HISTORY_RANGE_TODAY && records.length === 0) {
        if (topicFilterEmpty) {
          topicFilterEmpty.hidden = true;
        }
        if (topicFilterEmptyText) {
          topicFilterEmptyText.textContent = "";
        }
        estadoVacio.hidden = true;
        listaSesiones.hidden = true;
        currentEmptyNextRange = getNextAvailableHistoryRange(options);
        if (historyRangeEmptyText) {
          historyRangeEmptyText.textContent = HISTORY_EMPTY_TODAY_TEXT;
        }
        if (historyRangeEmpty) {
          historyRangeEmpty.hidden = false;
        }
        syncHistoryRangeEmptyQuickButton();
        return {
          totalCount: allRecords.length,
          filteredCount: 0,
          rangeWasLost,
          rangeValue: activeHistoryRange,
        };
      }
      hideHistoryRangeEmptyUI();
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
    return {
      totalCount: allRecords.length,
      filteredCount: records.length,
      rangeWasLost,
      rangeValue: activeHistoryRange,
    };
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
        if (!counts.rangeWasLost) {
          reAnnounceElement(
            topicBreakdownLive,
            formatFilterClearedForRangeAnnouncement(
              getHistoryRangeLabel(counts.rangeValue),
              counts.totalCount === 0 ? 0 : counts.filteredCount
            )
          );
        }
        if (counts.rangeWasLost) {
          if (
            historyRangeSelect &&
            typeof historyRangeSelect.focus === "function"
          ) {
            historyRangeSelect.focus();
          }
        } else if (
          !isTopicBreakdownExpanded ||
          !focusTopicBreakdownButton(request.topicKey)
        ) {
          if (
            topicBreakdownToggle &&
            typeof topicBreakdownToggle.focus === "function"
          ) {
            topicBreakdownToggle.focus();
          }
        }
        return;
      }

      historyRangeResetNotice = "";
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
      if (
        !isTopicBreakdownExpanded ||
        !focusTopicBreakdownButton(request.topicKey)
      ) {
        if (
          topicBreakdownToggle &&
          typeof topicBreakdownToggle.focus === "function"
        ) {
          topicBreakdownToggle.focus();
        }
      }
      return;
    }

    activeTopicFilter = null;
    renderTopicBreakdown(today);
    const counts = renderizarSesiones(rawSessions);
    if (!counts.rangeWasLost) {
      reAnnounceElement(
        topicBreakdownLive,
        formatFilterClearedForRangeAnnouncement(
          getHistoryRangeLabel(counts.rangeValue),
          counts.totalCount === 0 ? 0 : counts.filteredCount
        )
      );
    }

    if (counts.rangeWasLost) {
      if (
        historyRangeSelect &&
        typeof historyRangeSelect.focus === "function"
      ) {
        historyRangeSelect.focus();
      }
      return;
    }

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

    if (
      isTopicBreakdownExpanded &&
      prevKey !== null &&
      focusTopicBreakdownButton(prevKey)
    ) {
      return;
    }

    if (
      topicBreakdownToggle &&
      typeof topicBreakdownToggle.focus === "function"
    ) {
      topicBreakdownToggle.focus();
    }
  }

  function syncTopicPeriodButtons(disabled) {
    for (const button of topicBreakdownPeriodButtons) {
      const isSelected = button.dataset.period === activeTopicPeriod;
      button.setAttribute("aria-pressed", String(isSelected));
      button.disabled = Boolean(disabled);
    }
  }

  function syncBreakdownAccordionUI() {
    if (topicBreakdownToggle) {
      topicBreakdownToggle.setAttribute(
        "aria-expanded",
        String(isTopicBreakdownExpanded)
      );
    }
    if (topicBreakdownBody) {
      topicBreakdownBody.hidden = !isTopicBreakdownExpanded;
    }
    if (topicBreakdownSummary) {
      topicBreakdownSummary.textContent = sessionsReadOk
        ? lastBreakdownSummaryText
        : "No disponible";
      topicBreakdownSummary.hidden = false;
    }
    if (topicBreakdownFilterMark) {
      if (sessionsReadOk && activeTopicFilter !== null) {
        const markName =
          activeTopicFilter.lastDisplayName ||
          resolveFilterTopicDisplayName(
            rawSessions,
            activeTopicFilter.key,
            obtenerFechaLocal(),
            ""
          );
        topicBreakdownFilterMark.textContent = `Filtrado: ${markName}`;
        topicBreakdownFilterMark.hidden = false;
      } else {
        topicBreakdownFilterMark.textContent = "";
        topicBreakdownFilterMark.hidden = true;
      }
    }
  }

  function renderTopicBreakdown(today = obtenerFechaLocal()) {
    if (!topicBreakdownPanel) {
      return null;
    }

    if (!sessionsReadOk) {
      syncTopicPeriodButtons(true);
      lastBreakdownSummaryText = "No disponible";
      syncBreakdownAccordionUI();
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
    lastBreakdownSummaryText = breakdown.summaryText;
    syncBreakdownAccordionUI();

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
    const historyResult = renderizarSesiones(rawSessions);
    return { historyResult };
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

  if (topicBreakdownToggle) {
    topicBreakdownToggle.addEventListener("click", () => {
      isTopicBreakdownExpanded = !isTopicBreakdownExpanded;
      if (isTopicBreakdownExpanded) {
        renderTopicBreakdown(obtenerFechaLocal());
      } else {
        syncBreakdownAccordionUI();
      }
      if (typeof topicBreakdownToggle.focus === "function") {
        topicBreakdownToggle.focus();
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

  if (registerSessionToggle) {
    registerSessionToggle.addEventListener("click", () => {
      if (isRegisterSessionOpen) {
        collapseRegisterSessionPanel(true);
      } else {
        openRegisterSessionPanel();
      }
    });
  }

  if (historyRangeSelect) {
    historyRangeSelect.addEventListener("change", () => {
      requestHistoryRangeChange(historyRangeSelect.value, {
        clearSavedNotice: true,
      });
    });
  }

  if (historyRangeNoticeClose) {
    historyRangeNoticeClose.addEventListener("click", () => {
      historyRangeResetNotice = "";
      syncHistoryRangeResetNoticeUI(false);
      if (
        historyRangeSelect &&
        !historyRangeSelect.disabled &&
        typeof historyRangeSelect.focus === "function"
      ) {
        historyRangeSelect.focus();
      }
    });
  }

  if (historyRangeQuickButton) {
    historyRangeQuickButton.addEventListener("click", () => {
      const nextRange = historyRangeQuickButton.dataset
        ? historyRangeQuickButton.dataset.rangeValue
        : "";
      if (!nextRange) {
        return;
      }
      requestHistoryRangeChange(nextRange, { clearSavedNotice: true });
    });
  }

  if (sessionSavedQuickButton) {
    sessionSavedQuickButton.addEventListener("click", () => {
      const nextRange = sessionSavedQuickButton.dataset
        ? sessionSavedQuickButton.dataset.rangeValue
        : "";
      if (!nextRange) {
        return;
      }
      requestHistoryRangeChange(nextRange, { clearSavedNotice: true });
    });
  }

  if (sessionSavedNoticeClose) {
    sessionSavedNoticeClose.addEventListener("click", () => {
      sessionSavedNotice = null;
      syncRegisterSessionUI();
      syncHistoryRangeEmptyQuickButton();
      if (
        registerSessionToggle &&
        typeof registerSessionToggle.focus === "function"
      ) {
        registerSessionToggle.focus();
      }
    });
  }

  if (registerSessionBlock) {
    registerSessionBlock.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !isRegisterSessionOpen) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (timerInlineConfirm !== null) {
        cancelTimerInlineConfirm();
      } else if (
        isTimerExpanded &&
        timerPanel &&
        timerPanel.contains(event.target)
      ) {
        collapseTimerPanel(true);
      } else {
        collapseRegisterSessionPanel(true);
      }
    });
  }

  inputFecha.addEventListener("input", (evento) => {
    applyDateAutoSlash(inputFecha, evento);
    isRegisterDateTouched = true;
    syncRegisterSessionUI();
  });

  inputFecha.addEventListener("blur", () => {
    const fechaIso = fechaEspAIso(inputFecha.value);
    if (!fechaIso) {
      syncRegisterSessionUI();
      return;
    }
    inputFecha.value = isoAFechaEsp(fechaIso);
    if (fechaIso <= obtenerFechaLocal()) {
      inputFechaPicker.value = fechaIso;
    }
    syncRegisterSessionUI();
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
    isRegisterDateTouched = true;
    limpiarError();
    syncRegisterSessionUI();
  });

  if (inputTema) {
    inputTema.addEventListener("input", syncRegisterSessionUI);
  }

  if (inputMinutos) {
    inputMinutos.addEventListener("input", syncRegisterSessionUI);
  }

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
      syncRegisterSessionUI();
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
    if (!sessionsReadOk) {
      mostrarError(SESSION_SAVE_DEGRADED_ERROR);
      return;
    }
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

    const savedRawIndex = rawSessions.length - 1;
    sesiones = getNormalizedSessions(rawSessions);

    const hasTimerNoticeToClear =
      timerState.pendingNotice !== null ||
      timerState.pendingNoticeText !== "" ||
      timerState.alertFired !== false ||
      timerState.unsavedTransferMinutes !== null ||
      timerTransientNotice !== "";
    if (hasTimerNoticeToClear) {
      timerState = {
        ...timerState,
        pendingNotice: null,
        pendingNoticeText: "",
        alertFired: false,
        unsavedTransferMinutes: null,
      };
      timerTransientNotice = "";
      saveTimerStateSafe(timerState);
    }

    formulario.reset();
    isRegisterDateTouched = false;
    prepararFechaPorDefecto();
    lastNoteCounterStatus = "normal";
    if (notaAnuncioLimite) {
      notaAnuncioLimite.textContent = "";
    }
    updateNoteCounter();

    isRegisterSessionOpen = false;
    if (timerInlineConfirm !== null) {
      timerInlineConfirm = null;
    }
    historyRangeResetNotice = "";
    const todayNow = obtenerFechaLocal();
    const savedRangeOption = getSavedSessionQuickRangeOption(
      savedRawIndex,
      nuevaSesion,
      todayNow
    );
    sessionSavedNotice = {
      text: HISTORY_SESSION_SAVED_TEXT,
      rangeOption: savedRangeOption,
    };

    renderizarTodo(sesiones);
    renderTimerUI(Date.now());
    syncRegisterSessionUI();
    reAnnounceElement(
      registerSessionLive,
      savedRangeOption
        ? HISTORY_SESSION_SAVED_OUTSIDE_ANNOUNCEMENT
        : HISTORY_SESSION_SAVED_TEXT
    );
    if (
      registerSessionToggle &&
      typeof registerSessionToggle.focus === "function"
    ) {
      registerSessionToggle.focus();
    }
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

  // Inicialización del temporizador (siempre plegado y silencioso al cargar/recargar)
  if (timerToggle) {
    timerToggle.addEventListener("click", () => {
      if (isTimerExpanded) {
        collapseTimerPanel(true);
      } else {
        expandTimerPanel();
      }
    });
  }

  if (timerModeStopwatch) {
    timerModeStopwatch.addEventListener("click", () => {
      requestModeSwitch("stopwatch");
    });
  }

  if (timerModePomodoro) {
    timerModePomodoro.addEventListener("click", () => {
      requestModeSwitch("pomodoro");
    });
  }

  if (timerActions) {
    timerActions.addEventListener("click", (event) => {
      const button =
        event.target && typeof event.target.closest === "function"
          ? event.target.closest("[data-timer-action]")
          : null;
      if (!button || !timerActions.contains(button)) {
        return;
      }
      handleTimerAction(button.dataset.timerAction);
    });
  }

  if (timerConfirmAccept) {
    timerConfirmAccept.addEventListener("click", () => {
      if (timerInlineConfirm === null) {
        return;
      }
      if (timerInlineConfirm.type === "switch_mode") {
        performModeSwitch(timerInlineConfirm.nextMode);
      } else if (timerInlineConfirm.type === "reset") {
        performTimerReset();
      }
    });
  }

  if (timerConfirmCancel) {
    timerConfirmCancel.addEventListener("click", cancelTimerInlineConfirm);
  }

  if (timerSettingsToggle) {
    timerSettingsToggle.addEventListener("click", () => {
      isTimerSettingsOpen = !isTimerSettingsOpen;
      renderTimerUI(Date.now());
    });
  }

  for (const button of timerPresetButtons) {
    button.addEventListener("click", () => {
      const presetId = button.dataset ? button.dataset.preset : "";
      applyTimerPreset(presetId);
    });
  }

  for (const field of timerSettingFields) {
    if (!field.input) {
      continue;
    }
    field.input.addEventListener("blur", () => {
      commitTimerSettingField(field);
    });
    field.input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        commitTimerSettingField(field);
      }
    });
  }

  if (timerIncludeBreaks) {
    timerIncludeBreaks.addEventListener("change", handleIncludeBreaksChange);
  }

  if (timerSoundToggle) {
    timerSoundToggle.addEventListener("change", handleSoundToggleChange);
  }

  if (timerTestSoundButton) {
    timerTestSoundButton.addEventListener("click", () => {
      playTimerSound("test");
    });
  }

  if (timerNotificationsToggle) {
    timerNotificationsToggle.addEventListener(
      "change",
      handleNotificationsToggleChange
    );
  }

  document.addEventListener("visibilitychange", reconcileLiveTimer);
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("focus", reconcileLiveTimer);
    window.addEventListener("pageshow", reconcileLiveTimer);
  }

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

  const rawTimerState = readTimerStateSafe();
  timerState = rawTimerState
    ? sanitizeTimerState(rawTimerState)
    : createDefaultTimerState();
  isTimerExpanded = false;
  isTimerSettingsOpen = false;
  timerInlineConfirm = null;
  reconcileStoredNotificationPermission();

  const initialTimerNowMs = Date.now();
  const initialTimerCompletion = resolveTimerCompletion(
    timerState,
    initialTimerNowMs,
    { fromReload: true }
  );
  if (initialTimerCompletion.completed) {
    timerState = initialTimerCompletion.nextState;
    saveTimerStateSafe(timerState);
    if (initialTimerCompletion.transfer !== null) {
      applyTimerTransferToForm(initialTimerCompletion.transfer, {
        moveFocus: false,
      });
    }
    reAnnounceElement(timerLive, initialTimerCompletion.noticeText);
  }
  isRegisterSessionOpen = shouldAutoOpenRegisterForTimer(timerState);
  isRegisterDateTouched = false;
  sessionSavedNotice = null;
  syncTimerTickLoop();
  renderTimerUI(initialTimerNowMs);
  syncRegisterSessionUI();
}
