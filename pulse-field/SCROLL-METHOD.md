# Pulse Field: reusable scroll-driven introduction

For ARCHITECT. This is a description of the isolated experiment and a pattern for future ROOT-approved work, not authorization to modify another project.

## Structure and progression

- Put the narrative in ordinary semantic `article` elements. Pulse Field overlays them and a decorative canvas in the same CSS Grid area. The canvas sits in a `position: sticky; top: 0` container sized to `100svh`. The text remains in normal document flow, so wheel, touch, keyboard scrolling, and anchors keep their normal behavior. The canvas is hidden from assistive technology and never consumes pointer input.
- Size chapters to roughly one viewport (`88svh`, or `92svh` on narrow screens, with full-height opening and finale). Narrative order: visual premise → local rule → counterfactual → qualified outcomes → invitation. A link for skipping is available before the opening text. Skip and replay scroll within the same document and transfer focus to the destination heading.
- In `drawCinema()`, measure each chapter's bounding box against a line 52% down the viewport. The chapter whose center is nearest supplies the scene. Its signed offset drives subtle displacement. Use a passive scroll listener and coalesce work into one animation frame. CSS consumes `--fade` to dissolve departing text; no scroll event is canceled.
- `shots` holds five precomputed model states in presentation memory. The author can choose which snapshots support the story. They do not record the visitor's actions. Sparse opening markers, decorative placement, masks, and interpolated geometry are editorial devices; the interactive canvas below reads live arrays instead.

## Background, sequence, and handoff

- Paint a radial gradient on the sticky canvas, localized behind the scene, rather than recoloring the page. Use a horizontal mask on desktop to protect the text column and a vertical mask on mobile to protect the lower text. A consistent black endpoint lets backgrounds meet without a visible edge.
- Fade selected intro accents with the distance from each chapter center. The blue opening marker is editorial. The divergence and high-fuel examples in later frames come from precomputed model states, not the visitor's timeline. The finale stays monochrome.
- In the finale, derive a convergence fraction from its scroll offset and interpolate scattered squares toward the origin grid. Below it, the live canvas resolves into its own exact lattice as it enters the viewport. Keep both layers in the same document: no video, reload, scroll trap, or cloned live state. Direct skip renders a fully resolved grid.
- Stop drawing the cinema once it is outside the active intro. Resize canvas buffers from their CSS dimensions and cap device pixel ratio at 2. Below 641 px, move the graphic above the text and keep the field square. At the live field, the neutral canvas retains the original controls. The new pointer-transparent overlay clears and paints at most four marks; only its brief ramp needs extra frames.

## Reduced motion and integration

- Respect `prefers-reduced-motion` plus the in-page override. Reduced mode uses direct navigation, readable static chapters, no scroll-driven text dissolve/interpolation, no accent ramps or accent bloom, and no first-tap autoplay. Intentional playback remains available. Keep all meaning in text and geometry as well as color.
- Component boundaries: `template.html` is the semantic shell; `style.css` defines the scroll layers and responsive geometry; `app.mjs` maps scroll position to editorial scenes and binds accessible controls; `signals.mjs` is a pure presentation mapper; `engine.mjs` owns state. Keep simulation arrays read-only in render code. The standalone build packages a canonical template, not a clone of the browser DOM.
- Reuse checklist: adapt the text and snapshots; verify normal wheel and touch-width navigation, skip and replay focus, reduced motion, fallback readability, overflow, and the boundary between editorial scenes and live output. Compare against real phone hardware before claiming device verification.

## Signal palette (presentation only)

| Accent | Existing condition | Non-color cue |
| --- | --- | --- |
| Electric blue `#00A8FF` | Most recent recorded pulse at the displayed generation, if the cell is still a spark; opacity reflects logged magnitude | Center square |
| Hot magenta `#FF00A8` | Up to two selected sparks brighter than their same-coordinate reference state; opacity reflects local fuel | Two corner ticks; the Difference view still shows its original patterns for other differences |
| Acid yellow `#FFE600` | One selected bright spark with stored fuel ≥9; highest fuel wins and row-major position breaks ties | Center dash |
| Electric violet `#8B5CFF` | Reserved, not rendered; no additional state warranted | None |

The browser highlights at most four cells out of 576 in the live field, using fixed priority and at least three cells of spacing. White/grayscale remains the default. The reference view stays monochrome. Accents ramp in over 130 ms (immediate under reduced motion) and are removed when the corresponding state is no longer shown. There are no ambient accent draws, no extra random numbers, and no additions to the model or trace.
