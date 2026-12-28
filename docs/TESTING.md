# Verification and deployment

Run npm test at the root using Node's built-in test runner. There are no runtime packages to install for the model suite. It verifies nineteen exact source/derived factors, all 4,332 operation/input/unit combinations against an independent cross-multiplication oracle, and all 361 unit/target combinations. It also asserts known exact worked results, compatible targets, signed halfway rounding, bounded input, normalized fractions, dimension cancellation, invalid factors, division by zero and static CSP/canonical route. Syntax check the model, browser adapter and both test files with node --check. JavaScript is authored as readable multiline source rather than a minified bundle.

Browser QA requires an approved existing Chrome-family executable and test-only pinned playwright@1.62.1. Install the test package in a permitted development environment with scripts disabled, set CHROMIUM_PATH to the existing browser, and run npm run test:browser. A missing executable fails the gate; no installer is invoked. The harness serves the static site on loopback under /unit-rivet/ with an ephemeral port and checks four widths in both standard and reduced motion. It exercises actual 2.54 cm to 1 inch, compatible metre output, 0.6096 m sum and keyboard swap, square-foot conversion, 30 km/h exact ratio, zero division and incompatible addition errors, invalid exponent text, coherent compound fallback, reference filter, absence of document overflow, catalogue load failure/retry and HTTP 404. Unexpected uncaught page errors fail the ordinary journeys.

Pinned Pages runs model and actual browser checks before uploading only site; a downstream deployment job receives necessary permissions. Separate pinned CodeQL scans JS/TS and Actions. No license grant, package registry, release workflow, backend or credential is configured. The Pages artifact excludes tests, administrative files, dependencies and private data.

Troubleshooting: if catalogue loading fails, verify the local HTTP server exposes site/catalogue.json and Retry. Direct file URLs are unsupported. Pending input changes do not update the old receipt until Calculate. If adding unlike units fails, check both dimension exponents; the app cannot infer semantic compatibility. If a named output unit is missing, the local catalogue has no matching dimension vector, and a coherent output is still offered. If the result is a repeating decimal, use the exact fraction rather than the rounded text. Input precision and rounding do not constitute measurement-uncertainty handling. Refresh clears the current calculation. Never submit actual sensitive records, or rely on this exercise for real engineering, medical or other safety-critical decisions.

## Recorded deployed baseline

The exact [source baseline 590ee6ac](https://github.com/brajesh31-dev/unit-rivet/commit/590ee6ac4add1b4a5e2659d5601e981a21ff36c5) passed [Pages run 52312245194](https://github.com/brajesh31-dev/unit-rivet/actions/runs/52312245194) and [CodeQL run 52312245236](https://github.com/brajesh31-dev/unit-rivet/actions/runs/52312245236). Direct deployed byte checks matched all ten public static paths; an unknown path returned HTTP 404. Separately, live user-interface checks recorded the following results.

| Interaction | Observed state |
|---|---|
| Default conversion | 2.54 cm → 1.0000 in |
| Square-units preset | 2 ft × 3 ft → 0.5574 m² |
| Set eight decimal places | 0.55741824 m²; exact fraction 435483/781250 |
| Add incompatible dimensions | Rejected |
| Length-over-time preset | 1 km / 2 min → 30.00000000 km/h |
| Set B to zero, then Calculate | “Division by zero is undefined”; previous receipt hidden |

The recorded live checks supplement the hosted suite. They do not imply exhaustive browser coverage beyond the configured test matrix, nor independent certification of safety, measurement uncertainty or all security properties. This documentation-only update does not alter runtime, workflows, model tests or site files.
