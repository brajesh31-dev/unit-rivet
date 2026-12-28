# Unit Rivet

![Original precision instrument and dimensional tokens](site/rivet.svg)

**An exact local dimensional arithmetic bench.** Convert between a bounded set of published length and time units, combine two quantities under explicit dimension rules, and inspect the exact rational conversion steps. Decimal rendering is a display choice: the underlying fraction remains exact.

The catalogue contains a small set of public unit definitions, not measured observations. All worked operands are invented for educational arithmetic. This is not a general unit ontology, physical calculation authority, engineering, navigation, chemistry, medical, financial, or safety tool.

## Run locally

The browser runtime has no packages, accounts or external service. Node 20+ runs the native test suite. Serve site with an ordinary local HTTP server.

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. Direct file access is unsupported because the unit catalogue is fetched over HTTP. Browser QA uses an approved existing Chrome-family executable and test-only Playwright; see [testing](docs/TESTING.md).

## Work through the bench

1. Choose one of six invented examples, or type your own short invented numeric operands. The input format uses an optional minus sign, 1–7 whole digits and up to four decimal digits. No expressions, exponent notation, commas, file input or personal records.
2. Choose Convert A only or a two-operand operation. Addition and subtraction require the same two component dimension exponents. Multiplication adds the exponents; division subtracts them. Division by zero is rejected.
3. Choose the local unit of each operand. For a two-operand expression, Swap A and B exchanges the values and units. Changed input shows a pending notice; Calculate explicitly evaluates it.
4. The result displays length and time exponents, exact coherent (metre/second basis) value, exact output fraction and selected output unit. Choose only compatible output units; a generic coherent form is always available even when no named unit matches.
5. Switch displayed decimal places from 0 to 10 using the menu. Rounding is exact to the chosen number of places, with halfway ties away from zero. It does not change the stored fraction or imply measured precision. Inspect each coherent conversion step below.
6. Filter the reference catalogue by dimension family to see the exact scale factor of each included unit.

### Observe exact results

- 2.54 centimetres converts to one international inch exactly.
- 12 international inches plus one international foot equals 0.6096 metres, exact fraction 381/625.
- Two feet times three feet equals six square feet, or 0.55741824 square metres.
- One kilometre divided by two minutes equals 30 kilometres per hour; length exponent is 1 and time exponent −1.
- One litre equals 1000 cubic centimetres.
- Adding three metres and two seconds is rejected: their dimension vectors differ.

These are mathematical examples with assumed exact written inputs. Actual measurements may contain uncertainty not represented here. Matching dimensions is necessary for addition in this model, but not sufficient to establish that two real quantities mean the same thing.

## Public definition provenance

The official [NIST length reference](https://www.nist.gov/pml/owm/si-units-length) specifies the exact international inch; its [international foot conversion table](https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors) gives the exact foot factor. [NIST SP 330 section 4](https://www.nist.gov/pml/special-publication-330/sp-330-section-4) covers accepted SI-compatible time and litre units. [NIST SI prefix reference](https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes) documents decimal prefixes and derived units. Area, cubic and rate factors are derived mathematically from those definitions. No real dataset, measurement, image or official asset is incorporated. See [provenance](docs/PROVENANCE.md) for the exact factor table.

Inspired by the public [PSDI MADICES 2 Workshop 2024](https://www.psdi.ac.uk/madices-2-workshop-2024/) description of hackathon-style work on units and data interoperability. This independent project is not an entry, participant result or implementation of the workshop's ontology/package deliverable. No chemical calculation, event data, proprietary information or participant code is used.

## Architecture

```text
bounded decimal input + exact unit scale
               |
         rational fraction
               |
       coherent dimension vector
               |
    checked arithmetic / target unit
           /                   \
    exact rational             rounded display
```

The pure model uses BigInt rational arithmetic with normalized denominator signs and integer GCD. The browser adapter only renders and coordinates native inputs. [Model reference](docs/MODEL.md) describes the exact formulas, dimension vectors and independent test oracle.

## Hosted source-preview verification

The deployed source baseline [590ee6ac](https://github.com/brajesh31-dev/unit-rivet/commit/590ee6ac4add1b4a5e2659d5601e981a21ff36c5) passed [Pages verification](https://github.com/brajesh31-dev/unit-rivet/actions/runs/52312245194) and [CodeQL](https://github.com/brajesh31-dev/unit-rivet/actions/runs/52312245236). All ten published static paths were checked against their exact deployed bytes, and an unknown path returned HTTP 404.

The [live bench](https://brajesh31-dev.github.io/unit-rivet/) was exercised directly: the default 2.54 cm conversion displayed 1.0000 in; the square-units example displayed 0.5574 m² and, at eight places, 0.55741824 with exact fraction 435483/781250. Unlike-dimension addition was rejected. The length-over-time example displayed 30.00000000 km/h; changing B to zero and calculating gave “Division by zero is undefined” and removed the stale receipt. These checks demonstrate the advertised arithmetic and rejection paths, not a comprehensive security or scientific certification.

## Documentation

- [Exact arithmetic model](docs/MODEL.md)
- [Official factor provenance](docs/PROVENANCE.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing and operations](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contributing](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

No external API, account, uploads, personal records, storage or submission. Refresh discards input state. Source preview only: no active release or package registry workflow and no separate reuse license.
