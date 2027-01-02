# Puerto Vesper · Alcance y pruebas de la candidata 3.0 RC1

Base 2.1 de Gabrieloterop/imperio-criminal en `83ef0944b8c08d2bdefef348806006a6cc6471ff`. La entrega vive en la rama local `desarrollo/vesper-3.0`. El paquete incluye la historia incremental. La versión web pública sigue fuera de esta entrega.

## Qué se puede probar

| Fase | Implementación y alcance comprobable |
| --- | --- |
| 0 · Auditoría | Ver auditoria/Informe_Fase_0_Vesper.md para el estado inicial, pruebas de 2.1 y riesgos. Es un diagnóstico histórico. |
| 1 · Base | Phaser 3.90, TypeScript 5.9.3 y Vite 6.4.1 con dependencias fijadas. Vite genera el mapa. preparar.cjs añade recursos, licencias y lista de caché. La simulación en JS conserva el formato anterior dentro del esquema 3. |
| 2 · Mapa | v3/calles.ts calcula calles y rutas. arte.ts y ciudad.ts dibujan una ciudad original de 120 manzanas en seis barrios. El catálogo tiene 69 lugares, algunos condicionados por época. La cámara acepta ratón, teclado y gestos. El protagonista sigue la ruta, incluso al abandonar un local. |
| 3 · Habitantes | Se combinan individuos persistentes, rutinas por reloj, compras, ahorro, mudanzas e indicadores de barrio. Se ven tránsito, peatones, cambios de luz y clima. Hay hospital, comisaría y salas con acciones según el lugar. |
| 4 · Gestión | Se mantienen la agenda, empleo, inventarios, reclutas, ventas por lotes, propiedades, transporte, banca y negocios. Un contrato puede usar varios lotes, reserva si faltan unidades y evita descontar cantidades parciales. El panel de personal expone turnos, capacidad y estadísticas. |
| 5 · Consecuencias | Seguimiento de conversaciones, nuevos sucesos de barrio, decisiones y efectos posteriores. Se mantienen combate, justicia, reputación, familia, salud, sucesión y periódico. El combate muestra distancia y cobertura en el panel sobre la ciudad. |
| 6 · Interfaz | cabina.js conecta la vista con los comandos del motor. Siete capas, tres perfiles gráficos, avisos, pausa al ocultar y panel clásico. Dibujo de elementos visibles y reutilización de gráficos de edificios. |
| 7 · Distribución | HTML autónomo, carpeta Windows y PWA estática. Se hicieron ensayos de actualización, desconexión, recuperación y reversión. La publicación estable queda pendiente de validar en equipos físicos. |

## Evidencia de ejecución

Pruebas en Linux con Node 24, Python 3.12, Playwright para Python y Chromium 131.0.6778.0 sin ventana. Se emplearon datos de ensayo y perfiles temporales. La captura del mapa usa una hora y saldo configurados para mostrar la ciudad.

- **Regresiones.** La corrida corta final recorrió 80 escenas y 1.704 respuestas. Las tres suites registraron 580, 85 y 56 comprobaciones. El ensayo de jornada recorrió 366 días y 261 turnos. Algunos recuentos varían con las semillas.
- **Tiempo y economía.** Se comparó el estado de juego para 20 semillas al avanzar un día, por horas y cada 10 minutos, excluyendo registros y resúmenes transitorios. Se comprobaron viaje interrumpido, lote inválido, alta tardía, entrega completa y reserva con existencias insuficientes.
- **Ciudad y narrativa.** Se recorrieron rutas desde un origen a 120 puertas y se corrigieron cinco destinos fuera de calle. Se ensayaron tres eventos con seguimiento, una mudanza y la reanudación de un combate con cobertura.
- **Pantallas.** 360 × 800, 800 × 1100, 1440 × 900 y 740 × 360. Se abrieron 40 paneles por tamaño y se comprobó el ancho. Se ensayaron comedor, salida por la misma puerta, turno, entrega a un vendedor, mochila, conservación de formulario, exportación JSON, recarga offline, importación y vuelta del panel clásico. Se comprobó el gesto de dos dedos en 360 × 800.
- **Actualización.** Con el árbol original 2.1 bajo /imperio-criminal/ se copió una partida de prueba con 365 minutos de turno pendientes y 100 PV. El turno terminó una sola vez en 112 PV. Se verificaron las copias 2.1 en IndexedDB y localStorage, recuperación desde historial tras corromper el registro principal, rechazo de una escritura desactualizada de otra pestaña y reapertura en 2.1. No se garantiza la conversión de cualquier archivo antiguo o alterado.
- **Duración.** En la prueba larga se alcanzaron 100 años y dos generaciones. El escenario usa fondos de prueba, decisiones automáticas y un heredero creado para forzar la sucesión. Sirve para detectar problemas de continuidad y serialización. El balance natural de una campaña queda por evaluar.
- **Distribución.** Se abrió el HTML sin red, se seleccionó la plaza en el lienzo, se completó una jornada y se recargó el guardado. Se repitió contra el servidor Python con SQLite temporal. Se comprobaron 41 recursos HTTP del documento y la rotación del respaldo. El servidor solo escucha en loopback.

## Reproducción desde FUENTE

Usar una copia de desarrollo separada, Node 24, npm, Python 3.10 o posterior, Playwright para Python y Chromium. La primera instalación de dependencias requiere red. El juego compilado ya contiene sus recursos.

```bash
npm ci
npm run build
python empaquetar.py
node tests/rutas.mjs
node tests/motor3.cjs
bash tests/run.sh largo
python tests/pantallas.py
python tests/distribucion.py
python tests/actualizar.py
```

El último ensayo necesita Git y el commit base, disponible al importar la rama sobre 2.1. La variable de entorno CHROMIUM permite indicar un ejecutable alternativo de Chromium. Para las pruebas del servidor debe estar libre el puerto 18992. Los comandos de Bash son para el entorno de pruebas. Para jugar en Windows alcanza con la guía de inicio.

## Límites y condiciones de publicación

- Otros destinos reutilizan el trazado urbano. Los interiores se exploran por salas predefinidas. Algunas propiedades sin local asociado se gestionan desde una ficha compartida de residencias. Los personajes de fondo y vehículos son ambientales. Las posiciones animadas de los vecinos cercanos representan su actividad y no son recorridos individuales persistentes puerta a puerta.
- La simulación conserva componentes globales de 2.1. Algunos sistemas profundos continúan en paneles. No hay combate libre sobre una cuadrícula urbana, ni simulación individual de cada habitante. Los avances largos se procesan por tandas. No se incorporó un Web Worker ni se certificaron FPS, memoria o autonomía en hardware Android.
- Antes de publicar, verificar en Chrome de Windows el lanzamiento real con JUGAR.cmd, en un Android de gama media y en una tablet la instalación desde HTTPS, cambios de orientación, escritura de nombres, pinza, 30 minutos de juego, restauración al reabrir, actualización, modo avión e intercambio de JSON. Confirmar saldo, inventarios y relaciones en una copia de una partida real. Una caída, pérdida de guardado, control inaccesible o tarea cobrada dos veces bloquea la promoción.
- Mantener main y la URL de producción en 2.1 durante esas pruebas. Para ensayar usar una dirección independiente. Para la futura publicación se debe distribuir solo el contenido compilado de PUBLICAR_WEB, incluidos .nojekyll y sw.js, conservando la ruta y el origen reales. El código fuente requiere compilación. Una fusión directa del árbol fuente sobre la raíz estática dejaría dependencias sin servir.
- Si una prueba falla, conservar los JSON de ambas versiones y volver a la publicación 2.1. Cerrar las ventanas de la candidata antes de reabrir la antigua. Evitar borrar los datos del sitio. La base 3.0 es ImperioCriminalCiudad3 y la anterior es ImperioCriminalLegado2.
