# Mobile SVG focus correction

Status: proposed fix for review. **Physical Android acceptance is pending in both
Chrome and DuckDuckGo.** Do not merge, deploy or tag v0.1.1 before that acceptance.
This branch does not change the published v0.1.0 application or its version.

## Report and investigation

On a physical Android phone, the user observed an oversized persistent yellow/orange
shape with a white surrounding area after selecting/editing a hexagon in an apparent
DuckDuckGo browser. Chrome on the same phone instead showed a large ochre rectangle
matching the application's `#c37a1b` focus color. The shape persisted after release
and disappeared when focus moved outside the board. Exact phone, Android and browser
versions remain to be recorded during physical acceptance.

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

## Required physical Android acceptance before merge

Use **both Chrome and DuckDuckGo on the affected Android phone**. Record phone model,
Android version, full browser/app version, browser zoom/font settings and the exact PR
head. All rows below are currently **NOT RUN** on physical hardware.

The unmerged branch can be tested over the local network without publishing it:

```sh
git fetch origin
git switch fix/mobile-svg-focus
nvm use
npm ci
npm run dev -- --host 0.0.0.0
```

On the same trusted local network, open Vite's printed network address on the phone.
If the computer's firewall blocks it, allow the chosen local development port for
that network. This is local development, not a Pages deployment. Stop Vite afterward.

| Physical acceptance                                                          | Chrome Android | DuckDuckGo Android |
| ---------------------------------------------------------------------------- | -------------- | ------------------ |
| Generic and Memoir, both orientations, Fit / zoom in / zoom out              | NOT RUN        | NOT RUN            |
| Repeated select/edit taps; no huge rectangle/disk/white region after release | NOT RUN        | NOT RUN            |
| No artifact reappears after pending evaluation finishes                      | NOT RUN        | NOT RUN            |
| Generic obstacle stacking and shared-edge selection                          | NOT RUN        | NOT RUN            |
| Unit placement/replacement and terrain replacement preserve other layers     | NOT RUN        | NOT RUN            |
| Drag from occupied/frontier cells pans without editing; next tap works       | NOT RUN        | NOT RUN            |
| Focus moves to a control and back; cell/edge indicators stay local           | NOT RUN        | NOT RUN            |

Capture the corrected focused board immediately after activation and after the
batch completes, at representative zooms. With Android remote inspection where
available, inspect the actually focused SVG identity: `outline-style` should be
`none`, its polygon/edge stroke should remain visible, and normal controls/root
should retain their keyboard focus outline. Record remaining differences rather
than assuming desktop emulation establishes physical acceptance.

Review and acceptance in both Android browsers are the release gate. No merge, deployment,
version bump or v0.1.1 tag is performed by this task.
