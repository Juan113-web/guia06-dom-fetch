"use strict";
// PARTE 1 · Validación de formulario en tiempo real (DOM y eventos)

// Cada regla devuelve un mensaje de error, o "" si el valor está bien.
const reglas = {
  nombre(valor) {
    const v = valor.trim();
    if (!v) return "Escribe tu nombre.";
    if (v.length < 2) return "El nombre necesita al menos 2 letras.";
    if (!/^[\p{L}\s'-]+$/u.test(v)) return "Usa solo letras y espacios.";
    return "";
  },
  correo(valor) {
    const v = valor.trim();
    if (!v) return "Escribe tu correo.";
    // type="email" acepta "a@b"; esta expresión pide también un dominio con punto.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "El correo debe verse así: nombre@dominio.com.";
    return "";
  },
  edad(valor) {
    if (!valor.trim()) return "Escribe tu edad.";
    const n = Number(valor);
    if (!Number.isInteger(n)) return "La edad debe ser un número entero.";
    if (n < 18 || n > 99) return "La edad debe estar entre 18 y 99.";
    return "";
  },
};

const formViajero = document.querySelector("#form-viajero");
const resultadoForm = document.querySelector("#resultado-form");
const inputs = [...formViajero.querySelectorAll("input")];

// Valida un campo, muestra su mensaje y marca el estado visual.
function validarCampo(input) {
  const mensaje = reglas[input.name](input.value);
  document.querySelector(`#error-${input.name}`).textContent = mensaje;
  input.classList.toggle("invalido", mensaje !== "");
  input.classList.toggle("valido", mensaje === "");
  input.setAttribute("aria-invalid", String(mensaje !== ""));
  return mensaje === "";
}

inputs.forEach((input) => {
  input.addEventListener("input", () => { resultadoForm.textContent = ""; validarCampo(input); }); // mientras escribe
  input.addEventListener("blur", () => { if (input.value) validarCampo(input); });                 // al salir del campo
});

formViajero.addEventListener("submit", (e) => {
  e.preventDefault(); // sin recargar la página
  const resultados = inputs.map(validarCampo);
  const primerError = inputs[resultados.indexOf(false)];
  if (primerError) { primerError.focus(); return; }

  const viajero = {
    nombre: inputs[0].value.trim(),
    correo: inputs[1].value.trim(),
    edad: Number(inputs[2].value),
  };
  resultadoForm.textContent = `✓ ¡Listo, ${viajero.nombre}! Tu tarjeta quedó guardada.`;

  // Avisamos al resto de la página (pase.js escucha este evento)
  document.dispatchEvent(new CustomEvent("viajero-listo", { detail: viajero }));
});
