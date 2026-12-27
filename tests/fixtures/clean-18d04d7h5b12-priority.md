# CLEAN-18D-04D7H5B12 — ayrıntılı öncelikli yorumlar

Base: Qmandan/Astro-Nova-Pro-Android, 5a974f35043d5c96c8462ac44d2462c3b7198791 (B11).
Only the interpretation API, presentation, and new regression registration are modified.
No astronomical ephemeris, longitude, dial, orb, formula, or midpoint calculation changes.

## Scope and provenance
- 10 original planet-specific interpretive lenses + 88 original MPC-keyed reflection topics, TR/EN.
- 880 distinct structured planet/minor pairs in each language. These are generated editorial readings, not 880 independently sourced or individually authored pair texts.
- Focal planet/minor combinations in live midpoint and picture results use the same API with an explicit component-level notice, never claiming a separately calculated contact.
- 45 existing curated planet pairs, 26 existing exact published axis references and all existing legacy and personal themes remain unchanged.
- 3 new individual astrological source paraphrases: Pholus and Nessus from Melanie Reinhart, [Chiron and the Centaurs](https://www.melaniereinhart.com/melanie/astrologyarticles/chiron-and-centaurs.php), sections Pholus and Nessus; Orcus from Susanne Riedel, as summarized by [Astrodienst Astrowiki — Orcus](https://www.astro.com/astrowiki/en/Orcus), Pluto's Brother: Orcus in the Underworld (2014).
- 13 separate mythological name-context records: 7, 8, 9, 14, 18, 19, 22, 23, 27, 30, 33, 62, 81. [Swiss Ephemeris 2.10.04](https://www.astro.com/swisseph-download/doc/swisseph.pdf), section 10 Appendix, pp. 97–99. These are name origins, NOT verified astrological interpretations.
- Sources accessed 2026-12-27. Astrological claims are symbolic traditions, not scientifically validated effects.

## Tests
New suite tests all 880 pairs in both languages and both selection directions, 16 classified source records, invalid and unsupported identities, live midpoint and picture integrations for all 88 minor bodies on 360/90/45/22.5 degree dials, source and built runtime library rendering, built API parity.
Old test files are unchanged. The new test is prepended to the regression runner.

## Apply in Termux
Apply only after B11. Extract package into repository root; run `npm run build:web` and `node scripts/run-regression.cjs`; inspect `head -15 regression-report.md`. Do not commit or proceed if any test failed. Verify GitHub Actions after pushing.
