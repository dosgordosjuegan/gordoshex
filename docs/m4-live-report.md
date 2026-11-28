# M4 public deployment and live verification

**Public application:** <https://dosgordosjuegan.github.io/gordoshex/>.
**Application status:** deployed and live-verified on **2026-11-28**.
**Final v0.1.0 tag/GitHub release:** not created; documentation approval and its
resulting deployment verification remain required.

**Aplicación pública:** desplegada y verificada el **28 de noviembre de 2026**.
La etiqueta y versión finales todavía no se han creado. El PR de documentación
requiere aprobación antes de fusionarse y se debe verificar su despliegue resultante.

## Administrative preflight and authorized merge

The working tree was clean. Read-only GitHub CLI/API inspection confirmed:

- Pages exists, uses `build_type: workflow` (GitHub Actions), enforces HTTPS and
  has no custom domain. Its public URL is the requested repository subpath.
- The `github-pages` environment has custom deployment branch policies, with
  exactly one permitted branch: `main`. No pending environment approvals remained.
- Actions are enabled and the repository permits the official actions used here.
  The default workflow token remains read-only. The reviewed workflow explicitly
  scopes verification to contents/Pages read and deployment to Pages write/OIDC.
  Successful job logs confirm those effective permissions; no broad PAT is used.
- PR #9 retained the exact reviewed head
  `7db4a0f4cdf2cb65343f3d8508177f43a83084f3`, was mergeable and had two successful
  verification runs. The selected-actions API reports a 409 because all actions
  are already allowed; this is not an action-policy blocker.

Under the user's authorization, [PR #9](https://github.com/dosgordosjuegan/gordoshex/pull/9)
was merged, local main synchronized and `feature/public-release` cleaned up.
No administrative configuration or broader permission was changed by the agent.

## Deployed identity and artifact

- Main merge/deployed commit: **`2cb1b0c9d9debf571e7e4a33898be375877d1fa9`**.
- [Verified Pages deployment run 46183209812](https://github.com/dosgordosjuegan/gordoshex/actions/runs/46183209812):
  both `verify-build` and `deploy` succeeded.
- GitHub environment deployment **8134824376** identifies that exact main commit;
  its successful status is timestamped **2026-11-28 19:56:42 UTC** and links to the
  requested public URL.
- The independent main verification workflow also succeeded.

The `github-pages` artifact was downloaded from that successful run. Every served
file was fetched from the public HTTPS site and compared **byte-for-byte** with
that artifact: `index.html`, `favicon.svg`, `LICENSE`, JavaScript and CSS.
All five responses were HTTP 200 and matched. This binds the actual served files
as well as the GitHub deployment record to the verified workflow commit, rather
than relying on a page title or a locally built bundle. The public MIT file also
matches the repository's unchanged license.

The [machine-readable evidence](releases/v0.1.0-live-verification.json) retains
SHA-256 digests, exact file lengths, browser versions, timestamps and both initial
and targeted-recheck results. No application or ruleset code was changed to expose
an approximate or replacement result.

## Actual public browser verification

Checks ran against **the public URL**, with fresh browser contexts and session-only
edits. They did not use a local preview, route mocking or injected board state.

| Browser               | English | Spanish | Layouts and orientations                                 |
| --------------------- | ------- | ------- | -------------------------------------------------------- |
| Chromium 159.0.8154.6 | Passed  | Passed  | 1440×1000, 390×844, 360×740, 844×390; pointy and flat    |
| Firefox 159.0         | Passed  | Passed  | Same four sizes and both orientations                    |
| WebKit 27.2           | Passed  | Passed  | Same four sizes and both orientations; Spanish rechecked |

All six browser/language workflows verified:

- Direct directory and `index.html` navigation; successful production JavaScript,
  CSS and SVG favicon, correct project-prefixed asset paths and applied styles.
- The initial 117-cell board and all three generic policy selections; observer and
  target operations, adding an obstacle, complete two-obstacle evidence, the exact
  `[1/4, 3/4]` interval, automatic evaluation and independent out-of-range styling.
- EN/ES browser-preference selection, explicit switching without recalculation or
  camera changes, persisted language on reload and loss of session board edits.
  Only `gordoshex.language` appears in local storage.
- Memoir supported-subset selection; painting Hill, placing Bunker and Axis Armor
  on the same cell, retaining independent layers, then placing Allied Artillery
  at the observer. The inspector exposes the supported entities in both languages.
- The existing Forest at `(1,0)` blocks physical LOS from Artillery `(0,0)` to
  target `(2,0)`. That target is in range, green with A, while physical LOS remains
  blocked and `data-engine-visible` remains false. The localized inspector explains
  the exemption. Cap 1 makes it out of range, removes the prominent A and preserves
  the blocked physical LOS.
- Desktop, portrait and landscape layout at the sizes above, both orientations,
  no horizontal document overflow, mobile palette/board links and accessible
  inspection/control availability. Screenshots were also visually inspected.
- Exact repository and channel hrefs. The public repository API confirms visibility
  and Pages; the channel destination separately returned HTTP 200.
- No unexpected external runtime requests, browser page errors or failed browser
  resource responses in the successful workflows. All observed application
  requests remain under the public repository subpath.

Two additional Spanish touch-enabled contexts passed: actual touchscreen taps in
Chromium and WebKit each placed one obstacle. Chromium additionally exercised a
real DevTools touch sequence to drag the board without editing or recalculation.
Firefox touch emulation remains unsupported by Playwright and was not claimed.

### Transient network observations

The initial live pass had two 30-second network timeouts: WebKit Spanish's separate
JavaScript asset request and Chromium touch's initial page load. The affected
workflows were rerun unchanged and both passed; the successful cases were not
needlessly repeated. Independent HTTP checks returned 200 for the directory and
JavaScript (approximately 0.13 and 0.18 seconds in that observation). No timeout was
converted into an application verdict and no assertion or application behavior was
weakened. Both attempts are preserved in the evidence JSON. These observations do
not establish a latency guarantee or rule out future network outages.

## Live screenshots

Actual Chromium public-site captures from this verified commit:

- [English desktop](screenshots/m4-live-en-desktop.png).
- [Spanish desktop](screenshots/m4-live-es-desktop.png).
- [English mobile](screenshots/m4-live-en-mobile.png).
- [Spanish mobile](screenshots/m4-live-es-mobile.png).

Mobile screenshots use desktop-hosted browser emulation, not a physical phone.
The known requirement to zoom for precise editing on small screens remains.

## Retained checks and documentation follow-up

The deployed main workflow passed `npm ci`, strict type checking, **236 tests in
17 files**, ESLint, formatting, standalone library build and both browser builds.
The retained browser suite passed **61 tests**, with **2 explicit Firefox touch
skips**. The Pages EN/ES three-engine suite passed **18 tests** without skips.

The follow-up branch changes only public status documentation, live evidence and
screenshots. On that branch, `npm run check` passed again: 236 tests in 17 files,
strict types, lint, formatting and the standalone build. Documentation file links,
evidence structure and a clean diff were also verified. Browser/application code
and configuration are unchanged, so the successful deployed-build browser suites
and the actual live checks remain the relevant browser evidence. Existing
mathematical contracts, supported content and benchmark inputs are unchanged;
no new performance claim is made.

## Remaining release gate and limitations

There is no known Pages configuration or initial deployment blocker. The remaining
final-publication steps are deliberately separate:

1. Review and explicitly approve the documentation follow-up PR before merging it.
2. Synchronize main and verify that resulting Pages deployment and public files.
3. Only then create the final `v0.1.0` tag on the verified deployed main commit and
   publish the prepared bilingual release notes under the required authorization.

No tag or GitHub release is created in this task. Existing limitations remain:
supported-subset Memoir compatibility, explicit vertex/hole modeling conventions,
no legal-attack verdict or saved boards, synchronous single-query/render pauses,
unverified physical devices and manual screen-reader coverage, and no formal
accessibility-compliance claim. See [publication procedure](publication.md) and
[unpublished final release notes](releases/v0.1.0.md).
