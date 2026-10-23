# Planea tu viaje — Guía 6 · Ingeniería Web I (UMB)

**ES:** Formulario con validación en tiempo real (nombre, correo y edad 18–99) y consulta del clima de una ciudad con Fetch API + `async/await` + `try/catch`, usando la API pública [Open-Meteo](https://open-meteo.com) (gratis, sin llave). HTML + CSS + JavaScript, sin librerías.
**EN:** Real-time validated form (name, email, age 18–99) and a city weather lookup using Fetch API + `async/await` + `try/catch` with the free Open-Meteo API (no API key). Plain HTML, CSS and JavaScript.

## Cómo correrlo / How to run
Abre `index.html` con *Live Server* de VS Code. Necesita internet.

## Estructura / Structure
- `index.html` — página
- `css/styles.css` — estilos
- `js/validacion.js` — Parte 1: DOM, eventos y validación
- `js/clima.js` — Parte 2: Fetch, async/await, manejo de errores

## Guion para el video (máx. 3 min) / Video script
> "Hi, I'm ___. In this project I built a form with real-time validation and a weather search with the Fetch API.
> Let me show the async flow in `clima.js`. The function `cargarClima` is `async`. Inside a `try` block, I send a first request with `fetch` to turn the city name into coordinates, and `await` pauses the function until the response arrives, but the page doesn't freeze.
> Then I send a second request to get the current weather. It needs the coordinates from the first one, and that's why `await` is useful: the code reads top to bottom, with no nested callbacks.
> `fetch` doesn't fail on a 404 or 500, so I check `res.ok` and throw an error myself. Finally I render the data in the DOM.
> If anything fails, the `catch` block shows a clear message. The `finally` block always re-enables the button. I also use an `AbortController` to cancel after 8 seconds.
> Let me demo it: a valid search, then the 'network failure' button to show the error handling. Thanks for watching!"
