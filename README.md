# Planea tu viaje — Guía 6 · Ingeniería Web I (UMB)

**ES:** Formulario con validación en tiempo real (nombre, correo y edad 18–99) y buscador de países con Fetch API + `async/await` + `try/catch`, usando [REST Countries](https://restcountries.com). Sin librerías: HTML + CSS + JavaScript.
**EN:** Real-time validated form (name, email, age 18–99) and a country lookup using Fetch API + `async/await` + `try/catch` with the public REST Countries API. No libraries: plain HTML, CSS and JavaScript.

## Cómo correrlo / How to run
Abre `index.html` en el navegador (o usa la extensión *Live Server* de VS Code). Necesita internet para la API.

## Estructura / Structure
- `index.html` — página
- `css/styles.css` — estilos
- `js/validacion.js` — Parte 1: DOM, eventos y validación
- `js/pais.js` — Parte 2: Fetch, async/await, manejo de errores

## Guion para el video (máx. 3 min) / Video script
> "Hi, I'm ___. In this project I built a form with real-time validation and a country search with the Fetch API.
> Let me show the async flow in `pais.js`. The function `cargarPaises` is `async`. Inside a `try` block, `fetch` sends the request, and `await` pauses the function until the response arrives, but the page does not freeze.
> `fetch` doesn't fail on a 404 or 500, so I check `res.ok` and throw an error myself. Then I `await res.json()` to turn the JSON into an object, and I render the data in the DOM.
> If anything fails, for example no internet, the `catch` block shows a clear error message. The `finally` block always re-enables the button.
> I also use an `AbortController` to cancel the request after 8 seconds. Let me demo it: first a valid search, then the 'network failure' button to show the error handling. Thanks for watching!"
