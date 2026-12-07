# ✈️ Planea tu viaje

Aplicación web para planear un viaje en 3 pasos: llenas tu **tarjeta de viajero** (con validación en tiempo real), consultas el **clima de tu destino** con una API real y obtienes un **pase de abordar** con un consejo según el clima. Hecha con **HTML, CSS y JavaScript puro** para la **Guía 6 de Ingeniería Web I** (UMB).

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Open-Meteo](https://img.shields.io/badge/API-Open--Meteo-0b4f8a?style=flat)

**[▶ Probar la app en vivo](https://juan113-web.github.io/guia06-dom-fetch/)**

![Captura en escritorio](docs/escritorio.png)

## Funciones

1. **Tarjeta de viajero:** valida nombre, correo y edad (18 a 99) mientras escribes, con mensajes claros y colores de error y éxito.
2. **Clima del destino:** busca cualquier ciudad del mundo y muestra la temperatura, la sensación térmica, la humedad, el viento y el **pronóstico de 5 días** con íconos. Tiene botones de ciudades sugeridas.
3. **Pase de abordar:** cuando tienes tarjeta y destino, se genera un pase con tu nombre, la ruta, la fecha, el asiento, el clima y un consejo (por ejemplo: "Lleva paraguas" si va a llover).

Además: diseño responsivo, carga con animación tipo "esqueleto" y un botón para **probar un fallo de red** que muestra cómo funciona el `try/catch`.

<img src="docs/movil.png" alt="Versión móvil" width="300">

## Conceptos de la guía

| Concepto | Dónde está |
|---|---|
| **DOM y eventos** | `js/validacion.js`: eventos `input`, `blur` y `submit`; reglas de validación por campo |
| **Fetch + async/await** | `js/clima.js`: `cargarClima()` hace 2 peticiones en orden (ciudad → coordenadas → clima) |
| **Revisar `res.ok`** | `pedirJSON()` lanza un error si la respuesta es 404 o 500 |
| **try / catch / finally** | Mensajes distintos para: ciudad no encontrada, error del servidor, sin conexión y tiempo agotado |
| **AbortController** | Cancela la búsqueda si tarda más de 8 segundos |
| **Eventos personalizados** | `CustomEvent` conecta las 3 partes: `viajero-listo` y `destino-listo` avisan a `js/pase.js` |

La API es [Open-Meteo](https://open-meteo.com): gratis y **sin llave**.

## Cómo correrlo

Abre `index.html` con **Live Server** de VS Code (o en el navegador). Necesita internet para consultar el clima.

## Estructura

```
├── index.html
├── favicon.svg
├── css/styles.css     → estilos y diseño responsivo
├── js/validacion.js   → Parte 1: DOM, eventos y validación
├── js/clima.js        → Parte 2: fetch, async/await y manejo de errores
├── js/pase.js         → Parte 3: pase de abordar
└── docs/              → capturas para este README
```

## Guion para el video (máx. 3 min)

> "Hola, soy Juan. En este proyecto hice un formulario con validación en tiempo real y una búsqueda del clima con Fetch API.
> En `clima.js`, la función `cargarClima` es `async`. Dentro de un `try`, primero hago un `fetch` para convertir el nombre de la ciudad en coordenadas, y `await` pausa la función hasta que llega la respuesta, sin congelar la página.
> Después hago una segunda petición para traer el clima y el pronóstico. Esa necesita las coordenadas de la primera, por eso `await` es útil: el código se lee de arriba hacia abajo.
> `fetch` no falla con un 404 o un 500, así que reviso `res.ok` y lanzo el error yo mismo. Luego pinto los datos en el DOM.
> Si algo falla, el `catch` muestra un mensaje claro y el `finally` vuelve a activar el botón. También uso un `AbortController` para cancelar después de 8 segundos.
> Por último, cuando la tarjeta y el destino están listos, se genera el pase de abordar. Les muestro una búsqueda válida y el botón de fallo de red."

---

Hecho por **Juan Sebastián Gutiérrez Mayorga** · [Portafolio](https://juan113-web.github.io)
