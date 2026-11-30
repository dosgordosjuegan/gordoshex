# Mobile SVG focus correction

Status: **physical-device acceptance reported by the user on 2026-11-30 in
both Chrome and DuckDuckGo on the affected Android phone**. The oversized artifact
has disappeared; touch editing and panning work correctly. PR #11 was technically
reviewed and accepted at `e2514e7865f4db85fae82402175139f02cfab45c`, then merged
under the user's authorization.

The separate v0.1.1 release-preparation PR still requires review/approval before
merging. Tagging and publication follow verification of its deployed main commit.
See [v0.1.1 notes](../releases/v0.1.1.md) and [release procedure](../publication.md).

## Report and investigation

On a physical Android phone, the user observed an oversized persistent yellow/orange
shape with a white surrounding area after selecting/editing a hexagon in an apparent
DuckDuckGo browser. Chrome on the same phone instead showed a large ochre rectangle
matching the application's `#c37a1b` focus color. The shape persisted after release
and disappeared when focus moved outside the board. Phone model, Android version
and exact browser versions were not supplied with the acceptance report and remain
unknown; none are inferred from the emulation presets.

Three explanations were considered, in order:

1. A CSS focus outline is painted at the SVG display scale, producing a large
   screen-space frame rather than a small outline around one identity.
2. Replacing SVG nodes during rendering and restoring their logical focus preserves
   or triggers that outline after asynchronous evaluation.
3. Native touch highlighting independently contributes to the reported artifact.

The first explanation was reproduced in **desktop-hosted Android-style Chromium
emulation**. This is not a claim of physical Android or DuckDuckGo reproduction.

The relevant source chain is:

- `web/style.css` applies a global `:focus-visible` outline of `3px solid #c37a1b`
  with a 3px offset. The cell groups and shared-edge lines also match this rule.
- `web/interaction.ts` deliberately focuses a cell/edge on primary pointer down,
  before pointer capture and before a completed click/tap activates it.
- `web/main.ts` renders after editing and evaluation. `web/focus.ts` restores the
  focused coordinate/edge by exact identity when the old SVG node is replaced.
- Separate polygon and edge stroke rules already provide local focus indicators,
  including dashed keyboard `:focus-visible` treatment. The generic outline is
  additional paint, not the only focus indication.

A controlled probe typed in the coordinate field, tapped `(2,0)` in Add obstacle
mode and waited for evaluation. Chromium 159.0.8154.6 with the Pixel 7 preset
reported the focused group as `:focus-visible`, with `outline: 3px solid
rgb(195, 122, 27)` and `outline-offset: 3px`. Its intended polygon stroke remained
0.13 SVG units. The screenshot reproduced the oversized ochre rectangle.
Touch-enabled WebKit 27.2 also computed the same generic outline.

In Chromium, removing **only** the focused cell/edge outline removed the rectangle,
while the same identity stayed focused and its geometry-based indicator remained.
The native tap-highlight color stayed unchanged: Chromium reported
`rgba(51, 181, 229, 0.4)`, WebKit `rgba(0, 0, 0, 0.4)` in this probe. The focus/restore
chain explains why the frame can persist after the finger is lifted and return
across rendering. It does not establish which part of DuckDuckGo's rendering produces
the circular/white variant on the physical phone.

The regression also encountered the browser's `auto` outline in a touch-modality
path where the global `:focus-visible` rule did not supply a solid outline. Therefore
the correction is scoped to **focused** cell/edge identities, covering both sources
of generic outline paint without depending on a browser's modality heuristics.

## Small correction and boundaries

```css
#board [data-cell]:focus,
#board [data-edge]:focus {
  outline: none;
}
```

These are the only production changes, plus a rationale comment. The rule does not
match the SVG root or ordinary HTML controls. Dedicated cell polygon/edge strokes,
keyboard dashes, board-root outline, control outlines, selection and blocker symbols
remain in place. Focus is retained and continues to restore by identity.

Pointer handling, focus restoration, pointer capture/cancellation, native tap
highlighting, geometry, rulesets and evaluation contracts are untouched. No global
outline disabling, blanket blur, native highlight suppression or browser detection
is introduced. The controlled outline-only comparison provides no justification for
changing native tap highlighting or interactions in this fix.

## Evidence and regression coverage

Controlled before/after captures use the same focused identity and camera within
each emulated browser; only the outline override changes:

| Emulated engine | Before                                                             | Outline-only correction                                         |
| --------------- | ------------------------------------------------------------------ | --------------------------------------------------------------- |
| Chromium        | [Oversized frame](../screenshots/mobile-focus-chromium-before.png) | [Bounded focus](../screenshots/mobile-focus-chromium-after.png) |
| WebKit          | [Original focus](../screenshots/mobile-focus-webkit-before.png)    | [Bounded focus](../screenshots/mobile-focus-webkit-after.png)   |

`browser/svg-focus.spec.ts` adds seven checks per engine, run in Chromium and WebKit:

- Generic and Memoir modes, pointy and flat presentation, Fit / two zoom-ins / one
  zoom-out. Generic taps place repeated stacked obstacles; Memoir taps replace all
  three standard unit types and paint Hill, Forest and Town while retaining units.
- Focus/outline/stroke checks immediately after tapping and after evaluation, with
  screenshots at both points. The original cell node must be replaced, and focus
  must survive on its new logical identity. Every captured SVG focus event must
  compute `outline-style: none`.
- Inspection selection, transitions back to input controls, real shared-edge taps
  and unchanged native tap-highlight styling. Vertical SVG lines are tapped at
  their hit-tested screen midpoint because Playwright treats their zero-width
  geometry box as invisible; no forced click or synthetic focus substitutes for a tap.
- Keyboard Home/Page Down, axial-neighbor navigation, Enter activation, pan, Tab
  exit, root/control outlines and cell/edge stroke/dash indicators. Screenshots
  include keyboard cell and edge focus.
- Real Chromium DevTools touch drag and cancellation, capture/release, no accidental
  obstacle placement, then a successful single tap. WebKit verifies real touch taps
  and mouse-pointer drag/capture; its driver does not offer touch-move injection.

The first regression run against the original production CSS failed because the
focused SVG cell still had an outline. Test implementation then addressed two
harness limitations without weakening the contract: hit-testing zero-width lines
at their midpoint and retrying style assertions across asynchronously replaced DOM
nodes. The original app was not changed to accommodate either test limitation.

Corrected production-build captures additionally show [Memoir, flat orientation,
zoomed in after terrain placement and evaluation](../screenshots/mobile-focus-memoir-flat-zoomed.png)
and [keyboard shared-edge focus](../screenshots/mobile-focus-keyboard-edge.png).
WebKit captures show [generic flat, zoomed out after evaluation](../screenshots/mobile-focus-webkit-flat-zoomed-out.png)
and [Memoir pointy, after terrain placement and evaluation](../screenshots/mobile-focus-webkit-memoir-pointy.png).
These captures were visually inspected as well as checked through computed styles.

The coverage gap was focused SVG paint after touch plus render restoration:
earlier mobile tests covered layout and editing outcomes without excluding generic
SVG outlines. The new tests exercise that actual interaction/render seam. No
architecture change is needed to make it testable.

## Verification results

Pinned Node **22.13.1**, npm **10.9.2** and Playwright **1.65.1**:

- `npm ci` completed reproducibly with zero reported audit vulnerabilities.
- `npm run check` passed: **236 tests in 17 files**, strict core/web type checking,
  ESLint, formatting and standalone library build. All mathematical fixtures,
  properties and independent-oracle comparisons remain retained and passing.
- The complete browser matrix was run by engine: **Chromium 42 passed**,
  **Firefox 12 passed / 2 existing touch-emulation skips**, **WebKit 21 passed**.
  Total: **75 passed, 2 skipped**, including **14 new focus regressions**.
- Normal and `/gordoshex/` production builds passed. The **18 retained Pages smoke
  tests passed** across Chromium, Firefox and WebKit in English/Spanish, including
  asset loading, generic/Memoir workflows and independent artillery presentation.
  The ordinary relative-base browser build was restored afterward.

The initial combined browser command was externally terminated before completion,
without a failed assertion. Its orphaned owned preview was stopped. The complete
suite was then rerun in bounded per-engine commands with separate output directories;
no test was omitted or weakened. The first implementation of the new test harness
also needed the line-hit-testing and detached-node corrections described above.
Historical milestone screenshots regenerated by retained tests are restored;
new evidence images are kept separately.

WebKit uses the same isolated host-library prerequisites documented in the M3C
report; no application dependency or system package was changed. Chromium uses
Android-style Pixel 7 touch emulation; WebKit uses the iPhone 13 touch preset.
Neither is physical Android Chrome/DuckDuckGo verification. Computed styles and
emulation cannot certify the phone's GPU/WebView/browser-specific rendering.
There is no new performance claim; existing benchmark reports remain records of
their measured source snapshots.

## User-reported physical Android acceptance

On **2026-11-30**, the user confirmed that PR #11 passed technical review and
physical-device acceptance at the exact reviewed head above:

| Reported observation                                   | Chrome on the affected Android phone | DuckDuckGo on the affected Android phone |
| ------------------------------------------------------ | ------------------------------------ | ---------------------------------------- |
| Oversized yellow/orange focus artifact has disappeared | Confirmed by user                    | Confirmed by user                        |
| Touch editing works correctly                          | Confirmed by user                    | Confirmed by user                        |
| Panning works correctly                                | Confirmed by user                    | Confirmed by user                        |

This is the user's physical-device evidence, distinct from the automated emulation
and computed-style checks recorded above. The phone model, Android version, browser
versions, display settings and individual orientation/zoom/test-case breakdown were
not supplied. Do not present those details as independently measured or mark an
unreported detailed matrix as tested. The user's overall acceptance authorizes the
fix merge; broader device/browser coverage and manual screen-reader verification
remain outside this report.

The user also confirmed that **two-finger pinch-to-zoom remains unsupported**. This
is an existing limitation, not a regression. Use the existing +/− zoom controls;
[backlog B01](../backlog.md#b01--two-finger-pinch-to-zoom) records the future enhancement.
It is not implemented in v0.1.1. Pointer handling and native tap highlighting remain
unchanged by this patch.
