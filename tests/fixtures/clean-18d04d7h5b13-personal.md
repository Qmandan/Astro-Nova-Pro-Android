# CLEAN-18D-04D7H5B13 — personal comment library

Base: Qmandan/Astro-Nova-Pro-Android commit 5f9995da940e726edcd9fbbf9b862698c4b24034 (B12; GitHub Actions #172 successful).
Personal comments use persistent semantic IDs, not display names, chart position, dialect or dial.

- Independent repository: src/api/personal-comment-library.mjs with an injected synchronous storage port. No astronomy, HTML or native dependency. Uses existing profile storage adapter (browser localStorage for this separate key).
- 162 selectable targets: 10 primary planets, 88 original minor-body targets, plus personal points, hypothetical bodies, sensitive points, lots, house cusps and mirror points.
- Pair and midpoint IDs are separate; picture IDs use existing six-mode canonical API. Custom formula IDs and arbitrary numbered asteroids can be edited when present in the actual Uranyen focus/picture result.
- One personal comment per semantic ID, shared across charts and dials. Up to 8000 characters per comment; up to 2000 records and 2,000,000 serialized code units (actual available device storage may be lower).
- Personal notes do not change source-backed, automatic or legacy themes. Existing anMinorPersonalV1 keywords remain in place. No migration overwrite.
- User interface: Kütüphane / Anahtar Kelimeler ve Sözlük (page 40) / Kişisel yorumlarım; Uranyen / Yorum kütüphanesi; live focus, midpoint, picture and asteroid cards; natal planet inspector. Search, add, edit and confirmed delete; editable value is plain text, displayed escaped.
- JSON export/import: new IDs added, existing IDs preserved. Full app backup includes new comments; older backups lacking the new key do not clear them. Malformed backups cannot overwrite existing records.
- New regression suite: API CRUD, re-open persistence, 162 IDs, live geometry identity checks, backup conflict/invalid data, generated API, actual source/built runtime wiring and UI event handlers with DOM test port.
- Physical device and real browser projection acceptance not verified in the development environment; Chromium executable missing. User must confirm after installation. No source-catalog expansion in this patch.
