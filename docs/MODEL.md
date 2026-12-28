# Bounded exact unit arithmetic

The model implements a deliberately small dimensional algebra using two integer exponents: length L and time T. Its coherent basis is metres and seconds. A unit definition has an exact positive rational scale factor F and dimension vector [L,T]. For an entered numeric value x in that unit, its coherent numerical value is xF. This covers only the nineteen declared catalogue definitions and products or quotients of a maximum of two such quantities. There is no parser for arbitrary unit grammars, scientific notation, affine temperatures, mass, chemical quantities, calendar time, logarithmic units, currencies or other dimensions.

## Rational representation and input bounds

The value is stored as an object containing a BigInt numerator and nonzero positive BigInt denominator. The fraction constructor reduces both by their greatest common divisor, moves a negative denominator sign to the numerator and represents zero with denominator one. The decimal parser accepts an optional minus sign, one through seven whole digits, and optionally a dot followed by one through four decimal digits. For example 2.54 is 254/100, which reduces to 127/50. It rejects empty values, leading plus, whitespace, exponent notation, comma separators, incomplete decimals, excessive length or other characters. These bounds are to keep the teaching model finite, not to prescribe the precision of measured data.

Given normalized fractions a/b and c/d, addition yields (ad+bc)/(bd), subtraction (ad−bc)/(bd), multiplication ac/(bd), division ad/(bc), with division by zero explicitly rejected. Every result is reduced. No floating-point arithmetic is used for numeric value conversion or rounding. The dimensions use small integer exponents. Arithmetic and unit scaling are performed on rational values so even repeating decimal results remain exact fractions.

## Dimension rules

Conversion uses one operand and preserves its dimension. Addition or subtraction requires equal dimension vectors; after converting both operands to the coherent basis, add/subtract their coherent numbers. Multiplying quantities multiplies coherent numbers and adds their dimension exponents componentwise. Dividing quantities divides coherent numbers and subtracts corresponding exponents. A dimensionless result has [0,0]. For example, one metre divided by one hundred centimetres has coherent ratio one and dimension [0,0]. Multiplying two length quantities gives [2,0], an area; dividing length by time gives [1,−1], a length/time rate.

Dimensional equality is a limited formal property, not a complete semantic model. In real contexts quantities with identical dimensions can represent different kinds, and signed values may lack a physical interpretation. The app does not claim that its arithmetic is sufficient for engineering or other actual measurement decisions.

The result's coherent numerical value can be expressed in a named target only when its dimension equals the selected target vector. Divide the coherent value by the target's exact scale. A coherent target is always available with factor one and a generated symbol such as m^2 · s or 1; this allows displaying a compound result even if the local catalogue contains no named unit with that dimension. It does not claim that every such expression is a useful physical quantity. The target menu lists only compatible named units; the model independently rejects incompatible target requests.

## Display rounding

To display d decimal places, multiply the absolute numerator by 10^d, divide with integer quotient and remainder, then increment the quotient if twice the remainder is at least the denominator. Reinsert a decimal point and sign, suppressing negative zero. This implements round-to-nearest with halfway ties away from zero, including negative numbers. The decimal choice is a representation of the mathematical fraction, not significant figures or measurement uncertainty. The menu offers 0, 2, 4, 6, 8 and 10 places. An exact fraction stays visible and unchanged when selecting another display precision. The coherent result also remains unchanged when converting to a compatible output unit.

The browser adapter has an explicit Calculate boundary: changed text or units display a pending notice and retain the last evaluated proof until Calculate is used. On a rejected computation the old result is cleared, an error is shown and the receipt is empty. Swapping operands changes input only. Preset selection computes its known worked example immediately, including the deliberately invalid example. No state persists on refresh.

## Worked example

Multiply 2 international feet by 3 international feet. Each foot corresponds to exactly 0.3048 metres, so the coherent operands are 0.6096 and 0.9144 metres. Their product is an exact rational representation of 0.55741824 square metres. Dividing the coherent value by the square-foot factor 0.09290304 yields six square feet. The dimension [2,0] makes centimetres or seconds ineligible as target units.

For length over time, one kilometre corresponds to one thousand metres and two minutes correspond to 120 seconds. The coherent result is 25/3 metres per second. The kilometre/hour factor is 1000/3600 metres per second; converting 25/3 by that factor gives exactly 30 kilometres per hour. A decimal rendering of the coherent fraction approximates its repeating decimal only at the displayed precision.

## Independent oracle

The tests store a separately expressed set of nineteen unit factors, deriving feet/yards from exact inch counts and square feet by an independent square. They compare each production scale via cross multiplication rather than depending on the production reduction algorithm. Across all nineteen-by-nineteen operand-unit combinations, three signed/zero decimal pairs, and four two-operand operations, the 4,332 cases compare exact expected rational equality, or verify a matching-dimension rejection. All 361 one-unit conversion/target combinations are independently checked for exact ratio or incompatible target rejection. Additional tests cover known examples, exact signed rounding, bounded decimal parsing, invalid factors, dimension cancellation and coherent fallback, division by zero and static privacy/SEO checks. The tests establish the declared mathematical model, not empirical accuracy or metrological calibration.
