"use strict";
// PARTE 2 · Fetch API + async/await + try/catch (Sesión 13: asincronía)
// API: Open-Meteo (gratis, sin llave). Primero busca la ciudad y después pide su clima.

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const CLIMA_URL = "https://api.open-meteo.com/v1/forecast";
const TIEMPO_MAX_MS = 8000;

const formCiudad = document.querySelector("#form-ciudad");
const inputCiudad = document.querySelector("#ciudad");
const botonBuscar = formCiudad.querySelector("button");
const botonError = document.querySelector("#btn-error");
const estado = document.querySelector("#estado");
const contenedor = document.querySelector("#resultados");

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
  contenedor.replaceChildren();
  avisar("Buscando…");

  try {
    // Paso 1: de nombre de ciudad a coordenadas
    const base = simularFallo ? "https://geocoding-api.open-meteo.invalid/v1/search" : GEO_URL;
    const geo = await pedirJSON(`${base}?name=${encodeURIComponent(nombre)}&count=1&language=es`, control.signal);
    if (!geo.results || geo.results.length === 0) throw new Error("NO_ENCONTRADA");
    const ciudad = geo.results[0];

    // Paso 2: de coordenadas a clima actual (necesita el resultado del paso 1)
    const vars = "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code";
    const clima = await pedirJSON(
      `${CLIMA_URL}?latitude=${ciudad.latitude}&longitude=${ciudad.longitude}&current=${vars}`,
      control.signal
    );

    pintarClima(ciudad, clima.current, clima.current_units); // Paso 3: pintar en el DOM
    avisar("");
  } catch (err) {                                              // atrapa cualquier fallo del camino
    console.error(err);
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

// Códigos de clima de la OMM (WMO) que devuelve Open-Meteo, en palabras.
function describirClima(codigo) {
  if (codigo === 0) return "Despejado";
  if (codigo <= 2) return "Parcialmente nublado";
  if (codigo === 3) return "Nublado";
  if (codigo <= 48) return "Niebla";
  if (codigo <= 57) return "Llovizna";
  if (codigo <= 67) return "Lluvia";
  if (codigo <= 77) return "Nieve";
  if (codigo <= 82) return "Chubascos";
  if (codigo <= 86) return "Chubascos de nieve";
  return "Tormenta";
}

// Crea un elemento con texto. textContent (no innerHTML) evita inyección de HTML.
function el(etiqueta, texto, clase) {
  const nodo = document.createElement(etiqueta);
  if (texto !== undefined) nodo.textContent = texto;
  if (clase) nodo.className = clase;
  return nodo;
}

function pintarClima(ciudad, actual, unidades) {
  const tarjeta = el("article", undefined, "pais");
  const lugar = [ciudad.name, ciudad.admin1, ciudad.country].filter(Boolean).join(", ");
  tarjeta.append(
    el("h3", lugar),
    el("p", `${actual.temperature_2m}${unidades.temperature_2m}`, "temp"),
    el("p", describirClima(actual.weather_code), "oficial")
  );
  const datos = el("dl");
  [
    ["Sensación térmica", `${actual.apparent_temperature}${unidades.apparent_temperature}`],
    ["Humedad", `${actual.relative_humidity_2m}${unidades.relative_humidity_2m}`],
    ["Viento", `${actual.wind_speed_10m} ${unidades.wind_speed_10m}`],
    ["Hora de la medición", actual.time.replace("T", " ")],
  ].forEach(([clave, valor]) => datos.append(el("dt", clave), el("dd", valor)));
  tarjeta.append(datos);
  contenedor.replaceChildren(tarjeta);
}

formCiudad.addEventListener("submit", (e) => {
  e.preventDefault();
  const nombre = inputCiudad.value.trim();
  if (!nombre) { avisar("Escribe el nombre de una ciudad.", true); return; }
  cargarClima(nombre);
});

// Botón de demostración: apunta a un dominio inexistente para mostrar el try/catch en acción.
botonError.addEventListener("click", () => cargarClima(inputCiudad.value.trim() || "Bogota", true));

cargarClima("Bogota"); // carga inicial
