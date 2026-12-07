"use strict";
// PARTE 3 · Pase de abordar: junta los datos del viajero (parte 1) y del destino (parte 2).
// Las otras partes avisan con eventos personalizados ("viajero-listo" y "destino-listo").

const pase = document.querySelector("#pase");
let viajero = null;
let destino = null;

// Consejo según el clima del destino
function consejo(clima) {
  const max = Math.max(...clima.daily.temperature_2m_max);
  const lluvia = Math.max(...clima.daily.precipitation_probability_max);
  if (lluvia >= 60) return "☔ Lleva paraguas: hay alta probabilidad de lluvia.";
  if (max >= 29) return "🧴 Empaca bloqueador y ropa fresca: va a hacer calor.";
  if (max <= 14) return "🧥 Lleva chaqueta: el destino está frío.";
  return "🎒 Clima agradable: empaca ropa cómoda.";
}

// Código corto de 3 letras para la ciudad (ej. "Cartagena" → "CAR")
const codigo = (texto) => texto.normalize("NFD").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();

function campo(titulo, valor, clase = "") {
  const caja = document.createElement("div");
  caja.className = "pase-campo " + clase;
  const t = document.createElement("span");
  t.textContent = titulo;
  const v = document.createElement("b");
  v.textContent = valor;
  caja.append(t, v);
  return caja;
}

function pintarPase() {
  if (!viajero || !destino) {
    pase.className = "pase vacio";
    const faltan = [!viajero && "guardar tu tarjeta de viajero", !destino && "buscar una ciudad"].filter(Boolean).join(" y ");
    pase.replaceChildren(Object.assign(document.createElement("p"), { textContent: `Te falta ${faltan} para generar tu pase.` }));
    return;
  }

  const { ciudad, clima } = destino;
  const hoy = new Date();
  const salida = new Date(hoy.getTime() + 3 * 24 * 60 * 60 * 1000); // vuelo de ejemplo en 3 días
  const fecha = salida.toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });
  const asiento = `${(viajero.nombre.length % 28) + 1}${"ABCDEF"[viajero.edad % 6]}`;

  const principal = document.createElement("div");
  principal.className = "pase-principal";
  const ruta = document.createElement("div");
  ruta.className = "pase-ruta";
  ruta.innerHTML = `<div><b>BOG</b><span>Bogotá</span></div><div class="avion">✈</div><div class="llegada"><b></b><span></span></div>`;
  ruta.querySelector(".llegada b").textContent = codigo(ciudad.name);
  ruta.querySelector(".llegada span").textContent = ciudad.name;

  const campos = document.createElement("div");
  campos.className = "pase-campos";
  campos.append(
    campo("Pasajero", viajero.nombre, "ancho"),
    campo("Fecha", fecha),
    campo("Asiento", asiento),
    campo("Clima", `${Math.round(clima.current.temperature_2m)}° · ${describirClima(clima.current.weather_code).texto}`, "ancho")
  );
  const tip = document.createElement("p");
  tip.className = "pase-consejo";
  tip.textContent = consejo(clima);
  principal.append(ruta, campos, tip);

  const talon = document.createElement("div");
  talon.className = "pase-talon";
  talon.append(campo("Pasajero", viajero.nombre.split(" ")[0]), campo("Destino", codigo(ciudad.name)), campo("Asiento", asiento));
  const barras = document.createElement("div");
  barras.className = "barras";
  talon.append(barras);

  pase.className = "pase";
  pase.replaceChildren(principal, talon);
}

document.addEventListener("viajero-listo", (e) => { viajero = e.detail; pintarPase(); });
document.addEventListener("destino-listo", (e) => { destino = e.detail; pintarPase(); });
