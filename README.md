# Imperio Criminal 3.0 · Puerto Vesper

**Candidata 1 para pruebas · 2 de enero de 2027**
Partida individual en 1990. El mapa, Phaser y las reglas se incluyen en la descarga. No requiere cuentas, suscripciones ni modelos de lenguaje.

## Empezar en Windows

1. Extraé todo el ZIP en una carpeta nueva, por ejemplo `F:\Imperio_Criminal_3_RC1`. Conservá el directorio de 2.1 y sus partidas.
2. Para jugar de inmediato, abrí **Imperio_Criminal_3_Portatil.html** con Google Chrome. Todo el juego está en ese archivo. Antes de moverlo, borrar datos del navegador o cambiar de perfil, exportá un JSON. Chrome puede separar el almacenamiento según la ubicación del archivo.
3. Para sesiones habituales con un segundo respaldo, abrí **Imperio_Criminal\JUGAR.cmd**. Busca Chrome y Python 3.10 o posterior. Inicia un servidor únicamente en `http://127.0.0.1:18992/`. Dejá la consola abierta. Al terminar, guardá, cerrá Chrome y usá Ctrl+C en la consola. Hay una copia adicional en `%LOCALAPPDATA%\ImperioCriminal\Vesper3.sqlite`. Si falta Python el lanzador intenta el modo portátil de la carpeta. También podés usar JUGAR_PORTATIL.cmd.
4. Elegí uno de estos modos para continuar tu partida. Cada dirección, perfil y dispositivo puede tener sus propios guardados. Para pasar de uno a otro, exportá e importá la copia.

## Primera mañana en Las Flores

- Elegí un espacio vacío en la portada. Creá tu personaje y pulsá **Comenzar en 1990**. El reloj empieza en pausa.
- Tocá **Comedor popular** en el mapa o abrí **Lugares**. Consultá el horario, elegí **Ir a pie**, luego **Hasta terminar → Entrar → Cocina → Comer gratis**. Al salir al barrio, seguís frente al comedor.
- Para ganar tus primeros pesos, elegí **Postularme**, **Ir a trabajar** y **Hasta terminar**. Si surge una decisión, resolvela antes de continuar. En **Agenda** podés programar rutinas.
- Tocá una calle para caminar, un edificio para ver sus servicios o una persona para hablar. El nombre de la ciudad abre los barrios. Usá **Capas** para buscar locales abiertos o ver indicadores. Para pantallas con menos potencia, elegí **Bajo**.
- Arrastrá para mover la cámara, usá dos dedos o la rueda para el zoom y **◎** para volver al protagonista. Con teclado, probá flechas, +, −, Escape y espacio con el mapa enfocado.
- El reloj tiene pausa, 1×, 5× y 30×. **+1 h** y **Hasta terminar** permiten avanzar directamente. El tiempo se detiene con la app oculta. El mundo avanza durante el tiempo simulado.
- **Yo**, **Bolsa**, **Agenda**, **Negocios** y **Más** dan acceso a la gestión. **Más → Panel clásico** conserva las pantallas anteriores, entre ellas el mapa regional. **Avisos** reúne pendientes.
- Para delegar reventa, usá **Más → Empleo legal → Candidatos locales**. Contratá un vendedor, comprá lotes compatibles y abrí **Más → Inventarios → Inventario y turno → Entregar mercancía**. Elegí la cantidad y revisá su capacidad, equipo, horario y estadísticas. La mercancía del personaje se entrega explícitamente. El trabajo legal admite desconocidos y las tareas ilícitas exigen confianza.

## Guardar y pasar una partida desde 2.1

1. En la versión que usás hoy exportá una copia JSON y conservá el original. Anotá el día, saldo, equipo y turno.
2. Si abrís la candidata con otra dirección, navegador o dispositivo, elegí un espacio vacío y **Importar partida** en la portada. Si ambas versiones comparten el mismo origen y perfil, 3.0 puede ofrecer **Copiar partida 2.1** en la ranura correspondiente vacía. Revisá el resumen antes de aceptar.
3. Verificá esos datos, guardá en **Más → Archivo → Guardar ahora**, cerrá y volvé a entrar. Para trasladar el progreso usá **Exportar copia**. Las partidas 3.0 no tienen conversión inversa garantizada. Para volver a 2.1 usá el original de 2.1.
4. Hay tres ranuras con historial local. Si falla un guardado, exportá antes de cerrar. Revisá **Respaldos locales** en la portada. Con el servidor local también tenés recuperación desde SQLite. Evitá editar la misma ranura en dos pestañas. No hay sincronización automática entre dispositivos.

## Android y tablet

La PWA instalada desde la dirección pública conserva la versión publicada. La descarga incluye la compilación de prueba en **PUBLICAR_WEB**. Un HTML abierto como archivo local puede tener restricciones en el teléfono y carece de instalación PWA.

Para probarla por USB sin modificar la web pública, con Python disponible, ejecutá este bloque en PowerShell desde la carpeta descomprimida.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $web = (Resolve-Path -LiteralPath '.\PUBLICAR_WEB').Path
    foreach ($nombre in @('index.html','sw.js','manifest.webmanifest','isometria.js','phaser.min.js')) {
        if (-not (Test-Path -LiteralPath (Join-Path $web $nombre) -PathType Leaf)) { throw "Falta $nombre" }
    }
    if (Get-Command py.exe -ErrorAction SilentlyContinue) {
        py.exe -3 -m http.server 18090 --bind 127.0.0.1 --directory $web
    } else {
        python.exe -m http.server 18090 --bind 127.0.0.1 --directory $web
    }
}
```

1. Conectá Android por USB a una PC de confianza con depuración USB habilitada. En Chrome de la PC abrí `chrome://inspect/#devices`. Autorizá el equipo en el teléfono. En la configuración de reenvío de puertos agregá el puerto **18090** hacia **localhost:18090** y habilitá el reenvío.
2. En Chrome del teléfono abrí `http://localhost:18090/`. También podés servir únicamente PUBLICAR_WEB en un sitio HTTPS de ensayo aislado.
3. Esperá **Listo para jugar sin conexión**. Usá **Instalar juego** o la opción de instalación del menú de Chrome si aparece. Cerrá todas las ventanas del juego, abrilo otra vez y comprobá una recarga en modo avión sin USB.
4. Detené el servidor con Ctrl+C y desactivá el reenvío y la depuración USB. Exportá el JSON para pasar a la dirección definitiva más adelante.

Estas instrucciones para equipos físicos quedan pendientes de comprobación en Windows y Android. Nunca copies los archivos de FUENTE, ni el ZIP entero, al sitio de producción. El árbol publicable se genera con la compilación y contiene 47 archivos incluyendo .nojekyll.

## Para desarrollo

**FUENTE** contiene el código, auditoría original y pruebas. **Vesper3.bundle** incluye los commits de trabajo posteriores a 2.1. **RAMA_GIT.txt** explica cómo importar la rama sin cambiar la copia de juego instalada. Consultá **VALIDACION.md** para reproducir las pruebas, conocer los límites y revisar las condiciones para publicar.
