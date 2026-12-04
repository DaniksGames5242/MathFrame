# Reference checks

```sh
node tools/reference-audit/check.mjs --all
# Reuse the pinned Chromium/Puppeteer versions from the mini-services checks:
(cd tools/mini-services && npm ci)
MF_REFERENCE_DEPS="$PWD/tools/mini-services" node tools/reference-audit/browser.mjs
MF_REFERENCE_DEPS="$PWD/tools/mini-services" node tools/reference-audit/browser.mjs --mobile
```

The structural check validates parent references, loops, topic links, all linked
GMS sources, and KaTeX in reviewed articles. Without `--all`,
the GMS check is limited to the current editorial set. Set
`MF_REFERENCE_AUDIT=/tmp/reference-audit.json` to get the backlog of topics
without a linked example or demonstration. A compiled scene is **not** evidence of
working controls, and a textual detection of controls is only a heuristic.

`data/topics/config.json` is the legacy catalog. Put reviewed material in
`data/topics/teaching.json`. Additions have their complete topic record; a
revision has an ID, fingerprint of the original description, and only the
reviewed fields. Keeping a fingerprint ensures a later editor's change to a
description is not silently overwritten. Existing IDs/parents stay intact
unless a reclassification is independently reviewed. Editorial demonstrations
must explain what to change, what to observe, and why the result follows.

Start review with the school program, then advanced subjects. The school audit
uses [mathematics for grades 5–9 (EDSOO)](https://edsoo.ru/wp-content/uploads/2025/07/2025_ooo_frp_matematika-5-9_baza.pdf)
and checks substance and findability, not just whether a similar word appears.
Do not count a separate spin-off page when a good equivalent topic is already
present. The project also includes university topics; the school scope is a
priority, not a claim of completeness of mathematics.

The browser check uses the actual reference page and assets with local API
fixtures. It covers lazy topic details, static fallback, explanatory demonstrations,
rendered GMS, and the interaction itself. External services are not contacted
in the local test. A passing browser sample does not mark all legacy examples
or descriptions as reviewed.

To replay a batch of individually tested GMS interactions, specify
its cases and optionally record fresh evidence:

```sh
MF_REFERENCE_DEPS="$PWD/tools/mini-services" \
  MF_REFERENCE_BATCH=tools/reference-audit/batches/probability-geometry.json \
  MF_REFERENCE_EVIDENCE=/tmp/reference-evidence.json \
  node tools/reference-audit/browser.mjs
```
