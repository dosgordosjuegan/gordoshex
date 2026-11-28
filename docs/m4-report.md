# M4 v0.1.0 publication preparation

Historical preparation report for PR #9, before administrator activation and
deployment. For current public status and the remaining final-release gate, see
[the subsequent live deployment report](m4-live-report.md).

PR #8 was verified at reviewed head
`5f7335abbe1dc96f84bc86d6f4fcae168f903ea3`, with both CI runs successful, and merged
under this task's authorization. Local main was synchronized, the merged branch
cleaned up, and `feature/public-release` created. The new publication PR must remain
open for review; no final release/tag or feature-branch deployment is authorized.

## Prepared changes

- A main-only, repository-guarded Pages workflow verifies the exact source and
  artifact before upload/deploy, using pinned Node 22.13.1, npm 10.9.2 and `npm ci`.
  Official Pages actions are pinned to inspected commits, with job-scoped read,
  Pages-write and OIDC permissions. Environment/main restrictions are documented.
- Production Pages builds pass the explicit `/gordoshex/` Vite CLI base. Vite's
  ordinary `./` configuration and local commands are unchanged. The artifact
  includes the original MIT license, favicon, styles and JavaScript; standalone
  geometry/application libraries stay separate in `dist/`.
- A strict local static-hosting simulation and bilingual three-engine Pages smoke
  suite verify project-prefixed asset paths without a root/SPA fallback, direct
  navigation, generic/Memoir workflows, range/artillery behavior, language and links.
  PR verification runs these checks without deployment permissions or actions.
- README now prioritizes users in English and Spanish, includes an actual local
  application screenshot, and marks the public URL explicitly pending. It explains
  supported policies/content, vertex/hole conventions, physical LOS versus range
  and artillery, limitations and loss of edited boards on refresh.
- Concise issue forms cover bugs, official-source rule corrections and feature
  suggestions without requesting personal data. CONTRIBUTING documents the
  specification-driven branch/review/test workflow in both languages.
- Bilingual [draft v0.1.0 notes](releases/v0.1.0.md) are prepared in the repository.
  Package/lock versions were already 0.1.0 and are preserved. The license remains MIT.

There are no application, mathematical, ruleset or runtime dependency changes.
No tracking, advertising, analytics, registration or backend is introduced.
The Node static host is a local verification tool, not a deployed service.

## Verification evidence

Verified with Node **22.13.1** and npm **10.9.2**:

- `npm ci`: reproducible installation; audit reported zero vulnerabilities.
- `npm run check`: **236 tests in 17 files passed**, including retained exact
  fixtures, deterministic properties and the independent oracle. Strict core/web
  types, ESLint, Prettier and the standalone library build passed.
- Ordinary production build and retained browser matrix: **61 passed, 2 skipped**
  (the existing explicit Firefox touch-emulation exclusions); all 63 tests retained.
- `/gordoshex/` production build plus MIT copy: **18/18 Pages browser checks
  passed**, covering English/Spanish in Chromium, Firefox and WebKit with no skips.
  Direct/subpath navigation, literal asset paths, successful JS/CSS/favicon/license
  loading, exact v0.1.0 manifest versions, generic/Memoir workflows, language
  persistence and absence of unexpected external runtime requests were verified.
- The ordinary production build was restored successfully after Pages checks;
  local relative-base preview remains available. The JavaScript/CSS bundle names
  are unchanged between the normal and Pages builds; the HTML asset prefix differs.
- An isolated actual Vite development server on port 4177 passed a Chromium smoke
  check for the initial generic board, English-to-Spanish switching and Memoir
  selection/evaluation. It was stopped without disturbing the existing dev server.
- actionlint **1.7.12**, installed from its checksum-verified official release,
  accepted both workflows. All issue YAML parsed; field types, labels and unique
  IDs were checked, with required reproduction/source information reviewed.
- New/updated documentation's relative file links exist. The repository is public,
  and the exact channel destination returned HTTP 200 with the expected title.

Browser engines use the retained Playwright 1.65.1 installations: Chromium
159.0.8154.6, Firefox 159.0 and WebKit 27.2. This host uses the same isolated
`/tmp` WebKit libraries documented in [M3C](m3c-report.md); no system or application
dependency was changed. CI installs native prerequisites with Playwright's normal
`install --with-deps` command. Physical devices remain unverified.

Two overlapping local browser runners initially collided in Playwright's shared
trace directory (`ENOENT` on context close). Both were stopped and the full browser
verification restarted sequentially with fresh owned preview servers. No test was
weakened and no application fix was needed.

All five retained benchmark source fingerprints match the current files exactly;
M4 does not alter their measured production/configuration inputs or make a new
performance claim. The Pages base is a separate build invocation, not a changed
Vite configuration or application behavior.

## Activation and remaining blockers

Proposed URL, **pending deployment verification**:
<https://dosgordosjuegan.github.io/gordoshex/>.

Read-only inspection on 2026-11-28 showed public repository visibility,
`has_pages: false` and a Pages API 404. No remote settings were changed. Repository
and channel destinations are retained exactly; the repository API is available and
the channel URL returned HTTP 200. App smoke tests do not load either external site
as a runtime dependency.

Before publication: approve and merge this PR, enable Pages with GitHub Actions as
its source, restrict the `github-pages` environment to main, allow the documented
minimal official-action permissions, then verify the deployed main artifact and
public workflows. Only after live verification may the pending README state be
updated and the separately authorized final tag/GitHub release created.

See the [deployment workflow, administrator steps and live checklist](publication.md).
Local previews and successful CI do not establish that the public application is
available. There is no change to the accepted supported-content, performance,
physical-device or manual accessibility limitations.
