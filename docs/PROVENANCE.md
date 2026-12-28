# Official unit definitions and original data

The [Physical Sciences Data Infrastructure (PSDI) MADICES 2 Workshop 2024 report](https://www.psdi.ac.uk/madices-2-workshop-2024/) describes a workshop including hackathon-style activities on machine-actionable data interoperability. Its semantic-annotation work included tasks about representing units. This broad problem context inspired an independently authored local exact unit-arithmetic exercise. Unit Rivet does not implement the workshop's ontology, chemical data workflows or package deliverables; no event participant code, restricted dataset, project output or images are used. No affiliation, entry, award, or conformity to event requirements is claimed.

The actual non-fictional data in [catalogue.json](../site/catalogue.json) is a manually assembled set of exact public unit definitions. Primary evidence:

- [NIST SI Units – Length](https://www.nist.gov/pml/owm/si-units-length) documents the 1959 international inch as exactly 25.4 mm and gives the relationship to the international yard.
- [NIST U.S. Survey Foot: Revised Unit Conversion Factors](https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors) gives the international foot as exactly 0.3048 m, distinguishes the historical survey foot, and describes the updated convention. No obsolete survey unit is implemented.
- [NIST SP 330 Section 4](https://www.nist.gov/pml/special-publication-330/sp-330-section-4), Table 8, gives the minute and hour factors and litre relationship to cubic metres.
- [NIST Guide to SI, chapter 4](https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes) documents decimal prefixes and derived units.

The following records express exact rational factors relative to the corresponding coherent dimension. Base unit and prefix definitions are direct; compound factors are mathematical derivations rather than separate measured values.

| Unit | Vector [L,T] | Exact coherent factor | Provenance |
| --- | --- | --- | --- |
| 1 | [0,0] | 1 | Model identity |
| mm | [1,0] | 1/1000 | Milli prefix |
| cm | [1,0] | 1/100 | Centi prefix |
| m | [1,0] | 1 | Coherent length |
| km | [1,0] | 1000 | Kilo prefix |
| in (international) | [1,0] | 254/10000 | NIST exact inch |
| ft (international) | [1,0] | 3048/10000 | NIST exact foot |
| yd (international) | [1,0] | 9144/10000 | NIST yard/inch relation |
| s | [0,1] | 1 | Coherent time |
| min | [0,1] | 60 | NIST SP 330 table |
| h | [0,1] | 3600 | NIST SP 330 table |
| cm² | [2,0] | 1/10000 | Square of cm factor |
| m² | [2,0] | 1 | Square of m factor |
| ft² | [2,0] | 9290304/100000000 | Square of ft factor |
| cm³ | [3,0] | 1/1000000 | Cube of cm factor |
| m³ | [3,0] | 1 | Cube of m factor |
| L | [3,0] | 1/1000 | NIST SP 330 table |
| m/s | [1,−1] | 1 | m divided by s |
| km/h | [1,−1] | 1000/3600 | km divided by h |

Only factual numeric definitions and independently derived factors are included; no reference document, prose reproduction, official illustration or external software is bundled. The local names and symbols are conventional or authored descriptions. All six preset numeric operands are independently invented to demonstrate mathematical behavior; they are not recorded measurements or observations. The original [rivet.svg](../site/rivet.svg) is a fabricated precision bench drawing, not a certified instrument or an official source illustration.

The app's rational calculation assumes written numeric operands are exact. No measurement uncertainty, calibration, physical or semantic validation, chemical conversion, navigation/geodesy, safety, medical or financial guidance is provided. Users should enter only invented values.
