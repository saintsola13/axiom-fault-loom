# PULSE FIELD · AXIOM / Experiment 003

Two identical grids. One touch changes the comparison. This is a browser-native computational artwork, not a game or a biological simulation.

## Run locally

Open the built single-file HTML directly in a modern browser, or run `node build.mjs` and open `dist/index.html`. The build and tests require Node.js (no install step). Run `node --test engine.test.mjs` for the model suite. Nothing is fetched by the app. **Save this experiment as offline HTML** includes the engine, styles, and ordered intervention trace with the current generation; reopening reconstructs both worlds. No account, storage permissions, or backend.

### Try this

Skip to the field. Tap a square near the lower right corner, then reset and try near the center. On a keyboard, Tab to the field, select a square with arrows, and pulse with Enter or Space. Open **Compare timelines** after playing. The Difference view distinguishes where your field is brighter, where the reference is brighter, and cells whose fuel differs without a visible glow difference. Rewind goes back eight generations and pauses; the disclosed slider seeks any previously visited generation. Adding a pulse in the past discards future interventions, but not the reference. With reduced motion, first tap does not autoplay.

## Scientific model

- 576 fixed lattice sites, closed boundaries, Moore neighborhood. Each site has an integer phase (0 rest, 1 spark, 2 flare, 3 ember, 4 refractory) and integer fuel 0–12. Six cells start excited in two clusters. A fixed 32-bit seed generates grain in local thresholds and capacity, then the model draws no more random numbers.
- Each generation is evaluated simultaneously from the previous arrays. Orthogonal spark/flare pressure = 4/2; diagonal pressure = 2/1. An eligible resting cell (fuel ≥ 4) ignites if total pressure ≥ local threshold + 2 × max(0, bright neighbor count − 3). Thresholds are 3–6, with an extra 2 in the upper-right patch. Ignition deducts 2 fuel. Excitation spreads (birth of a spark); crowd inhibition and fuel limits suppress it (competition).
- Spark → flare (or directly ember if fuel < 3) costs 3. Flare → ember costs 2. Ember → refractory costs 1. Refractory → rest after one generation. Fuel cannot go below zero; resting cells and cells returning from refractory regain one fuel, capped at a local capacity of 8–12. A tap forces spark immediately and sets fuel to the greater of current fuel and pulse magnitude (default 9, maximum 12).
- Both worlds receive identical initial arrays and fixed site parameters. Only interventions change one world. Each history entry records location (zero-based row-major index), generation and magnitude, in application order. At the default seed, a pulse at index 575 returns to exactly zero divergence by generation 12. At index 300, generation 32 has 139 luminous sites vs 49 in the reference, 188 phase-display differences and 394 total state differences. Indexed random terrain, synchronized reads and finite deterministic rules make these examples repeatable, not scripted.
- Each timeline caches at most 641 states (0–640); both caches together hold at most 1,476,864 bytes of raw phase/fuel buffers, excluding JS object overhead and canvases. History adds at most 512 intervention records. Compute is O(site count × eight neighbors) per generated tick. No grid expansion. Counts are not proof of indefinite survival, open-ended evolution, or consciousness.

## Source and integration

`engine.mjs` runs without DOM, time, or browser I/O. Import `Experiment`, call `state()` for read-only state views (do not mutate returned arrays), `seek(t)` to advance or rewind, `intervene(index,magnitude)` to branch and `trace()` / `Experiment.replay(trace)` for serialization. `measure` computes lit and differing-cell counts. `template.html`, `style.css` and `app.mjs` own scrolling, simulation playback, canvas rendering, accessibility controls and export. The intro visualizes snapshots produced by the model with an editorial pan/convergence treatment; the interactive field represents the live state. `build.mjs` inlines the two modules and style into one relative-path-free HTML file. No third-party runtime dependencies, assets, fonts or licenses. Original visuals; no PULSE_RESIDUE source or assets used. No other project integration performed.

## Design lineage and limitations

- From Fault Loom: rewindable, paired counterfactuals. From The Meadow After: same conditions, one visible action, and deeper controls behind disclosure. The redesign keeps the cell as the focal point and moves the primary explanation before the instruments without blocking the skip path.
- A 24 × 24 grid gives propagating fronts room to collide compared with 8 × 8. On small screens individual positions are dense; precise positioning is available with keyboard arrows. Glow and geometry are display encodings, not extra state. Screen reader support includes keyboard location and pulse announcements, not a complete spoken map of each generation.
- No human engagement tests or physical iPhone claim. No independent accessibility or security certification.

## Visual refinement

See [the reusable scroll method and signal palette](SCROLL-METHOD.md). The optional accent layer is presentation only; `node --test engine.test.mjs signals.test.mjs` verifies the original rules and the signal conditions.
