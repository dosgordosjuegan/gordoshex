# GordosHex v0.1.1

An independent, open-source line-of-sight and range calculator for hexagonal
tabletop games, by **[Dos Gordos Juegan](https://www.youtube.com/@DosGordosJuegan)**.
English and Spanish · desktop and mobile layouts · no account or backend.

Calculadora independiente y de código abierto de línea de visión y alcance para
juegos de mesa con hexágonos, de **Dos Gordos Juegan**. Interfaz en español e inglés,
con diseños para escritorio y móvil; sin cuentas ni servidor de aplicación.

**Public app / Aplicación pública — LIVE / DISPONIBLE:**
[https://dosgordosjuegan.github.io/gordoshex/](https://dosgordosjuegan.github.io/gordoshex/)

The v0.1.1 patch is prepared for review after user acceptance of the Android focus
fix in Chrome and DuckDuckGo. Publication requires approval of the release-preparation
PR and verification of its resulting main deployment. [Published releases](https://github.com/dosgordosjuegan/gordoshex/releases) ·
[v0.1.1 notes](docs/releases/v0.1.1.md) · [Android acceptance](docs/fixes/mobile-svg-focus.md).

El parche v0.1.1 está preparado para revisión tras la aceptación del usuario en
Chrome y DuckDuckGo para Android. La publicación requiere aprobar el PR de preparación
y verificar su despliegue en main. [Versiones publicadas](https://github.com/dosgordosjuegan/gordoshex/releases).

![GordosHex: public Memoir editor with separate range and physical LOS inspection / Editor público de Memoir con alcance y línea de visión física separados](docs/screenshots/m4-live-en-desktop.png)

Actual public-application capture from the verified deployment, not a local preview.
Captura real de la aplicación pública verificada, no de una vista previa local.
[Spanish desktop / Escritorio en español](docs/screenshots/m4-live-es-desktop.png) ·
[Mobile / Móvil](docs/screenshots/m4-live-es-mobile.png)

## English

GordosHex edits finite hex boards, traces exact center-to-center sightlines and
explains range and every relevant obstruction. Inspect exact contact intervals,
stacked elements and simultaneous events. The initial 13 × 9 staggered board is a
generic example, not a reproduction of the official Memoir battlefield.

### Quick start

1. Open the public app, or [run it locally](#local-development--desarrollo-local). Choose English/Español in the header.
2. Choose a generic contact policy or **Memoir '44 2025 · supported subset**. They
   retain separate working boards in the current session.
3. Generate a board, choose an editing mode and place obstacles or supported
   terrain, units and installations. Choose an observer; Memoir needs a supported
   unit in that cell.
4. Click/tap a target to inspect independent range and physical LOS. Drag to pan;
   use Fit board, +/− or the wheel to zoom. Touch drags do not paint accidentally.
   Home/End, Page Up/Down and Enter/Space operate the board without a mouse;
   arrows pan, Ctrl + arrows navigate axial neighbors, and Tab leaves the board.

**Boards are session-only. Refreshing or closing the page discards edited boards.
Only an explicit language preference is saved.** There is no import/export UI.

### Supported rules

Generic obstacles can be evaluated with three policies:

- **Interior only:** strict interior intersections block.
- **Interior + edge overlap:** interior and positive-length hexside overlap block.
- **Any contact:** also includes isolated vertex contacts.

Empty existing cells are transparent. Generic policies ignore endpoint obstacles
and shared-edge markers, report all matching stacked obstacles, and retain absent
cell contacts as transparent evidence. See the [full generic policies](docs/board-and-visibility.md).

**Memoir '44 refreshed 2025 — supported subset:**

- Terrain: Open, Forest, Hedgerow, Town, Church, Hill, River, Ocean, Beach, Bridge.
- Installations: Bunker, Hedgehog, Sandbags, Wire, Sea wall.
- Standard Infantry, Armor and Artillery; Allies and Axis.
- Accepted categorical 2025 elevation and endpoint exceptions; exact obstruction
  evidence. This does not model three-dimensional rays or legal deployment.

After applying the adapter's exemptions, eligible interior obstructions block.
Eligible boundary obstructions block when they occur on both sides anywhere along
the sightline; their intervals need not overlap. Applying this sided-obstruction
principle to **isolated vertices is a GordosHex modeling convention**, not an
official publisher ruling. Positive-length contact with an absent intermediate
cell invalidates Memoir LOS; an isolated absent vertex is ignored. These arbitrary-board
hole policies are also calculator conventions. See the
[supported rules and official sources](docs/rulesets/memoir44-refresh2025.md).

### Physical LOS, range and artillery

The inspector reports physical LOS and lattice range separately. Infantry and Armor
have intrinsic maximum range 3; standard Artillery has 6. A finite user cap can
reduce that maximum; **No additional range cap** does not mean unlimited weapon range.

Memoir's green check means range and LOS requirements are satisfied. In-range
Artillery with blocked physical LOS is green with an **A** annotation because of
its ordinary-attack LOS exemption. The inspector still reports the physical
obstructions, and the engine's `visible` boolean remains false. Out-of-range cells
are gray without a prominent exemption badge. Invalid/failed results are diagnostic.
**Neither green nor A certifies a legal attack.**

### Limits

- This is not exhaustive Memoir compatibility. Legacy rules, expansions, lakes,
  terrain variants, special units and scenario-specific overrides are unsupported.
- No movement, attack resolution, legal-attack assessment, scenario persistence,
  import/export UI, accounts, advertising, analytics or application backend.
- The browser admits at most 512 existing cells, with separate exact candidate
  limits. Large populated boards can take seconds. Progress/cancellation improve
  input opportunities, but individual queries and final rendering still pause.
- Two-finger pinch-to-zoom is not supported; use the +/− controls. This existing
  limitation is a [future enhancement](docs/backlog.md#b01--two-finger-pinch-to-zoom).
- Desktop/mobile layouts and modern Chromium, Firefox and Playwright WebKit are
  tested. The user accepted the focus fix, touch editing and panning on one Android
  phone in Chrome and DuckDuckGo; device/browser versions were not supplied. Broader
  physical-device and manual screen-reader coverage remain unverified; no formal
  accessibility-compliance claim is made. Zoom in for precise touch editing.

[Detailed user guide](docs/release-polish.md) · [Memoir editor guide](docs/memoir-editor.md)

## Español

GordosHex permite editar tableros finitos de hexágonos, trazar líneas exactas de
centro a centro y explicar el alcance y todas las obstrucciones relevantes.
La inspección muestra intervalos de contacto exactos, pilas de elementos y eventos
simultáneos. El tablero inicial genérico de 13 × 9 no reproduce el campo de batalla
oficial de Memoir.

### Inicio rápido

1. Abre la aplicación pública, o [ejecútala localmente](#local-development--desarrollo-local). Elige Español/English en el encabezado.
2. Selecciona una política genérica o **Memoir '44 2025 · subconjunto compatible**.
   Cada modo conserva su propio tablero durante la sesión.
3. Genera el tablero y elige un modo de edición para colocar obstáculos, terrenos,
   unidades e instalaciones compatibles. Elige un observador; en Memoir debe haber
   una unidad compatible en esa casilla.
4. Haz clic o toca un objetivo para inspeccionar el alcance y la línea de visión
   física por separado. Arrastra para desplazar y usa Ajustar tablero, +/− o la
   rueda para cambiar el zoom. Arrastrar con el dedo no pinta accidentalmente.
   Inicio/Fin, Re Pág/Av Pág e Intro/Espacio permiten usar el tablero sin ratón;
   las flechas desplazan, Ctrl + flechas recorre vecinos axiales y Tab sale del tablero.

**Los tableros solo duran durante la sesión. Recargar o cerrar la página descarta
los tableros editados. Solo se guarda la preferencia explícita de idioma.**
No hay interfaz de importación/exportación.

### Reglas compatibles

Los obstáculos genéricos tienen tres políticas:

- **Solo interior:** bloquean las intersecciones con el interior estricto.
- **Interior y contacto con lado:** también bloquea el contacto de longitud positiva con un lado.
- **Cualquier contacto:** incluye los contactos aislados con vértices.

Las casillas existentes vacías son transparentes. Las políticas genéricas ignoran
los obstáculos de los extremos y los marcadores de lado, muestran todos los
obstáculos apilados que corresponden y conservan los contactos con casillas ausentes
como evidencia transparente. [Políticas completas](docs/board-and-visibility.md).

**Memoir '44, edición renovada de 2025 — subconjunto compatible:**

- Terrenos: Campo abierto, Bosque, Setos, Pueblo, Iglesia, Colina, Río, Océano, Playa, Puente.
- Instalaciones: Búnker, Erizo antitanque, Sacos de arena, Alambre de púas, Malecón.
- Infantería, Blindados y Artillería estándar; Aliados y Eje.
- Excepciones de elevación categórica de 2025 y de los extremos, con evidencia
  exacta. No simula rayos tridimensionales ni valida despliegues legales.

Tras aplicar las exenciones del adaptador, las obstrucciones interiores aplicables
bloquean. Los contactos de borde aplicables bloquean si aparecen en ambos lados
de la línea, aunque sus intervalos no coincidan. Aplicar este principio a los
**vértices aislados es una convención de GordosHex**, no una resolución oficial de
la editorial. Un contacto de longitud positiva con una casilla intermedia ausente
invalida la línea de visión de Memoir; se ignora un único vértice ausente. Estas
políticas sobre huecos en tableros arbitrarios también son convenciones de la calculadora.
[Reglas compatibles y fuentes oficiales](docs/rulesets/memoir44-refresh2025.md).

### Línea de visión física, alcance y Artillería

La inspección separa línea de visión física y distancia de retícula. Infantería y
Blindados tienen alcance máximo propio de 3; Artillería estándar, de 6. Un límite
adicional puede reducirlo; **Sin límite adicional de alcance** no significa que el
arma tenga alcance infinito.

La marca verde de Memoir indica que se cumplen los requisitos de alcance y línea
de visión. La Artillería dentro de alcance puede aparecer en verde con **A** aunque
su línea de visión física esté bloqueada, por su exención para ataques ordinarios.
La inspección conserva las obstrucciones físicas y el booleano `visible` del motor
sigue siendo falso. Fuera de alcance se muestra gris sin una A destacada; los
resultados no válidos o fallidos conservan su estado de diagnóstico.
**Ni el verde ni la A certifican un ataque legal.**

### Limitaciones

- No hay compatibilidad exhaustiva con Memoir. No se admiten la edición anterior,
  expansiones, lagos, variantes de terreno, unidades especiales ni ajustes de escenario.
- No hay movimiento, resolución o validación legal de ataques, tableros guardados,
  interfaz de importación/exportación, cuentas, publicidad, analítica ni servidor de aplicación.
- El navegador admite hasta 512 casillas existentes, con límites independientes de
  candidatos exactos. Un tablero grande puede tardar segundos. Hay progreso y
  cancelación, pero una consulta individual o el renderizado final aún puede pausar la interfaz.
- No se admite el zoom con dos dedos; usa los controles +/−. Es una limitación
  existente y una [mejora futura](docs/backlog.md#b01--two-finger-pinch-to-zoom).
- Se prueban diseños de escritorio/móvil y Chromium, Firefox y Playwright WebKit
  modernos. El usuario aceptó la corrección de enfoque, la edición táctil y el
  desplazamiento en un teléfono Android con Chrome y DuckDuckGo; no proporcionó
  versiones del dispositivo o navegadores. No se han verificado otros dispositivos
  ni sesiones manuales con lectores de pantalla; no se afirma cumplimiento formal
  de accesibilidad. Acerca el zoom para editar con precisión.

[Guía de uso en español](docs/release-polish.md#instrucciones-rápidas-en-español) ·
[Guía del editor de Memoir](docs/memoir-editor.md)

## Local development / Desarrollo local

Pinned toolchain / Herramientas fijadas: **Node.js 22.13.1, npm 10.9.2**.

```sh
nvm use
npm ci
npm run dev -- --host 127.0.0.1
```

Open / Abre `http://127.0.0.1:5173` (or Vite's printed URL / o la dirección que indique Vite).

```sh
npm run check       # Types, unit/property/oracle tests, lint, formatting, libraries
npm run build:app   # Local production browser build / compilación local
npm run preview -- --port 4173
npx playwright install --with-deps chromium firefox webkit
npm run test:browser
```

`npm run build` preserves the standalone geometry/application ESM and declaration
builds in `dist/`; the browser uses `browser-dist/`. No runtime dependencies are
required by the standalone modules. Las bibliotecas independientes siguen
compilándose en `dist/`, separadas del navegador.

[Pages build, subpath checks and activation](docs/publication.md) ·
[Prepared v0.1.1 notes / Notas de v0.1.1 preparadas](docs/releases/v0.1.1.md) ·
[Contribute / Contribuir](CONTRIBUTING.md) ·
[Report a problem / Reportar un problema](https://github.com/dosgordosjuegan/gordoshex/issues/new/choose)

## Technical documentation / Documentación técnica

[Mathematical specification](docs/specification.md) · [Exact geometry](docs/geometry.md) ·
[Implementation/API](docs/implementation.md) · [Board and visibility API](docs/board-and-visibility.md) ·
[Testing](docs/testing.md) · [Application architecture](docs/interactive-app.md) ·
[Rules research and decisions](docs/rulesets/memoir44.md) · [Measured performance](docs/m3c-performance.md)

<details>
<summary>Development history / Historial de desarrollo</summary>

[M1](docs/m1-report.md) · [M2A](docs/m2a-report.md) · [M2B.2](docs/m2b2-report.md) ·
[M3A](docs/m3a-report.md) · [M3B](docs/m3b-report.md) · [M3C](docs/m3c-report.md) ·
[M4 publication evidence](docs/m4-report.md)

</details>

## License and independence / Licencia e independencia

[MIT](LICENSE). GordosHex is an independent project by Dos Gordos Juegan, with no
affiliation with or endorsement by Days of Wonder or Asmodee. Game names identify
ruleset compatibility only. No proprietary game artwork is included.

GordosHex es un proyecto independiente de Dos Gordos Juegan, sin afiliación ni
respaldo de Days of Wonder o Asmodee. Los nombres identifican la compatibilidad de
reglas; no se incluye arte propietario del juego. Código y gráficos originales
bajo licencia MIT.
