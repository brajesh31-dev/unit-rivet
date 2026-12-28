import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  fraction, parseDecimal, roundedText, exactText, validateUnits, factor, calculate,
  convertResult, sameDimension, coherentLabel, targets
} from '../site/model.mjs';

const {units, presets} = JSON.parse(readFileSync(new URL('../site/catalogue.json', import.meta.url)));
const byId = Object.fromEntries(units.map(u => [u.id, u]));

// Independent source-factor expressions, kept unreduced for cross multiplication.
const independent = {
  one: [1n, 1n], mm: [1n, 1000n], cm: [1n, 100n], m: [1n, 1n],
  km: [1000n, 1n], in: [127n, 5000n], ft: [12n * 127n, 5000n],
  yd: [36n * 127n, 5000n], s: [1n, 1n], min: [60n, 1n], h: [3600n, 1n],
  cm2: [1n, 100n ** 2n], m2: [1n, 1n], ft2: [(12n * 127n) ** 2n, 5000n ** 2n],
  cm3: [1n, 100n ** 3n], m3: [1n, 1n], l: [1n, 10n ** 3n],
  ms: [1n, 1n], kmh: [1000n, 60n * 60n]
};

function equalRatio(actual, expected) {
  assert.equal(actual.n * expected[1], expected[0] * actual.d);
  assert.ok(actual.d > 0n);
}

test('19 source/derived exact unit factors independently verified', () => {
  assert.equal(validateUnits(units).length, 19);
  for (const u of units) equalRatio(factor(u), independent[u.id]);
  assert.throws(() => validateUnits([...units, units[0]]));
  assert.throws(() => validateUnits([{...units[0], n: '0'}]));
  assert.throws(() => validateUnits([{...units[0], n: 1}]));
});

test('independent cross-multiplication oracle for all 4,332 operation/input/unit pairs', () => {
  const values = [
    ['2.5', '3', [25n, 10n], [3n, 1n]],
    ['-1.25', '0.5', [-125n, 100n], [5n, 10n]],
    ['0', '-2', [0n, 1n], [-2n, 1n]]
  ];
  let count = 0;
  for (const a of units) for (const b of units) for (const [av, bv, ar, br] of values) {
    const [an, ad] = [ar[0] * independent[a.id][0], ar[1] * independent[a.id][1]];
    const [bn, bd] = [br[0] * independent[b.id][0], br[1] * independent[b.id][1]];
    for (const op of ['add', 'subtract', 'multiply', 'divide']) {
      const left = {value: av, unit: a.id};
      const right = {value: bv, unit: b.id};
      const same = a.dim[0] === b.dim[0] && a.dim[1] === b.dim[1];
      if ((op === 'add' || op === 'subtract') && !same) {
        assert.throws(() => calculate(units, op, left, right), /matching/);
      } else {
        const actual = calculate(units, op, left, right);
        const expected = op === 'add' ? [an * bd + bn * ad, ad * bd]
          : op === 'subtract' ? [an * bd - bn * ad, ad * bd]
          : op === 'multiply' ? [an * bn, ad * bd] : [an * bd, ad * bn];
        equalRatio(actual.base, expected);
        if (op === 'add' || op === 'subtract') assert.deepEqual(actual.dim, a.dim);
        else assert.deepEqual(actual.dim, a.dim.map((v, i) => v +
          (op === 'multiply' ? 1 : -1) * b.dim[i]));
      }
      count++;
    }
  }
  assert.equal(count, 4332);
});

test('all dimension-compatible one-unit conversions and incompatible target rejection', () => {
  let count = 0;
  for (const a of units) for (const b of units) {
    const q = calculate(units, 'convert', {value: '1', unit: a.id});
    const compatible = sameDimension(a.dim, b.dim);
    if (compatible) {
      const af = independent[a.id];
      const bf = independent[b.id];
      equalRatio(convertResult(units, q, b.id).value, [af[0] * bf[1], af[1] * bf[0]]);
      assert.ok(targets(units, q.dim).includes(b));
    } else assert.throws(() => convertResult(units, q, b.id), /mismatch/);
    count++;
  }
  assert.equal(count, 361);
});

test('known worked quantities and incompatible example', () => {
  const expected = {
    inch: '1', sum: '381 / 625', area: '870966 / 1562500',
    rate: '30', volume: '1000'
  };
  for (const p of presets) {
    const calculatePreset = () => calculate(units, p.operation,
      {value: p.a, unit: p.au}, {value: p.b, unit: p.bu});
    if (p.id === 'mismatch') assert.throws(calculatePreset);
    else {
      const value = convertResult(units, calculatePreset(), p.target).value;
      if (p.id === 'area') equalRatio(value, [55741824n, 100000000n]);
      else assert.equal(exactText(value), expected[p.id]);
    }
  }
});

test('rounding is exact, symmetric ties and no negative zero', () => {
  assert.equal(roundedText(fraction(1n, 3n), 4), '0.3333');
  assert.equal(roundedText(fraction(-3n, 2n), 0), '-2');
  assert.equal(roundedText(fraction(5n, 2n), 0), '3');
  assert.equal(roundedText(fraction(-1n, 200n), 2), '-0.01');
  assert.equal(roundedText(fraction(-1n, 2000n), 2), '0.00');
  assert.equal(roundedText(fraction(9995n, 1000n), 2), '10.00');
  assert.throws(() => roundedText(fraction(1n), 11));
});

test('bounded decimal parsing and exact fractions', () => {
  assert.deepEqual(parseDecimal('2.54'), fraction(127n, 50n));
  assert.deepEqual(parseDecimal('-0000.0000'), fraction(0n));
  assert.equal(exactText(fraction(-3n, -6n)), '1 / 2');
  for (const invalid of ['1e3', '.5', '1.', '', '12345678', '1.00001', '+1', ' 1', 'NaN']) {
    assert.throws(() => parseDecimal(invalid));
  }
  assert.throws(() => fraction(1n, 0n));
});

test('dimension cancellation and compound fallback, zero division rejection', () => {
  const a = calculate(units, 'divide', {value: '1', unit: 'm'}, {value: '100', unit: 'cm'});
  assert.equal(coherentLabel(a.dim), '1');
  assert.equal(exactText(a.base), '1');
  const b = calculate(units, 'multiply', {value: '2', unit: 'm2'}, {value: '3', unit: 's'});
  assert.equal(coherentLabel(b.dim), 'm^2 · s');
  assert.equal(targets(units, b.dim).length, 0);
  assert.equal(exactText(convertResult(units, b, 'base').value), '6');
  assert.throws(() => calculate(units, 'divide', {value: '1', unit: 'm'},
    {value: '0', unit: 's'}), /zero/);
  assert.throws(() => calculate(units, 'convert', {value: '1', unit: 'invalid'}));
});

test('static source CSP, canonical, local definition links and 404', () => {
  const h = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
  assert.match(h, /connect-src 'self'/);
  assert.match(h, /rel="canonical"/);
  assert.match(h, /not an engineering/i);
  assert.doesNotMatch(h, /<script[^>]+src="https?:/);
  assert.match(readFileSync(new URL('../site/404.html', import.meta.url), 'utf8'), /noindex/);
});
