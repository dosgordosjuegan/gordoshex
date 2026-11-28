# Publishing GordosHex v0.1.0

**Status: prepared for review; public deployment is pending and unverified.**
Proposed URL: <https://dosgordosjuegan.github.io/gordoshex/>.
This document does not authorize merging the publication PR, changing repository
settings, creating the final tag or publishing a GitHub release.

**Estado: preparado para revisión; despliegue público pendiente y sin verificar.**
La aprobación de este PR y la verificación del sitio deben preceder a la etiqueta
y versión finales. Las instrucciones de administración aparecen más abajo.

## Build and verification

Vite's normal configuration remains `base: './'`. Local development and root preview
are unchanged. Pages uses Vite's explicit project base **only for its production
artifact**, through the existing build command:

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

`npm run check` includes strict types, all unit/property/oracle tests, lint,
formatting and the standalone geometry/application build. `dist/` remains separate
from the browser's `browser-dist/`; neither tests nor libraries are uploaded as a
website. `package.json` and both root package-lock version fields remain **0.1.0**.
`private: true` prevents accidental npm publication; the repository is public and
MIT-licensed. The original MIT license is copied unchanged into the Pages artifact.

The Pages smoke suite uses `scripts/serve-pages.mjs`, a **verification-only** Node
static host on `127.0.0.1:4175`. It serves `browser-dist/` at `/gordoshex/`, rejects
root-path and missing-asset requests, and has no SPA fallback. It is not shipped or
required as a production backend. Chromium, Firefox and WebKit verify both languages,
direct navigation to the directory and `index.html`, literal project-prefixed
JS/CSS/favicon references, successful asset/license responses, styles, generic
editing/range, Memoir artillery presentation, language persistence, project links
and the absence of unexpected external runtime requests.

For manual inspection, leave the static server running:

```sh
node scripts/serve-pages.mjs
```

Open `http://127.0.0.1:4175/gordoshex/`. Stop it with Ctrl+C. To restore the ordinary
root production preview after testing Pages:

```sh
npm run build:app
npm run preview -- --port 4173
```

The application is static and does not need a Node server on GitHub Pages.
There are no accounts, analytics, advertising, trackers or application backend.
The channel/repository links are ordinary external links, not startup dependencies.

## Workflow and permissions

[`.github/workflows/pages.yml`](../.github/workflows/pages.yml) runs on pushes to
`main` and permits a manual dispatch. **Both jobs additionally require the exact
repository `dosgordosjuegan/gordoshex` and `refs/heads/main`.** A manual dispatch
selecting a development branch cannot deploy it. There is no PR deployment or
`pull_request_target` trigger.

1. `verify-build` checks out the triggering main commit with credential persistence
   disabled. It uses `.nvmrc` (**Node 22.13.1**), installs **npm 10.9.2**, runs
   `npm ci`, all quality checks, the ordinary production build and retained browser
   matrix. It then builds `/gordoshex/`, copies MIT, and tests that exact artifact
   on the strict static host.
2. Only after verification, `configure-pages` reads the existing site configuration.
   `enablement: false` is explicit: the workflow does not enable Pages or silently
   change administrator settings. The verified `browser-dist/` is uploaded once
   as `github-pages`; no later build replaces it.
3. `deploy` depends on successful `verify-build` and deploys that same workflow
   run's artifact into the `github-pages` environment. The environment URL is the
   official deployment action's `page_url`. A concurrency group serializes active
   Pages runs without canceling an active deployment.

Permissions are scoped by job:

| Scope            | Permissions                       | Reason                                                       |
| ---------------- | --------------------------------- | ------------------------------------------------------------ |
| Workflow/default | `contents: read`                  | Checkout; no repository write                                |
| Verification     | `contents: read`, `pages: read`   | Build/test and read pre-enabled Pages metadata               |
| Deployment       | `pages: write`, `id-token: write` | Pages deployment and OIDC only; no checkout or content write |

Official GitHub actions are pinned to inspected release commits:

| Action                          | Release | Commit                                     |
| ------------------------------- | ------- | ------------------------------------------ |
| `actions/configure-pages`       | v6.0.0  | `45bfe0192ca1faeb007ade9deae92b16b8254a0d` |
| `actions/upload-pages-artifact` | v5.0.0  | `fc324d3547104276b827a68afc52ff2a11cc49c9` |
| `actions/deploy-pages`          | v5.0.1  | `368f82528645a54fb793d4d04e342629a3f51346` |

Checkout/setup-node retain the existing verified v4 actions. The Pages JavaScript
actions use their own Node 24 action runtime on the hosted runner; this does not
change the pinned Node 22.13.1 application build. No PAT or custom deployment secret
is required. Configure-pages does not receive an administrator token.

The ordinary [verification workflow](../.github/workflows/check.yml) also builds and
checks the Pages artifact on development branches and PRs, **without Pages write or
OIDC permissions and without upload/deploy actions**. The main-only Pages workflow
repeats verification intentionally so its deployment never relies on a separate
run, a branch name alone, or an artifact from an unreviewed workflow.

References: [Vite project-site base paths](https://vite.dev/guide/static-deploy.html#github-pages),
[GitHub custom Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages),
and the official action repositories linked by their workflow `uses` entries.
Action inputs/releases were inspected on 2026-11-28; defaults are not substituted
for the application's pinned toolchain.

## Administrator activation checklist

Read-only repository inspection on **2026-11-28** confirmed a public repository,
`has_pages: false` and no configured Pages site (Pages API 404). No repository
settings were changed as part of preparing this PR.

After reviewing the concrete configuration, an administrator must:

1. Open **Settings → Pages → Build and deployment → Source → GitHub Actions**.
   Do not select a legacy branch/folder publishing source. Leave the custom domain
   unset for the requested `dosgordosjuegan.github.io/gordoshex/` address.
2. Allow the official actions used by the workflows under **Settings → Actions**.
   The runner must support their action runtimes. The job-scoped `GITHUB_TOKEN`
   permissions above must be permitted; do not add a broad PAT or content-write grant.
3. Create/review **Settings → Environments → github-pages**. Restrict deployment
   branches to **main only**. If environment reviewers or other protection rules
   are enabled, approve the main deployment through that process.
4. Approve the publication PR's exact reviewed head, then merge it. A push to main
   triggers verified deployment. If Pages is activated after an earlier run failed
   at configuration, dispatch **Verified Pages deployment** with ref **main** or
   rerun the approved main workflow; never select a feature ref.
5. Inspect the successful workflow/environment URL, deployment commit and the live
   application. Complete the live checklist below before announcing availability.

If Pages remains disabled, verification can pass while the configuration/deployment
stage correctly fails. Administrator setup and approval remain publication blockers;
local tests do not prove that the public URL is live.

### Lista de activación administrativa

1. En **Settings → Pages**, elige **GitHub Actions** como origen de publicación.
   No uses una rama/carpeta heredada ni un dominio personalizado para esta dirección.
2. Permite las acciones oficiales y los permisos mínimos por trabajo indicados arriba.
   No añadas un token personal amplio ni permisos de escritura sobre contenido.
3. En **Environments → github-pages**, permite desplegar solo desde **main** y
   aplica las revisiones de entorno que correspondan.
4. Aprueba el commit exacto del PR de publicación antes de fusionarlo. El despliegue
   automático verifica y publica desde main. Si se activa Pages después de un fallo,
   ejecuta de nuevo el flujo aprobado en **main**, nunca desde una rama de desarrollo.
5. Verifica la dirección pública y el commit desplegado antes de anunciar la versión.

## Live verification and final release gate

After the approved main deployment:

- Open <https://dosgordosjuegan.github.io/gordoshex/> directly in a fresh session;
  confirm successful JS/CSS/favicon loading, no console/resource failures and no
  unexpected external startup requests. Check the published MIT file as well.
- Exercise a generic policy, observer/target editing, all three generic selections,
  range and exact blocker inspection. Switch EN/ES and reload to confirm language-only
  persistence and the documented loss of edited session boards.
- Exercise Memoir: a supported observer, terrain/unit editing, blocked physical LOS,
  an in-range artillery exemption and an out-of-range target. No result is an attack verdict.
- Inspect representative desktop/mobile layouts and the channel/repository links.
  Confirm the deployment run and served asset paths correspond to the reviewed main commit.

Only then update the README/notes' pending status and request/execute the separately
authorized final `v0.1.0` tag and GitHub release using
[the prepared bilingual notes](releases/v0.1.0.md). This PR preparation creates
**neither a final tag nor a published release**. The final tag must identify a main commit whose deployment
has been verified. If a follow-up README/notes commit triggers another deployment,
verify that deployment before tagging that commit. Do not change the notes to claim
live verification based on a local preview or a green build alone.

Tras el despliegue aprobado, comprueba carga de recursos, ambos idiomas, reglas
genéricas, Memoir y Artillería, límites de alcance, enlaces y diseños de escritorio/móvil.
Confirma el commit publicado. Solo después se actualiza el estado pendiente y se
crean, con autorización, la etiqueta y versión finales. Una prueba local no acredita
que el sitio público esté desplegado.
