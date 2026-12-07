"use strict";
// PARTE 2 · Fetch API + async/await + try/catch (asincronía)
// API: Open-Meteo (gratis, sin llave). Primero busca la ciudad y después pide su clima.

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const CLIMA_URL = "https://api.open-meteo.com/v1/forecast";
const TIEMPO_MAX_MS = 8000;
const SUGERIDAS = ["Cartagena", "Medellín", "San Andrés", "Cusco", "Madrid", "Tokio"];

const formCiudad = document.querySelector("#form-ciudad");
const inputCiudad = document.querySelector("#ciudad");
const botonBuscar = formCiudad.querySelector("button");
const botonError = document.querySelector("#btn-error");
const estado = document.querySelector("#estado");
const contenedor = document.querySelector("#resultados");
const sugerencias = document.querySelector("#sugerencias");

function avisar(texto, esError = false) {
  estado.textContent = texto;
  estado.classList.toggle("es-error", esError);
}

// Pide una URL y devuelve el JSON. fetch no falla con 404 o 500, así que se revisa res.ok.
async function pedirJSON(url, signal) {
  const res = await fetch(url, { signal });        // pide y ESPERA la respuesta
  if (!res.ok) throw new Error(`HTTP_${res.status}`);
  return await res.json();                         // convierte el JSON en objeto
}

// Flujo completo: pide (ciudad) → espera → pide (clima) → espera → pinta.
async function cargarClima(nombre, simularFallo = false) {
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), TIEMPO_MAX_MS); // corta si tarda demasiado
  botonBuscar.disabled = true;
  contenedor.replaceChildren(crear("div", "esqueleto"));
  avisar("Buscando el clima…");

  try {
    // Paso 1: de nombre de ciudad a coordenadas
    const base = simularFallo ? "https://geocoding-api.open-meteo.invalid/v1/search" : GEO_URL;
    const geo = await pedirJSON(`${base}?name=${encodeURIComponent(nombre)}&count=1&language=es`, control.signal);
    if (!geo.results || geo.results.length === 0) throw new Error("NO_ENCONTRADA");
    const ciudad = geo.results[0];

    // Paso 2: de coordenadas a clima actual y pronóstico de 5 días (necesita el paso 1)
    const actual = "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code";
    const diario = "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max";
    const clima = await pedirJSON(
      `${CLIMA_URL}?latitude=${ciudad.latitude}&longitude=${ciudad.longitude}&current=${actual}&daily=${diario}&forecast_days=5&timezone=auto`,
      control.signal
    );

    pintarClima(ciudad, clima);                                 // Paso 3: pintar en el DOM
    avisar("");
    // Avisamos al pase de abordar que ya hay destino
    document.dispatchEvent(new CustomEvent("destino-listo", { detail: { ciudad, clima } }));
  } catch (err) {                                              // atrapa cualquier fallo del camino
    console.error(err);
    contenedor.replaceChildren();
    if (err.name === "AbortError") avisar("La búsqueda tardó demasiado. Inténtalo otra vez.", true);
    else if (err.message === "NO_ENCONTRADA") avisar("No encontramos esa ciudad. Revisa el nombre.", true);
    else if (err.message.startsWith("HTTP_")) avisar("El servicio respondió con un error. Inténtalo más tarde.", true);
    else if (err instanceof TypeError) avisar("No hay conexión con el servicio. Revisa tu internet.", true);
    else avisar("Ocurrió un error inesperado. Revisa la consola (F12).", true);
  } finally {
    clearTimeout(reloj);
    botonBuscar.disabled = false;
  }
}

// Códigos de clima de la OMM (WMO) que devuelve Open-Meteo: texto + ícono.
function describirClima(codigo) {
  if (codigo === 0) return { texto: "Despejado", icono: "☀️" };
  if (codigo <= 2) return { texto: "Parcialmente nublado", icono: "⛅" };
  if (codigo === 3) return { texto: "Nublado", icono: "☁️" };
  if (codigo <= 48) return { texto: "Niebla", icono: "🌫️" };
  if (codigo <= 57) return { texto: "Llovizna", icono: "🌦️" };
  if (codigo <= 67) return { texto: "Lluvia", icono: "🌧️" };
  if (codigo <= 77) return { texto: "Nieve", icono: "❄️" };
  if (codigo <= 82) return { texto: "Chubascos", icono: "🌦️" };
  if (codigo <= 86) return { texto: "Chubascos de nieve", icono: "🌨️" };
  return { texto: "Tormenta", icono: "⛈️" };
}

// Crea un elemento con texto. textContent (no innerHTML) evita inyección de HTML.
function crear(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

const redondear = (n) => Math.round(n);
const diaCorto = (fecha) => new Date(fecha + "T12:00").toLocaleDateString("es-CO", { weekday: "short", day: "numeric" });

function pintarClima(ciudad, clima) {
  const actual = clima.current;
  const u = clima.current_units;
  const desc = describirClima(actual.weather_code);

  const tarjeta = crear("article", "clima");
  const arriba = crear("div", "clima-arriba");
  const lugar = crear("div");
  lugar.append(
    crear("h3", "", ciudad.name),
    crear("p", "lugar", [ciudad.admin1, ciudad.country].filter(Boolean).join(", "))
  );
  const temp = crear("div", "temp");
  temp.append(crear("span", "icono", desc.icono), crear("span", "", `${redondear(actual.temperature_2m)}°`));
  arriba.append(lugar, temp);

  const datos = crear("dl", "datos");
  [
    ["Cielo", desc.texto],
    ["Sensación", `${redondear(actual.apparent_temperature)}${u.apparent_temperature}`],
    ["Humedad", `${actual.relative_humidity_2m}${u.relative_humidity_2m}`],
    ["Viento", `${redondear(actual.wind_speed_10m)} ${u.wind_speed_10m}`],
  ].forEach(([clave, valor]) => {
    const caja = crear("div");
    caja.append(crear("dt", "", clave), crear("dd", "", valor));
    datos.append(caja);
  });

  // Pronóstico de 5 días
  const dias = crear("ul", "dias");
  clima.daily.time.forEach((fecha, i) => {
    const d = describirClima(clima.daily.weather_code[i]);
    const li = crear("li");
    li.append(
      crear("span", "dia", i === 0 ? "Hoy" : diaCorto(fecha)),
      crear("span", "icono-dia", d.icono),
      crear("span", "max", `${redondear(clima.daily.temperature_2m_max[i])}°`),
      crear("span", "min", `${redondear(clima.daily.temperature_2m_min[i])}°`)
    );
    li.title = d.texto;
    dias.append(li);
  });

  tarjeta.append(arriba, datos, dias);
  contenedor.replaceChildren(tarjeta);
}

formCiudad.addEventListener("submit", (e) => {
  e.preventDefault();
  const nombre = inputCiudad.value.trim();
  if (!nombre) { avisar("Escribe el nombre de una ciudad.", true); inputCiudad.focus(); return; }
  cargarClima(nombre);
});

// Botones de ciudades sugeridas
SUGERIDAS.forEach((nombre) => {
  const b = crear("button", "chip", nombre);
  b.type = "button";
  b.addEventListener("click", () => { inputCiudad.value = nombre; cargarClima(nombre); });
  sugerencias.append(b);
});

// Botón de demostración: apunta a un dominio inexistente para mostrar el try/catch en acción.
botonError.addEventListener("click", () => cargarClima(inputCiudad.value.trim() || "Bogotá", true));

cargarClima(inputCiudad.value); // carga inicial
