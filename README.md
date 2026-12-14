# EasySports

Proyecto de aplicación para el curso DAW.

Aplicación web para organizar y encontrar eventos deportivos entre aficionados. Cualquiera crea un evento (deporte, lugar, fecha, nivel, plazas) y el resto pide plaza desde el navegador. Al terminar, el organizador pasa lista y los participantes se valoran; de ahí sale la puntuación de fiabilidad de cada usuario.

## Cómo abrirlo

Abre `index.html` con doble clic. No hay que instalar nada ni compilar.

## Cómo probarlo

El selector de arriba a la derecha cambia de usuario y permite ver los dos lados.

1. Con Carlos, entra en «Partido de pádel» y acepta o rechaza las solicitudes mirando la fiabilidad.
2. En «Dobles de tenis», pasa lista y valora a los compañeros. Comprueba cómo cambian las puntuaciones en sus perfiles.
3. Con Javier, pide plaza en «Running en grupo». Cambia a Ana y acéptala.
4. Crea una actividad. El botón «Demo: dar por jugado» permite cerrarla sin esperar a la fecha.

«Reiniciar datos de ejemplo» está al final del perfil.

## Estructura

| Archivo | Contenido |
| --- | --- |
| `js/store.js` | Reglas: solicitudes, plazas, asistencia, valoraciones, fiabilidad |
| `js/app.js` | Vistas y navegación |
| `js/data.js` | Datos de ejemplo (inventados) |
| `js/art.js` | Iconos e ilustraciones SVG |
| `css/styles.css` | Estilos, con versión móvil |
| `tests/` | Pruebas de las reglas: `node --test` |

## Fiabilidad

`70 % asistencia + 30 % nota media`. Un evento cancelado por su organizador le cuenta como falta. Sin eventos cerrados se muestra «Sin historial».

## Límites del prototipo

- Los datos viven en el `localStorage` del navegador: cada persona ve los suyos.
- No hay registro ni contraseñas.
- Pistas, precios, reseñas y disponibilidad son inventados. No se reserva nada.

Para que varias personas compartan eventos hacen falta un servidor, una base de datos y cuentas de usuario. Las reglas de `store.js` tendrán que comprobarse también en el servidor.
