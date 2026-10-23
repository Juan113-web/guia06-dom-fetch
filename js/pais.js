"use strict";
// PARTE 2 · Fetch API + async/await + try/catch (Sesión 13: asincronía)

const API = "https://restcountries.com/v3.1/name/";
const CAMPOS = "name,capital,population,flags,languages,region,currencies";
const TIEMPO_MAX_MS = 8000;

const formPais = document.querySelector("#form-pais");
const inputPais = document.querySelector("#pais");
const botonBuscar = formPais.querySelector("button");
const botonError = document.querySelector("#btn-error");
const estado = document.querySelector("#estado");
const contenedor = document.querySelector("#resultados");

function avisar(texto, esError = false) {
  estado.textContent = texto;
  estado.classList.toggle("es-error", esError);
}

// Pide, espera y pinta. Todo el flujo asíncrono vive en esta función.
async function cargarPaises(url) {
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), TIEMPO_MAX_MS); // corta si tarda demasiado
  botonBuscar.disabled = true;
  contenedor.replaceChildren();
  avisar("Buscando…");

  try {
    const res = await fetch(url, { signal: control.signal });   // 1. pide y ESPERA la respuesta
    if (res.status === 404) throw new Error("NO_ENCONTRADO");   // fetch no falla con 404: se revisa a mano
    if (!res.ok) throw new Error(`HTTP_${res.status}`);
    const paises = await res.json();                             // 2. convierte el JSON a objeto
    pintarPaises(paises.slice(0, 6));                            // 3. pinta en el DOM
    avisar(`${paises.length} resultado(s).`);
  } catch (err) {                                                // atrapa cualquier fallo del camino
    if (err.name === "AbortError") avisar("La búsqueda tardó demasiado. Inténtalo otra vez.", true);
    else if (err.message === "NO_ENCONTRADO") avisar("No encontramos ese país. Revisa el nombre (en inglés).", true);
    else if (err instanceof TypeError) avisar("No hay conexión con el servicio. Revisa tu internet.", true);
    else avisar("El servicio respondió con un error. Inténtalo más tarde.", true);
  } finally {
    clearTimeout(reloj);
    botonBuscar.disabled = false;
  }
}

// Crea un elemento con texto. Se usa textContent (no innerHTML) para evitar inyección de HTML.
function el(etiqueta, texto, clase) {
  const nodo = document.createElement(etiqueta);
  if (texto !== undefined) nodo.textContent = texto;
  if (clase) nodo.className = clase;
  return nodo;
}

function pintarPaises(paises) {
  const tarjetas = paises.map((p) => {
    const tarjeta = el("article", undefined, "pais");
    const bandera = el("img");
    bandera.src = p.flags.svg || p.flags.png;
    bandera.alt = p.flags.alt || `Bandera de ${p.name.common}`;
    bandera.loading = "lazy";

    const info = el("div");
    info.append(el("h3", p.name.common), el("p", p.name.official, "oficial"));
    const datos = el("dl");
    const filas = [
      ["Capital", (p.capital || ["—"]).join(", ")],
      ["Región", p.region],
      ["Población", p.population.toLocaleString("es-CO")],
      ["Idiomas", Object.values(p.languages || {}).join(", ") || "—"],
      ["Moneda", Object.values(p.currencies || {}).map((m) => `${m.name} (${m.symbol || "-"})`).join(", ") || "—"],
    ];
    filas.forEach(([clave, valor]) => datos.append(el("dt", clave), el("dd", valor)));
    info.append(datos);

    tarjeta.append(bandera, info);
    return tarjeta;
  });
  contenedor.replaceChildren(...tarjetas);
}

formPais.addEventListener("submit", (e) => {
  e.preventDefault();
  const nombre = inputPais.value.trim();
  if (!nombre) { avisar("Escribe el nombre de un país.", true); return; }
  cargarPaises(`${API}${encodeURIComponent(nombre)}?fields=${CAMPOS}`);
});

// Botón de demostración: apunta a un dominio inexistente para mostrar el try/catch en acción.
botonError.addEventListener("click", () => cargarPaises(`https://restcountries.invalid/v3.1/name/colombia`));

cargarPaises(`${API}colombia?fields=${CAMPOS}`); // carga inicial
