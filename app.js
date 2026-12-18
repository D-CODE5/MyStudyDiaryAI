const CLAVE_STORAGE = "diario-estudio-sesiones";

// Elementos del DOM
const elementoRachaNumero = document.getElementById("racha-numero");
const elementoRachaTexto = document.getElementById("racha-texto");
const elementoMejorRachaNumero = document.getElementById("mejor-racha-numero");
const elementoMejorRachaTexto = document.getElementById("mejor-racha-texto");
const elementoMinutosSemana = document.getElementById("minutos-semana");
const elementoDiasMes = document.getElementById("dias-mes");
const formulario = document.getElementById("formulario-sesion");
const inputFecha = document.getElementById("fecha");
const inputFechaPicker = document.getElementById("fecha-picker");
const botonCalendario = document.getElementById("boton-calendario");
const inputTema = document.getElementById("tema");
const inputMinutos = document.getElementById("minutos");
const mensajeError = document.getElementById("mensaje-error");
const listaSesiones = document.getElementById("lista-sesiones");
const estadoVacio = document.getElementById("estado-vacio");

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

// --- Persistencia en localStorage ---

function normalizarSesion(sesion) {
  if (!sesion || typeof sesion !== "object") {
    return null;
  }

  const date = typeof sesion.date === "string" ? sesion.date : sesion.fecha;
  const topic = typeof sesion.topic === "string" ? sesion.topic : sesion.tema;
  const rawMinutes = sesion.minutes ?? sesion.minutos;
  const minutes = Number(rawMinutes);

  if (!date || typeof topic !== "string" || !topic.trim() || !Number.isFinite(minutes) || minutes <= 0) {
    return null;
  }

  return { date, topic: topic.trim(), minutes };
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

// --- Lógica principal ---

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
  const inicio = crearFechaLocal(fechaHoy);
  const diaSemana = inicio.getDay();
  const diasDesdeLunes = diaSemana === 0 ? 6 : diaSemana - 1;
  inicio.setDate(inicio.getDate() - diasDesdeLunes);
  const inicioSemana = obtenerFechaLocal(inicio);

  return sesiones.reduce((total, sesion) => {
    if (sesion.date >= inicioSemana && sesion.date <= fechaHoy) {
      return total + sesion.minutes;
    }
    return total;
  }, 0);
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

// --- Interfaz ---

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

function renderizarMinutosSemana(sesiones) {
  const totalMinutos = calcularMinutosSemana(sesiones);
  elementoMinutosSemana.textContent = `${totalMinutos} min`;
}

function renderizarDiasMes(sesiones) {
  const totalDias = calcularDiasMes(sesiones);
  elementoDiasMes.textContent = `${totalDias} ${formatearUnidadDias(totalDias)}`;
}

function renderizarTodo(sesiones) {
  renderizarRacha(sesiones);
  renderizarMinutosSemana(sesiones);
  renderizarDiasMes(sesiones);
  renderizarSesiones(sesiones);
}

function prepararFechaPorDefecto() {
  const hoy = obtenerFechaLocal();
  inputFecha.value = isoAFechaEsp(hoy);
  inputFechaPicker.value = hoy;
  inputFechaPicker.max = hoy;
}

// --- Eventos ---

let sesiones = cargarSesiones();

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

// Inicialización al cargar la página
prepararFechaPorDefecto();
renderizarTodo(sesiones);
