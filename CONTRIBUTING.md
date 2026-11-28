# Contributing / Contribuir

Thank you for helping GordosHex. Use the [issue chooser](https://github.com/dosgordosjuegan/gordoshex/issues/new/choose)
for bugs, rule corrections or focused suggestions. Screenshots and exact axial
coordinates help; do not include personal information. Rule corrections need the
edition, official source URL/page, complete board configuration and expected versus
observed physical LOS/range behavior. Community discussions can identify questions,
but do not replace official sources or approved modeling decisions.

Gracias por contribuir. Usa las plantillas para errores, correcciones de reglas o
mejoras concretas. Ayudan las capturas y coordenadas axiales exactas; no incluyas
información personal. Para corregir reglas, indica edición, fuente oficial con
página, tablero completo y resultado esperado frente al observado, separando línea
de visión física y alcance. Una discusión comunitaria no sustituye las fuentes
oficiales ni las convenciones aprobadas.

## Specification-driven workflow / Flujo basado en especificaciones

- Follow [AGENTS.md](AGENTS.md). Work on a development branch from synchronized
  `main`, and open a focused PR. Maintainers review before merging.
- The approved [specification](docs/specification.md), [geometry](docs/geometry.md),
  [testing contracts](docs/testing.md) and [Memoir adapter](docs/rulesets/memoir44-refresh2025.md)
  are authoritative. Report substantive contradictions/ambiguities before changing
  behavior; new game content or scope needs approval.
- Keep geometry independent of games, localization and presentation. Preserve exact
  arithmetic, immutable boards, independent LOS/range and complete evidence.
  Never weaken fixtures or introduce tolerances just to make tests pass.
- Add meaningful regressions for changed behavior. Geometry changes require the
  independent oracle/property/bounded checks; interface changes require appropriate
  browser, language and accessibility verification. Keep dependencies minimal and
  include only original/licensed assets. Translate new user-facing keys in both languages.

Sigue AGENTS.md: sincroniza `main`, crea una rama y presenta un PR concreto para
revisión. Respeta las especificaciones; comunica contradicciones antes de cambiar
semánticas y solicita aprobación para ampliar contenido. Mantén separadas geometría,
reglas y presentación. No debilites pruebas ni añadas tolerancias para hacerlas pasar.
Añade regresiones pertinentes y recursos en ambos idiomas; usa solo material original
o con licencia adecuada.

## Verify / Verificar

Use Node 22.13.1 / npm 10.9.2 and the lockfile:

```sh
nvm use
npm ci
npm run check
npm run build:app
npx playwright install --with-deps chromium firefox webkit
npm run test:browser
npm run build:app -- --base=/gordoshex/
cp LICENSE browser-dist/LICENSE
npx playwright test --config playwright.pages.config.ts
```

The final command uses a strict local static host; it must not rely on root-path
or SPA fallbacks. Restore `npm run build:app` for the ordinary root preview.
Standalone libraries remain covered by `npm run check` / `npm run build`.
If measured production/configuration changes, follow AGENTS.md and retain relevant
benchmark raw samples, source identities and exact complete-work checksums.

El último comando verifica `/gordoshex/` con un servidor estático local estricto.
Para volver a la vista previa normal, ejecuta `npm run build:app`. Las bibliotecas
independientes siguen verificándose por separado. Si cambian fuentes/configuración
medidas, conserva las mediciones y sumas exactas de trabajo completo según AGENTS.md.

PR descriptions should state the problem, resulting behavior, verification,
specification deviations and remaining risks. Merge only after approval. Production Pages deployment is restricted to verified
main; development branches cannot deploy. A release tag/GitHub release is a separate publication
step after the deployment PR is approved and the live application is verified.

Describe en el PR el problema, comportamiento final, pruebas, desviaciones y riesgos.
No fusiones sin aprobación. Pages solo publica main verificado, nunca ramas de desarrollo. La etiqueta y versión
finales solo se publican después de aprobar el PR de despliegue y verificar el sitio.

Contributions are made under the project's [MIT license](LICENSE). / Las
contribuciones se realizan bajo la licencia MIT del proyecto.
