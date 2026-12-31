# Each statement shows its kind of evidence

Accepted, 2026-12-30.

The first spec knew two kinds of statement: a fact with a source, and a template. The page now also shows values that a
script derives, such as the year read from an origin text or a "led to" link inferred from "came from", and it will show
numbers measured from open datasets.

A statement is therefore one of five kinds: sourced, measured, derived, template or silent (`GLOSSARY.md`). The page names
the kind beside the value. A derived value never appears without its rule, because it can be wrong: by the script-read
years, 131 of 2,014 lineage links date a child before its parent.

A new fact in `data/deep.json` also stores a short run of words from its source, so that its link opens the page at them
and a script can later test that the page still holds them. Older facts stay valid without the words.
