function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

export function fraction(n, d = 1n) {
  if (typeof n !== 'bigint' || typeof d !== 'bigint' || d === 0n) {
    throw Error('Invalid rational denominator');
  }
  if (d < 0n) [n, d] = [-n, -d];
  const g = gcd(n, d);
  return {n: n / g, d: d / g};
}

export function parseDecimal(text) {
  if (typeof text !== 'string' || !/^-?\d{1,7}(?:\.\d{1,4})?$/.test(text)) {
    throw Error('Enter a decimal with 1–7 whole digits and at most 4 decimals');
  }
  const negative = text.startsWith('-');
  const [whole, decimal = ''] = (negative ? text.slice(1) : text).split('.');
  return fraction((negative ? -1n : 1n) * BigInt(whole + decimal),
    10n ** BigInt(decimal.length));
}

export function add(a, b) {
  return fraction(a.n * b.d + b.n * a.d, a.d * b.d);
}

export function subtract(a, b) {
  return add(a, fraction(-b.n, b.d));
}

export function multiply(a, b) {
  return fraction(a.n * b.n, a.d * b.d);
}

export function divide(a, b) {
  if (b.n === 0n) throw Error('Division by zero is undefined');
  return fraction(a.n * b.d, a.d * b.n);
}

export function sameDimension(a, b) {
  return a[0] === b[0] && a[1] === b[1];
}

export function exactText(value) {
  return value.d === 1n ? String(value.n) : value.n + ' / ' + value.d;
}

export function roundedText(value, digits) {
  if (!Number.isInteger(digits) || digits < 0 || digits > 10) {
    throw Error('Decimal places must be 0–10');
  }
  const sign = value.n < 0n ? -1n : 1n;
  const scaled = (value.n * sign) * 10n ** BigInt(digits);
  let q = scaled / value.d;
  if ((scaled % value.d) * 2n >= value.d) q++;
  const raw = q.toString().padStart(digits + 1, '0');
  const text = digits ? raw.slice(0, -digits) + '.' + raw.slice(-digits) : raw;
  return sign < 0n && q !== 0n ? '-' + text : text;
}

export function validateUnits(units) {
  if (!Array.isArray(units) || !units.length || units.length > 28 ||
      new Set(units.map(u => u.id)).size !== units.length) {
    throw Error('Invalid unit catalogue');
  }
  for (const u of units) {
    if (typeof u.id !== 'string' || !/^[a-z0-9-]+$/.test(u.id) || u.id === 'base' ||
        typeof u.symbol !== 'string' || typeof u.name !== 'string' ||
        !Array.isArray(u.dim) || u.dim.length !== 2 ||
        !u.dim.every(v => Number.isInteger(v) && Math.abs(v) <= 3) ||
        typeof u.n !== 'string' || typeof u.d !== 'string' || !/^[1-9]\d{0,12}$/.test(u.n) || !/^[1-9]\d{0,12}$/.test(u.d)) {
      throw Error('Invalid unit definition');
    }
  }
  return units;
}

export function factor(unit) {
  return fraction(BigInt(unit.n), BigInt(unit.d));
}

function getUnit(units, id) {
  const unit = units.find(u => u.id === id);
  if (!unit) throw Error('Unknown unit');
  return unit;
}

export function quantity(units, text, unitId) {
  const unit = getUnit(units, unitId);
  const input = parseDecimal(text);
  return {input, unit, base: multiply(input, factor(unit)), dim: [...unit.dim]};
}

export function calculate(units, operation, left, right) {
  validateUnits(units);
  const a = quantity(units, left.value, left.unit);
  if (operation === 'convert') return {a, b: null, base: a.base, dim: a.dim, operation};
  if (!['add', 'subtract', 'multiply', 'divide'].includes(operation)) {
    throw Error('Unknown operation');
  }
  const b = quantity(units, right.value, right.unit);
  if (operation === 'add' || operation === 'subtract') {
    if (!sameDimension(a.dim, b.dim)) {
      throw Error('Addition and subtraction require matching length/time dimensions');
    }
    const base = operation === 'add' ? add(a.base, b.base) : subtract(a.base, b.base);
    return {a, b, base, dim: a.dim, operation};
  }
  const sign = operation === 'multiply' ? 1 : -1;
  const dim = a.dim.map((v, i) => v + sign * b.dim[i]);
  const base = operation === 'multiply' ? multiply(a.base, b.base) : divide(a.base, b.base);
  return {a, b, base, dim, operation};
}

export function coherentLabel(dim) {
  const terms = [];
  for (const [symbol, power] of [['m', dim[0]], ['s', dim[1]]]) {
    if (power !== 0) terms.push(power === 1 ? symbol : symbol + '^' + power);
  }
  return terms.join(' · ') || '1';
}

export function targets(units, dim) {
  return units.filter(u => sameDimension(u.dim, dim));
}

export function convertResult(units, result, targetId) {
  if (targetId === 'base') {
    return {value: result.base, symbol: coherentLabel(result.dim), scale: fraction(1n)};
  }
  const target = getUnit(units, targetId);
  if (!sameDimension(target.dim, result.dim)) throw Error('Target dimension mismatch');
  const scale = factor(target);
  return {value: divide(result.base, scale), symbol: target.symbol, scale};
}
