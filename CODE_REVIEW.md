# Source-code review and formatting log

## Scope

This is the same six-decision, seven-indicator, five-interaction simulator. The calculations and rule magnitudes were **not** changed. The visual presentation was **not** changed. The formatting pass reindented JavaScript, CSS, and HTML, moved the small references-page script into `references_page.js`, and added optional Prettier configuration.

## Checks completed

- JavaScript syntax: `node --check` succeeds for every `.js` file.
- Main model tests: all 729 combinations, all seven indicators, 4,374 single-decision-change narratives, and research-linked cards pass.
- Documentation tests: 18 decision-option explanations, five interaction methods, and 45 3x3 decision-pair cells pass.
- Original-versus-formatted results: **all 729 sets of scores, deltas, traces, active rules, and warnings are byte-equivalent when serialized**.
- CSS formatting: parsed declaration and at-rule structure checked before/after formatting.
- HTML formatting: element hierarchy, attributes, and element IDs checked before/after formatting.

Automated browser navigation was blocked by the testing environment. A final visual check in your own browser is still recommended before submission.

## Outstanding modeling limitations

- Numerical coefficients remain illustrative and require documented calibration if presented as empirically grounded.
- X2 currently warns about unsupported subgroup auditing but does not strictly prohibit it or remove the base subgroup-audit benefit.
- X4 channel-and-resource-effect magnitudes are scenarios, not published effect estimates.
- I6/I7 are proxies, not measurements of actual reviewer-hours or environmental impacts.

These are **modeling matters**, not code-formatting defects. Resolve them separately so the current presentation and the simulator stay in sync.
