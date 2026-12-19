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
  const mensajeError = document.getElementById("mensaje-error");
  const listaSesiones = document.getElementById("lista-sesiones");
  const estadoVacio = document.getElementById("estado-vacio");
  const themeToggle = document.getElementById("theme-toggle");
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  let hasScrolledHeatmapToEnd = false;
  let themeTransitionTimer = null;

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

  function cargarSesiones() {
    try {
      const datosGuardados = localStorage.getItem(CLAVE_STORAGE);
      if (!datosGuardados) {
        return [];
      }
      const sesiones = JSON.parse(datosGuardados);
      if (!Array.isArray(sesiones)) {
        return [];
      }
      // Mantiene compatibilidad si había sesiones guardadas con { fecha, tema, minutos }
      return sesiones.map(normalizarSesion).filter(Boolean);
    } catch {
      return [];
    }
  }

  function guardarSesiones(sesiones) {
    try {
      localStorage.setItem(CLAVE_STORAGE, JSON.stringify(sesiones));
    } catch {
      mostrarError("No se pudieron guardar los datos en este navegador.");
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

  function renderizarSesiones(sesiones) {
    const sesionesOrdenadas = ordenarSesiones(sesiones);
    listaSesiones.innerHTML = "";

    if (sesionesOrdenadas.length === 0) {
      estadoVacio.hidden = false;
      return;
    }

    estadoVacio.hidden = true;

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
      item.append(info, minutos);
      listaSesiones.append(item);
    }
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

  let sesiones = cargarSesiones();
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

    const nuevaSesion = {
      date,
      topic,
      minutes,
    };

    sesiones.push(nuevaSesion);
    guardarSesiones(sesiones);
    renderizarTodo(sesiones);

    formulario.reset();
    prepararFechaPorDefecto();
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
  prepararFechaPorDefecto();
  renderizarTodo(sesiones);
}
