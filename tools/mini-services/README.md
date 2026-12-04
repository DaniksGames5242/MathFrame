# Mini-services browser regression

From this directory on Linux with Node.js 24:

```sh
npm ci
MFA_RESULT=desktop-results.json node catalog-browser.mjs
MFA_RESULT=mobile-results.json node catalog-browser.mjs --mobile
```

Use the generated JSON for the expected and actual UI text for each check. The
test exits nonzero when a check fails. This uses the checkout's actual page and
its scripts/styles, mocked at the network boundary; Firebase, currency, and AI
services are not contacted. Local OCR cases use a synthetic image and a
mocked reply to exercise conversion, rendering, sign-in gating and rate-limit recovery. Mobile mode emulates Chromium touch input and a
390px viewport, rather than a physical handset.

Numerical core checks (no browser/npm installation required):

```sh
node --test numerical.cjs school.cjs analytics.cjs integers.cjs
```

They include bounded quadrature, finite/partial sums, the Euler step at the
target, and modular arithmetic checked against exhaustive small cases.
The school arithmetic checks verify decimal midpoint rounding, fraction syntax,
exact proportions, and significant figures without a browser.
