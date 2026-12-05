# Bakery Light authored coverage

From the repository root with Node 24:

```sh
npm ci --prefix .github/test-fixtures/bakery-coverage --ignore-scripts
npm exec --prefix .github/test-fixtures/bakery-coverage -- playwright install --only-shell chromium
npm run --prefix .github/test-fixtures/bakery-coverage report
```

Opt-in report only, not a CI gate. Runs the real page over localhost with temporary source instrumentation. Tests stage local saves and use a virtual clock.
