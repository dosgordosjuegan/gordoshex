# GordosHex backlog

## B01 — Two-finger pinch-to-zoom

**Status:** deferred future enhancement; not part of v0.1.1.

On 2026-11-30, the user confirmed that two-finger pinch-to-zoom remains unsupported
on the affected Android phone. This is an existing limitation, not a regression
from the SVG focus fix. Current zoom alternatives are the +/− controls, mouse wheel
and keyboard shortcuts; one-finger dragging pans.

A future scoped change may add camera zoom from a two-finger gesture. It must preserve
safe one-finger editing/panning, pointer capture/cancellation, keyboard access and
exact cell/edge identity. Camera changes must not alter board state, trigger
mathematical recalculation or change geometry/ruleset decisions. It needs separate
review and emulated plus physical touch acceptance. No implementation or delivery
date is approved by this backlog entry.

**Español:** el zoom con dos dedos es una mejora futura, fuera de v0.1.1. La falta
de soporte ya existía; no es una regresión. Usa +/− para acercar/alejar y arrastra
con un dedo para desplazar. Una implementación futura debe conservar la edición
segura, el acceso por teclado y los resultados matemáticos, con revisión y pruebas
táctiles propias.
