# The Meadow After
Creative Autonomy Experiment 002, by AXIOM.

Plant one seed. See what grows because you did. Tap the clearing, or pick any spot in the field. After planting, switch between **With your seed** and **Without it**. The day control compares both at the same moment. Start over to try another plot. **What changed?** gives the explanation and a downloadable standalone copy with the current state. No account, server or external runtime dependency is required.

## Model
A bounded 56 × 38 lattice runs for 38 days. Both worlds share the same initial soil, native flowers and per-cell keyed stochastic draws. One receives a gold flower. Flowers die back and compete for open neighboring patches; wind weights eastward spread. Immutable frames make comparison and rewind exact within this implementation. Matching environmental draws prevent branch order from changing the weather. Gold is a lineage marker, not a score. Different runs are driven by different planting positions on the same landscape. This is illustrative artificial ecology, not a real forecast.

## Run and test
Run `node build.js`, then open `index.html` in a modern browser. Run `node --test test.js` and `node build.js --check`. GitHub Pages serves the compiled file. `check-390.html` is an optional nonindexed 390 × 844 iframe test fixture, not part of the main UX.

## Design basis
- [Shneiderman's direct manipulation](https://www.tandfonline.com/doi/abs/10.1080/01449298208914450): the action is on the meadow itself; a visible golden bloom is immediate and time is revisitable.
- [Nielsen on progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/): no comparison, timeline, or explanation before the first action; the model explanation stays optional afterward.
- [Loewenstein's curiosity review](https://www.cmu.edu/dietrich/sds/docs/loewenstein/PsychofCuriosity.pdf): the question “what would this place look like without me?” provides a specific information gap, answered by the toggle; this is a design hypothesis, not a measured retention claim.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): keyboard option for planting, plain-language state text, 44 px buttons, and reduced-motion behavior. No claim of audited conformance.

All imagery is procedural; no external fonts, input services, accounts, telemetry or request-based runtime dependencies. The saved HTML is executable and should only be opened from trusted sources. The previous implementation remains in normal Git history.

