# Imperio Criminal 3.0 · Auditoría y plan de migración

**Puerto Vesper · 1 de enero de 2027 · Fase 0**
Base auditada [Vesper 2.1 · Poder y Legado](https://github.com/Gabrieloterop/imperio-criminal/tree/83ef0944b8c08d2bdefef348806006a6cc6471ff) · Rama local propuesta para continuar `desarrollo/vesper-3.0`

**Recomendación.** Empezar por el reloj y la continuidad de las acciones. Después, convertir Las Flores en el primer barrio jugable. Un jugador que acelera seis horas y otro que observa el recorrido a velocidad normal deben llegar al mismo estado si toman las mismas decisiones. Hoy basta con dividir una espera para cambiar el clima, el precio local y el número de personas.

**Alcance.** La auditoría comprende el código de la rama principal, el paquete 2.1 de Windows y publicación, pruebas automatizadas y una muestra de guardado anterior. Los cambios de esta fase se limitan al informe, diagnósticos y sus resultados. El juego publicado permanece intacto. Las fases 1 a 7 son propuestas sujetas al acuerdo de diseño y a pruebas posteriores.

## 1. Estado real y evidencia

Verifiqué los 39 archivos de `main` contra el árbol de Git, con 401.689 bytes en total. El commit es `83ef0944b8c08d2bdefef348806006a6cc6471ff` y el árbol es `db3deba0d5f3bef28345142bf1191eb48aaa9d90`. Comparé con PUBLICAR_WEB del paquete 2.1. Solo difieren espacios al final de línea en catalogo.js, motor.js y proyectos.js. La rama de trabajo local usa ese commit como padre. GitHub devolvió 403 al intentar crear la rama remota. La vista pública mostraba únicamente main.

- **Web.** Dos entradas HTML idénticas, 30 archivos JavaScript contando el service worker, dos CSS, tres iconos PNG, manifiesto y .nojekyll. Se cargan 29 scripts clásicos en orden. No hay gestor de paquetes, compilación Vite, Phaser, TypeScript, CI ni pruebas en el árbol publicado. Las pruebas heredadas se encuentran en el paquete de Windows.
- **Ejecución.** El estado global g reúne personaje, mundo, historia y parte de la interfaz. Los botones envían comandos de texto a run y act. El motor avanza minutos, procesa vencimientos y cierres diarios. Los módulos comparten funciones y variables. El mapa SVG ya admite desplazamiento y zoom. La posición jugable actual es ciudad, zona y lugar. Falta una red caminable con coordenadas y tramos físicos.
- **Contenido de una partida de control.** 6 ciudades, 6 barrios reutilizados por ciudad, 36 locales del mundo, 24 personas iniciales persistentes, 77 empleos, 67 lugares de catálogo, 179 mercancías, 24 dilemas registrados y 40 destinos de navegación. Hay restricciones por época. Un lugar de catálogo, un comercio regional y un inmueble propio son entidades distintas.
- **Windows.** El paquete añade JUGAR.cmd, vesper.py, SQLite y JUGAR_PORTATIL.cmd. El servidor usa 127.0.0.1 en el puerto 18992 y la base Legado2.sqlite en la carpeta ImperioCriminal de LOCALAPPDATA. El modo portátil abre el HTML directamente en Chrome. El repositorio solo contiene la distribución web. La unidad F del jugador queda fuera de este entorno.
- **PWA.** Manifiesto relativo y 37 recursos en caché. El servidor opcional y el JSON de partidas permanecen fuera de la caché. Cada origen conserva su propio progreso. La publicación en Pages, el servidor local y el HTML portátil deben seguir ofreciendo transferencia mediante archivos.

### Ejecuciones realizadas

| Prueba | Resultado | Límite de la evidencia |
|---|---|---|
| Sintaxis JS y tres suites del paquete contra la base web | 575 + 86 + 56 = 717 comprobaciones correctas. Se recorrieron 79 escenas y 1.771 respuestas | Cobertura de rutas y reglas. La naturalidad del diálogo requiere evaluación humana |
| PWA, mapa y Windows | Pruebas simuladas de IndexedDB, caché y cámara superadas. Servidor Python local con 34 recursos y rotación SQLite correctos | Los rechazos intencionales incluyen una ruta fuera de la lista permitida. No se lanzaron los .cmd en Windows |
| Simulación de 100 años | 5.457 comprobaciones. Llegó a la generación 2 con 95 personas y 5.205 decisiones atendidas por el guion | El ensayo añade 50.000 PV, elige respuestas e introduce un heredero al morir. Demuestra continuidad técnica en ese escenario, no equilibrio económico |
| Chromium 131 con servidor local en /imperio-criminal/ | 40 destinos × 3 tamaños. Sin desbordamiento horizontal de la página. Contratar, transferir 4 pantalones, equipar, acercar mapa, exportar, recargar sin red e importar a la ranura 2 funcionaron | Selección de destinos asistida por el motor. Controles táctiles emulados en dos tamaños. Falta validar instalación, pinza real, GPU, suspensión y actualización en dispositivos físicos |
| Carga y restauración | El JSON 2.1 en pleno turno volvió idéntico con 365 minutos restantes. Una copia histórica sin las cuatro ampliaciones se abrió, mantuvo reloj y efectivo y pasó de 18 a 24 personas | Muestras concretas en memoria. Falta probar el futuro conversor 3.0. Ninguna partida privada se incluye en el kit |

### Peso visual medido

Alturas del documento en píxeles CSS con la misma partida de control. Los controles incluyen botones, campos, selectores y desplegables con espacio en el panel central, incluso debajo del área visible. El recuento excluye la navegación exterior.

| Vista | 360 × 800 | 800 × 1100 | 1440 × 900 | Controles a 360 |
|---|---:|---:|---:|---:|
| Mi día | 1.992 | 1.630 | 1.103 | 36 |
| Mapa | 2.235 | 2.154 | 1.756 | 48 |
| Empleo | 11.663 | 11.342 | 10.873 | 95 |
| Propiedades | 2.922 | 2.550 | 2.179 | 38 |
| Agenda | 3.458 | 3.123 | 2.585 | 63 |
| Reventa | 4.842 | 3.694 | 3.144 | 69 |
| Empleo legal | 1.686 | 1.363 | 958 | 24 |
| Inventarios | 2.050 | 1.826 | 1.372 | 32 |

En celular el panel principal empieza a 309 px del borde superior. Empleo equivale a unas 14,6 alturas de pantalla. En la ficha del vendedor hay 24 campos y selectores en el documento, incluidos los plegados. Tras abrir la ficha, el botón para entregar el lote quedó a 984 px del borde superior. La prioridad es que se vea qué hacer con la persona seleccionada antes de desplazarse.

## 2. Problemas reproducidos y prioridad

**A** bloquea la migración de un sistema. **B** entorpece el uso cotidiano. Las referencias corresponden a la base auditada. Los diagnósticos usan escenarios dirigidos y semillas fijas. Las cantidades ilustran casos reproducibles, sin estimar su frecuencia en partidas reales.

| Prioridad y caso | Evidencia en 2.1 | Corrección y prueba de salida |
|---|---|---|
| A1 · El número de pulsaciones cambia el mundo | Con semilla 7, un día produjo 24 personas, calor húmedo y precio local 5,23. Con 24 avances de una hora aparecieron 31, cielo despejado y 5,05. Ambos terminaron en el minuto 1860. Al aislar crossPaths en memoria coincidieron todos los indicadores comparados. Ver interfaz.js, run y encuentros.js, crossPaths | Programar encuentros por tiempo y actividad, separar las secuencias aleatorias de clima, economía, sociedad y decoración. Comparar estados de dominio completos en ambos recorridos |
| A2 · Viaje interrumpido que ya llegó | Salida a las 23:55 con presión 80. Un evento judicial a medianoche dejó al personaje en destino tras 5 de 180 minutos. motor.js, líneas 258–260, asigna la ciudad antes de consumir el tiempo | Guardar origen, destino, tramo, coste pagado y tiempo restante. Al interrumpir, conservar 175 minutos o registrar una cancelación explícita. Impedir que se cobren dos billetes |
| A3 · La compra interrumpe el trabajo | A las 09:30 faltaban 295 minutos. Una compra de 20 minutos dejó el turno vacío, sin turno pagado, a las 09:50. El aviso llegó después. Ver interfaz.js, líneas 87–96. El turno manual llama a workPay antes de avanzar y el automático lo hace al terminar | Separar consultas y acciones incompatibles. Permitir poner la compra en cola, seguir trabajando o abandonar con consecuencias visibles. Una sola liquidación para ambos modos |
| A4 · Jornada de un minuto | Con la contratación y entrega terminadas a las 23:59, un minuto bastó para computar un día trabajado, 4 ventas y 5 PV de nómina. Ver empresas.js, settleEmployees y equipo.js | Registrar tiempo y horario efectivo. Propuesta de diseño sujeta a acuerdo para prorratear resultados y definir salarios garantizados. Un minuto fuera de horario no genera ventas de una jornada completa |
| A5 · Stock suficiente que incumple el contrato | Depósito con dos lotes compatibles de 2, pedido de 4, tienda abierta y capacidad de 74. Se registró un fallo y quedaron las 4 unidades. contractsDay en empresas.js, líneas 110–117, busca un único lote. También hay una comprobación por lote en agenda.js. Cada tercer fallo puede generar una causa | Reservar lotes compatibles por vencimiento, verificar presupuesto y ejecutar entrega y cobro juntos. Repetir con 2+2, con un lote vencido y con falta de presupuesto |
| A6 · Validación desigual | El cargador aceptó coste nulo en un lote personal. balance.js, init21, sí exige costes finitos en la validación de equipo. motor.js, valid, y los inicializadores admiten varias generaciones con v igual a 1 | Validación por tipo y propiedad, informe de la ruta dañada y recuperación desde copia. Ningún guardado automático tras un fallo de conversión |
| B1 · La ficha pierde valores | Producto 46 y tope 77 volvieron a 1 y 30 al equipar, en los tres tamaños. motor.js, render, reconstruye el contenido y run intenta restaurar los desplegables por posición | Conservar borradores por persona y formulario. Equipar actualiza capacidad y coste sin perder la selección ni el foco |
| B2 · Navegación repetida | Agenda y Rutinas devuelven exactamente planner en motor.js, casos 9 y 21. Imperio ofrece 15 destinos visibles en su fila. Los viajes y ciertos avances devuelven a Inicio | Una agenda con dos accesos compatibles, mapa persistente y fichas por contexto. Al volver, conservar búsquedas y sección |
| B3 · Conversación frágil | run borra el diálogo al emitir comandos distintos de responder o despedirse. crossPaths contiene dos aperturas por varios contextos, aunque hay un motor posterior de escenas y recuerdos | Permitir consultar inventario sin terminar la charla. Recordar interlocutor, tema, promesa y última réplica. Descartar aperturas recientes y proponer como máximo tres respuestas pertinentes |

**Decisión pendiente de diseño.** En la prueba de bolsa se pudo comprar un título desde la plaza con el banco cerrado a las 07:00. La regla de dormir sí bloqueó usar el comedor como albergue. Conviene distinguir servicios presenciales y órdenes a distancia de la época. Propongo que una orden fuera de horario quede pendiente hasta la apertura, con precio por confirmar. Mantendría la consulta del saldo siempre disponible.

### Riesgos técnicos observados

- Cada comando ordinario, incluso cambiar de pestaña, prepara una copia JSON del estado para deshacer errores. Después se reconstruye el panel completo. En Chromium a 360 px, abrir Empleo y forzar el cálculo de diseño tardó una mediana de 5,3 ms con 29.161 caracteres y 8,5 ms con 1.090.450 caracteres de historial sintético. Diez serializaciones pasaron de 0,6 a 21 ms. Son medidas locales sobre 30 muestras por caso, independientes del coste real de dibujar una ciudad en Android.
- Los filtros de personal vuelven a recorrer la población por negocio o trabajador. El riesgo al crecer la partida es multiplicar búsquedas. Medir con 25, 100 y 500 empleados antes de introducir un worker.
- El identificador de caché del SW coincide con los primeros 16 caracteres SHA-256 de los recursos concatenados del paquete original. Cambia de fc9a2c6c76fc59ee a fc0e6de436e91337 al recalcularlo con los recursos del repositorio. La diferencia actual es de formato y la prueba sin conexión funcionó. Generar el manifiesto de recursos al final del proceso evitará desajustes futuros.

## 3. Funciones que se conservan

Esta matriz cubre los 30 scripts del repositorio. Describe lo que ya existe y el destino de cada parte. Los sistemas que todavía carezcan de escena isométrica seguirán disponibles desde su panel actual.

| Archivos actuales | Qué preservar | Destino propuesto |
|---|---|---|
| motor.js, integracion.js | Creación, tiempo, ciudades, empleo, viajes, turnos de combate, muerte y sucesión | Adaptador de comandos, reloj, acciones y reglas por módulo |
| catalogo.js, barrios.js | Oficios, habilidades, vehículos, fechas de desbloqueo, servicios, horarios y accesos | Catálogos con identificadores estables y entradas físicas |
| mundo.js, cronicas.js, encuentros.js | Identidades, multitud, rutinas, empleo, mudanzas, rumores y encuentros | Simulación social por niveles de detalle |
| dialogos.js, escenas.js, vinculos.js, historias.js | Conversación por pasos, recuerdos, acuerdos, familia, historias y consecuencias | Escenas persistentes y selector de temas con contexto |
| agenda.js, progreso.js, vida.js | Necesidades, bienestar, salud, enfermedad, adicciones, tratamiento, alojamiento, ejercicio, habilidades, objetivos y rutinas | Planificador común con interrupciones controladas |
| ciudad.js, acciones.js | Inventario personal, banca, deuda, inversión, ciudadanía, relaciones, propiedades, plantas y salas | Servicios de patrimonio y acciones de lugar |
| comercio.js, empresas.js | Lotes, mercado, reventa, mayoristas, ventas, contratación, delegación y locales | Inventario con reservas y caja por operación |
| equipo.js, balance.js | Empleados, reclutas, equipo, carros, vehículos, reposición, supervisión, estadísticas, presupuestos y CSV | Ficha única de persona y contabilidad |
| proyectos.js, ocio.js | Industrias, proyectos, vida pública, avance largo, legado y juegos de casino | Gestión de largo plazo y ocio contextual. Mantener también hipódromo y apuestas del resto del juego |
| sociedad.js | Avisos, indicadores de barrio, presión, organizaciones, justicia, abogados y prisión | Consecuencias, capas de mapa y avisos agrupados |
| mapa.js, mapa_tactil.js | Orientación regional, límites, escala y navegación | Mapa nacional SVG y cámara local isométrica |
| panel.js, interfaz.js | Navegación, búsqueda, favoritos, diario, control de acciones y recuperación | Paneles HTML accesibles y puente temporal con la interfaz anterior |
| almacen.js, pwa.js, sw.js | Ranuras, respaldos, importación y exportación junto con motor.js, instalación y caché offline | Persistencia versionada y distribución |

Conservar también el acceso mediante ambos HTML, el manifiesto, los iconos, el periódico diario y semanal, los atajos de gestión y el modo de juego sin servicios de IA. Las actividades clandestinas continúan como reglas ficticias con efectos sociales sobre el barrio. La pertenencia a la organización conserva las condiciones de confianza, relación, edad y valores. El empleo legal mantiene su propia selección de candidatos.

## 4. Qué reestructurar primero

**Tiempo y posición.** Pasar de cambiar el destino y después consumir minutos a iniciar una acción, atravesar tramos y confirmar la llegada. La misma regla servirá al desplazamiento manual, bus y agenda. El personaje estará siempre en una ubicación o en tránsito. La presencia de un NPC ya se infiere por horarios y barrio, pero falta representar su camino entre ambos.

**Interfaz.** En celular, una franja de hora, dinero y estado crítico sobre el mapa. Al tocar a alguien aparece una ficha inferior con nombre, labor, capacidad y tres acciones relevantes. En escritorio, el mismo contenido ocupa un lateral. Personaje, inventario, agenda y negocios quedan a un toque. Contactos, propiedades, noticias y configuración quedan en un segundo grupo a dos toques como máximo. El buscador puede enfocar un edificio o abrir el panel heredado. Mantener botones de zoom y una lista accesible de lugares para quien no pueda usar gestos.

**Menos interrupciones.** Reservar la pausa automática para una decisión irreversible, combate, crisis médica, citación o conflicto de horario que el jugador deba resolver. Agrupar ventas, reposiciones y novedades en un resumen al acabar la actividad. Un aviso de falta de existencias debe abrir la ficha exacta con la cantidad que falta. Las reglas automáticas tendrán presupuesto, reserva y registro de lo que hicieron.

**Personas.** Hoy hay identidad, memoria, vínculos, rasgos, actividad y actualizaciones diarias. Parte de la familia son nombres y el inventario profesional está ligado al rol. Las personas relevantes necesitan referencias persistentes a hogar, familia, ingresos, pertenencias, habilidades y objetivos. Un encuentro se recordará por su hecho y desenlace. Si alguien pidió ayuda ayer, el próximo diálogo podrá continuar ese asunto antes de volver al saludo habitual.

**Combate y consecuencias.** El combate actual usa puntos de acción, distancia, cobertura, apoyo, equipo, retirada y rendición. Primero mostrar esas mismas reglas en el lugar del encuentro y conservar el turno al salir. Una cuadrícula táctica con nuevas reglas de alcance sería una decisión de diseño posterior. La enfermedad y la hospitalización tienen efectos temporales que se pueden situar en el mapa antes de crear nuevos interiores.

## 5. Arquitectura propuesta

| Capa | Responsabilidad y límite |
|---|---|
| Simulación | Recibe órdenes con identificador, valida, consume tiempo y emite resultados. Guarda los minutos, actividades, relaciones, existencias y estados aleatorios. Puede ejecutarse en pruebas sin DOM ni GPU |
| Aplicación | Traduce botones y selecciones en órdenes. Resuelve conflictos, reúne avisos, guarda y publica cambios a las vistas. Una sola capa decide qué acción se aplica |
| Compatibilidad | Expone las funciones 2.1 mientras se extraen por sistema. Para cada operación habrá un solo responsable de cambiar el estado. Prohibir un segundo cierre diario |
| Ciudad | Phaser 3 dibuja calles, personajes y recorridos a partir de una vista de lectura. Interpola posiciones, determina qué se tocó y solicita acciones. Nunca liquida salarios ni modifica inventarios |
| Gestión | HTML y CSS para texto, formularios, lector de pantalla y teclado. Mantener cámara y borradores al cambiar una ficha. Actualizar únicamente el contenido afectado |
| Datos y entrega | IndexedDB y JSON con versión, adaptador opcional SQLite, Vite con rutas relativas, manifiesto y service worker con lista de recursos producida por compilación |

**Elección técnica.** Usar TypeScript en los contratos, el nuevo reloj y los módulos gráficos. Mantener JavaScript estable mientras tenga pruebas de comportamiento. Encapsular los scripts clásicos antes de cambiar su orden o ámbito. Probar Phaser 3 en una escena mínima bajo una opción de desarrollo, con renderizado alternativo si falla el modo gráfico. Registrar las versiones probadas y sus licencias. No depender de CDN, modelos de lenguaje, cuentas ni servicios de pago.

**Dos ritmos.** El reloj de juego avanza por minutos enteros hasta el siguiente vencimiento, llegada, turno, decisión o cierre. En empates se aplica un orden documentado y estable. Los sucesos cierran una sola vez, incluso al reanudar. El dibujo puede moverse con fluidez entre dos estados. Pausa, velocidad normal, aceleración y salto hasta terminar comparten el mismo planificador. Al ocultarse la PWA se guarda y pausa. El tiempo real fuera del juego queda excluido.

**Tres escalas de población.** Cerca del jugador, los NPC eligen una meta por prioridades, siguen una ruta, esperan y reaccionan. Los conocidos alejados se actualizan al vencimiento de una obligación y en intervalos programados. El resto se representa mediante población, empleo, demanda y bienestar por barrio. Los transeúntes decorativos usan un generador visual aparte. Al convertir uno en contacto se fija su identidad y se descuenta su representación estadística cuando corresponda. Cambiar de zoom nunca crea personas.

**Arte y rendimiento.** Dibujar Puerto Vesper con manzanas propias, letreros pintados, toldos, cables, fachadas de estuco, colectivos y luces cálidas de 1990. Ordenar objetos por profundidad del pie, atenuar techos que oculten al jugador y reservar contraste para rutas y eventos. Usar atlas de texturas, personajes reutilizables y sectores visibles con un margen. En bajo reducir sombras, partículas y peatones decorativos, en medio añadir tránsito y en alto luces y lluvia detallada. La información jugable debe ser la misma. Probar cálculo en lotes antes de mover trabajo a un Web Worker. Si un worker resulta necesario, intercambiar cambios numerados y descartar resultados obsoletos.

La referencia a MuniSim se limita a patrones de diseño solicitados. Todo el contenido visual y la implementación de la ciudad serán originales. Esta auditoría estudia Imperio Criminal.

## 6. Migración reversible

1. **Congelar la referencia.** Conservar el commit auditado y el paquete Windows. Incorporar pruebas a la rama de trabajo, separar el directorio fuente de la salida web y excluir del despliegue pruebas, bases de datos, registros y partidas.
2. **Fijar una línea de comparación.** Guardar escenarios sintéticos al comenzar, trabajar, viajar, recibir una decisión, hablar, contratar, reponer, entrar en combate, cumplir condena y heredar. Comparar por campo los resultados de 2.1 y la ruta nueva. Documentar por separado cada diferencia intencional.
3. **Leer sin sobrescribir.** El origen actual usa IndexedDB ImperioCriminalLegado2, almacén partidas, tres ranuras, historial de hasta tres estados anteriores distintos y espejo localStorage con prefijo vesper.legado2. Leer directamente la fuente elegida. Evitar ejecutar el inicializador de la aplicación anterior sobre datos reales durante una migración, ya que puede sincronizar el espejo.
4. **Reconocer el formato.** El marcador v igual a 1 aparece en partidas de épocas distintas. Detectar también world, sim, v2 y plus y sus estructuras. Copiar el JSON original sin cambios, validar tipos y referencias y normalizar en memoria. Mantener índices antiguos mediante tablas de correspondencia para personas, vehículos, productos, lugares y propiedades. Los enlaces desconocidos se señalan para revisión.
5. **Añadir espacio físico.** Una posición antigua válida se asigna al acceso del lugar o al nodo de su barrio. Si hay una actividad en curso, conservar minutos pendientes, responsable, destino conocido y coste ya pagado. Nunca inventar compras o salarios. Si faltan datos para retomar, mostrar opciones de recuperación antes de guardar.
6. **Guardar en paralelo.** Propuesta de base independiente ImperioCriminalV3 con versión de esquema, versión de contenido, revisión de ranura, resumen de integridad, estado y respaldo. Presentar una comparación de dinero, fecha, familia, inventarios y cambios antes de crear la copia. Confirmar lectura después de la escritura transaccional y conservar 2.1 intacta. Si una ranura ya existe, ofrecer otra. Bloquear escrituras de una pestaña desactualizada.
7. **Mantener la salida de emergencia.** Ante cuota agotada, JSON incorrecto o versión futura, ofrecer exportación y restauración sin reemplazo silencioso. Mantener el progreso de 3.0 separado si se vuelve al ejecutable 2.1. No prometer que un archivo 3.0 abrirá en 2.1. Para cambiar entre teléfono y PC conservar exportación e importación manual.
8. **Migrar función por función.** Activar el nuevo comando cuando pase sus pruebas y conservar acceso a los sistemas restantes mediante adaptador. Eliminar una ruta anterior que implique pérdida funcional requerirá acuerdo específico.

## 7. Riesgos y protecciones

| Riesgo | Protección y condición de bloqueo |
|---|---|
| Mezcla de código o datos al probar una PWA | Probar bajo otro origen y perfil, con la misma subruta. Una subcarpeta distinta por sí sola comparte IndexedDB con el resto del origen. Mantener el identificador y alcance históricos en producción |
| Romper el modo portátil de Windows | Una compilación modular que funciona por HTTP puede fallar desde archivo local. Producir un paquete portátil específico con recursos embebidos o scripts clásicos compatibles y probarlo en Chrome. Adaptar la lista de recursos de vesper.py a los archivos compilados antes de distribuir |
| Pérdida de ranuras, linaje o equipo | Copia original, revisión por ranura, ensayo de importación interrumpida y comparación de propietarios, cantidades, efectivo y herederos. Prohibir borrado automático |
| Doble cierre, venta duplicada o salto de un evento | Identificador de operación, reserva previa y confirmación única. Probar el mismo minuto al guardar, reabrir y reanudar |
| Carga o calor excesivo en Android | Medición en un teléfono físico, perfil bajo, reutilización de recursos, carga por barrio y reducción de efectos. Mantener el acceso de gestión si falla la escena |
| Mapa vistoso pero tedioso | No exigir caminar manualmente cada trayecto. Ofrecer ir, ver coste, seguir al personaje y saltar hasta la llegada. La agenda necesita autorización explícita para decidir por el protagonista |
| Actualización difícil de revertir | Validar una compilación candidata, precargar recursos, solicitar recarga en una pausa segura y conservar la distribución previa para reversión. Revertir código nunca debe limpiar partidas |

## 8. Plan de implementación por fases

Cada fase tendrá sus propios commits y una nota con pruebas, diferencias pendientes y vía de reversión. Primero se valida el alcance de esa fase. La aprobación de la estrategia habilita el desarrollo progresivo. La publicación de una candidata depende de superar la validación final.

| Fase | Entrega | Prueba para avanzar |
|---|---|---|
| 0 · Auditoría | Base Git verificada, inventario, problemas reproducidos, diagnósticos e informe | Árbol original intacto y rama independiente reproducible. La copia remota y el acuerdo sobre la estrategia están pendientes |
| 1 · Base | Adaptador JS, contratos TypeScript, compilación Vite, escena de diagnóstico Phaser, reloj y lectura paralela de partidas | Compilar en limpio, conservar los dos accesos web, demostrar ejecución sin red y equivalencia de avances. Los casos incompatibles deben rechazarse sin escribir en 2.1 |
| 2 · Barrio jugable | Las Flores, cámara, calles, cruces, edificios, rutas y protagonista, más conexión con La Estación | Completar el recorrido del apartado 9 con ratón y pantalla táctil. Ningún salto por fachadas. Guardar y reanudar en un tramo |
| 3 · Ciudad viva | Interiores, horarios, clima, día y noche, peatones, tránsito y NPC persistentes. Extender a Centro, Puerto, Costa Azul y El Mirador | Seguir a una persona un día, alejarse y volver. Verificar identidad, destino, puntualidad, cierre de locales y ausencia de duplicados |
| 4 · Economía | Empleo, lotes, depósitos, locales, expansión, propiedades, crédito, vehículos, reposición y supervisión | Reconciliar caja y unidades durante siete días. Resolver A3, A4 y A5. Las reglas de presupuesto resisten las operaciones en cola |
| 5 · Vida y consecuencias | Relaciones, historias, facciones, reputación, sucesión, hospital, justicia, prisión y combate por turnos situados en el mapa | Guardar durante una decisión y una ronda. Resolverlas una sola vez. Probar heredero testamentario y otro familiar elegible |
| 6 · Experiencia y rendimiento | Controles accesibles, perfiles gráficos, memoria, notificaciones, resumen diario y automatización | Pasar la matriz de interacción y rendimiento en PC, Android y tablet, con registro de hardware y resultados |
| 7 · Validación y entrega | Candidata aislada, paquete Windows, PWA de prueba, procedimiento de recuperación y después Pages | Migración, instalación, actualización, modo avión y reversión verificadas. Cero fallos abiertos de pérdida de datos, bloqueo o duplicación de recursos |

## 9. Primer prototipo jugable · Una mañana en Las Flores

**La prueba de diversión es terminar una mañana con una historia que contar.** Al empezar con 18 años y 0 PV, el jugador verá la plaza, el comedor, la parada del autobús, el quiosco, la cancha, la biblioteca y el gimnasio El Titán. El primer objetivo opcional será conseguir trabajo y volver con dinero para decidir qué hacer al día siguiente.

1. **07:00.** Seleccionar el comedor. Ver si está abierto, el tiempo de caminata y la acción de comer gratis. Seguir al protagonista por la acera, entrar al interior sencillo y salir por la misma puerta. También se puede entrenar gratis en la plaza.
2. **Una conversación.** Un vecino puede comentar una vacante o su propio problema. Elegir una respuesta y conservar el tema para el próximo encuentro. La postulación estará disponible aunque el jugador ignore la charla.
3. **Primer turno.** Tomar el anuncio de Ayudante y llegar a La Estación. Con 0 PV hay una ruta a pie. El colectivo cuesta hoy 0,40 PV y debe mostrar el motivo si no se puede pagar. El borde del mercado conecta con el panel existente, sin exigir terminar todo el barrio comercial.
4. **Seis horas de trabajo.** Ver un único indicador de progreso y elegir observar o adelantar hasta el fin. Si se intenta otra actividad incompatible, dar a elegir antes de cancelar. El sueldo base actual es de 12 PV, sujeto a las reglas económicas. Mostrar el salario real y una sola liquidación.
5. **Regreso.** Revisar el resultado del día, tomar un transporte si hay fondos y retomar una conversación. Guardar a mitad del regreso y completar el trayecto sin conexión. El mapa vuelve al personaje y conserva la ruta.

Una segunda partida de prueba, con capital y stock controlados, permitirá tocar a un vendedor, entregarle cuatro pantalones, equipar una mochila y revisar la reposición. Así se comprueba la gestión delegada sin regalar recursos al personaje que empieza desde abajo.

## 10. Criterios verificables de aceptación

Son objetivos propuestos para 3.0. La medición física y la migración definitiva siguen pendientes.

| Área | Umbral de aceptación |
|---|---|
| Coherencia temporal | Con 20 semillas, comparar 1 día, 24 horas por separado y avance acelerado con decisiones idénticas. Igualdad de reloj, posiciones, personas persistentes, precios, tiempo atmosférico, caja y eventos. Excluir cámara y decoración |
| Interacción | En las tres resoluciones probadas, mapa visible al entrar y al menos 65 % del área útil libre en reposo. Acciones frecuentes a uno o dos toques desde la selección. Objetivos de 44 × 44 px CSS o alternativa accesible. Sin desplazamiento horizontal de página |
| Cámara y movimiento | Arrastrar, soltar, pinzar, centrar y tocar sin que un gesto active una compra. Probar 30 rutas válidas y 5 bloqueadas. La lista accesible y el mapa deben dar los mismos tiempos y costes |
| Continuidad | En 20 ciclos de guardar y recargar, mantener el minuto, tramo, relación, actividad y turno de combate. Viaje A2 y compra A3 deben preservar el progreso que corresponda |
| Comercio | Cero unidades duplicadas o perdidas sin causa registrada. Cuatro pantalones ocupan ocho espacios. Mochila y carrito estándar dejan capacidad 16 y 32 sin vehículo. La reposición respeta el tope y la reserva. Pedidos fallidos no cobran |
| Vida social y autonomía | Mantener identidad y vínculo al cambiar de barrio o nivel de detalle. No repetir en el mismo día la apertura de un hilo pendiente si hay alternativa pertinente. La charla nunca acepta un trabajo ni gasta dinero por el jugador |
| Datos | Tres ranuras, respaldos recuperables y exportación a otro dispositivo. Probar datos antiguos, dañados, cuota agotada, pestañas simultáneas y versión futura. Comparar los originales byte a byte antes y después |
| Rendimiento | En Android físico de referencia, perfil bajo, recorrido de 10 minutos, al menos 30 FPS durante el 95 % de los intervalos de un segundo. Objetivo de respuesta p95 inferior a 150 ms al seleccionar. Medir 20 entradas y salidas sin crecimiento continuo de objetos. Registrar modelo, Chrome y condiciones |
| Distribución | Probar Chrome Windows, Android y tablet, táctil y ratón, orientación vertical y horizontal. Instalación desde HTTPS, inicio en frío sin red tras precarga, actualización con partida activa y vuelta a la versión previa. Probar lanzadores y respaldo SQLite por separado |

### Repetición de la auditoría

En una copia de la rama de auditoría, ejecutar desde la raíz del repositorio. Node 24.24.0 y Playwright para Python 1.62.0 fueron las herramientas del ensayo. El navegador utilizado fue Chromium 131. Para repetir la parte web se necesita Playwright con Chromium disponible o indicar un ejecutable compatible en la variable CHROMIUM.

~~~powershell
node .\auditoria\sondas.cjs
if ($LASTEXITCODE -ne 0) { throw 'Fallo en las sondas' }
python .\auditoria\navegador.py
if ($LASTEXITCODE -ne 0) { throw 'Fallo en Chromium' }
~~~

Las sondas describen los síntomas de 2.1 y un control de causalidad en memoria. La salida resultados.json guarda los valores de referencia públicos. El archivo medidas.txt contiene por pestaña la altura, el número de controles y el inicio del panel. Los pares de tiempos corresponden a mediana y percentil 95 en milisegundos. Las mediciones pueden variar por equipo. El navegador usa perfiles temporales y un servidor de bucle local. Estas dos pruebas nuevas complementan las suites originales del paquete de Windows.

**Acuerdo solicitado.** Autorizar el desarrollo progresivo con Las Flores como primer barrio, conservando el mapa nacional y los paneles anteriores durante la transición. Las decisiones de balance sobre sueldos parciales y órdenes fuera de horario se validarán antes de aplicarlas. La publicación de la versión estable queda reservada a la fase 7.
