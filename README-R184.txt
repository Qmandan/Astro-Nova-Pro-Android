R184 developer source package. Run node scripts/restore-build.cjs from package root to generate www and legacy-web before running tests. Deploy only the separate Web ZIP contents (or generated www). No runtime code changed. Legacy fixture is generated for historical tests, never deployed.

R185: node scripts/restore-build.cjs; node tests/r185-render.cjs. GitHub Actions builds and uploads web artifact; Pages deployment not configured here.
