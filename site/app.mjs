import {
  validateUnits, factor, calculate, exactText, roundedText, coherentLabel, targets, convertResult
} from './model.mjs';

const $ = id => document.getElementById(id);
let catalogue;
let current = null;

function el(tag, text) {
  const e = document.createElement(tag);
  e.textContent = text;
  return e;
}

function option(value, title) {
  const e = el('option', title);
  e.value = value;
  return e;
}

function showSecond() {
  const convert = $('operation').value === 'convert';
  $('second').hidden = convert;
  $('swap').disabled = convert;
}

function updatePending() {
  showSecond();
  $('pending').hidden = false;
  $('error').textContent = '';
}

function operand(prefix) {
  return {
    value: $(prefix).value,
    unit: $(prefix + 'u').value
  };
}

function clearResult() {
  current = null;
  $('result').hidden = true;
  $('no-result').hidden = false;
  $('steps').replaceChildren();
  $('steps-empty').hidden = false;
}

function showReceipt() {
  if (!current) return;
  const result = convertResult(catalogue.units, current, $('target').value);
  const digits = Number($('digits').value);
  const label = coherentLabel(current.dim);
  $('rounded').textContent = roundedText(result.value, digits);
  $('symbol').textContent = result.symbol;
  $('exact').textContent = exactText(result.value);
  $('coherent').textContent = exactText(current.base) + ' ' + label;
  $('length-power').textContent = current.dim[0];
  $('time-power').textContent = current.dim[1];
  $('round-note').textContent = 'Displayed to ' + digits +
    ' decimal places (ties away from zero). Exact fraction remains unchanged.';
  const rows = [];
  for (const [name, q] of [['A', current.a], ['B', current.b]]) {
    if (!q) continue;
    rows.push(name + ': ' + exactText(q.input) + ' ' + q.unit.symbol +
      ' × coherent conversion factor ' + exactText(factor(q.unit)) +
      ' = ' + exactText(q.base) + ' ' + coherentLabel(q.dim));
  }
  rows.push('Operation ' + current.operation + ': coherent result ' +
    exactText(current.base) + ' ' + label + '. Length exponent ' +
    current.dim[0] + ', time exponent ' + current.dim[1] + '.');
  rows.push('Divide coherent result by output factor ' + exactText(result.scale) +
    ' = ' + exactText(result.value) + ' ' + result.symbol + '.');
  $('steps').replaceChildren(...rows.map(row => el('li', row)));
  $('steps-empty').hidden = true;
}

function build(preferred) {
  showSecond();
  $('error').textContent = '';
  try {
    const previousTarget = preferred || $('target').value;
    current = calculate(catalogue.units, $('operation').value, operand('a'), operand('b'));
    const label = coherentLabel(current.dim);
    const choices = [
      option('base', 'Coherent: ' + label),
      ...targets(catalogue.units, current.dim).map(u => option(u.id, u.name + ' (' + u.symbol + ')'))
    ];
    $('target').replaceChildren(...choices);
    if (choices.some(o => o.value === previousTarget)) $('target').value = previousTarget;
    $('result').hidden = false;
    $('no-result').hidden = true;
    $('pending').hidden = true;
    $('status').textContent = 'Exact result calculated.';
    showReceipt();
  } catch (error) {
    clearResult();
    $('error').textContent = error.message;
    $('status').textContent = 'Calculation rejected.';
    $('pending').hidden = true;
  }
}

function choose(id) {
  const p = catalogue.presets.find(item => item.id === id);
  if (!p) return;
  $('operation').value = p.operation;
  for (const field of ['a', 'au', 'b', 'bu']) $(field).value = p[field];
  build(p.target);
}

function showCatalogue() {
  const kind = $('kind').value;
  const items = catalogue.units.filter(u => kind === 'all' || u.dim.join(',') === kind);
  $('units').replaceChildren(...items.map(u => {
    const row = el('tr', '');
    row.append(el('td', u.name + ' · ' + u.symbol),
      el('td', u.dim.join(', ')),
      el('td', exactText(factor(u)) + ' ' + coherentLabel(u.dim)));
    return row;
  }));
}

async function load() {
  $('loading').hidden = false;
  $('failure').hidden = true;
  try {
    const response = await fetch('./catalogue.json');
    if (!response.ok) throw Error('Missing catalogue');
    catalogue = await response.json();
    validateUnits(catalogue.units);
    if (!Array.isArray(catalogue.presets) || !catalogue.presets.length ||
        new Set(catalogue.presets.map(p => p.id)).size !== catalogue.presets.length) {
      throw Error('Invalid worked examples');
    }
    for (const id of ['au', 'bu']) {
      $(id).replaceChildren(...catalogue.units.map(u => option(u.id, u.name + ' (' + u.symbol + ')')));
    }
    $('preset').replaceChildren(...catalogue.presets.map(p => option(p.id, p.title)));
    showCatalogue();
    choose(catalogue.presets[0].id);
    $('lab').hidden = false;
    $('loading').hidden = true;
  } catch {
    $('lab').hidden = true;
    $('loading').hidden = true;
    $('failure').hidden = false;
  }
}

$('retry').addEventListener('click', load);
$('preset').addEventListener('change', () => choose($('preset').value));
$('calculate').addEventListener('click', () => build());
$('swap').addEventListener('click', () => {
  [$('a').value, $('b').value] = [$('b').value, $('a').value];
  [$('au').value, $('bu').value] = [$('bu').value, $('au').value];
  updatePending();
});
for (const id of ['a', 'b', 'au', 'bu', 'operation']) {
  $(id).addEventListener(id === 'a' || id === 'b' ? 'input' : 'change', updatePending);
}
$('target').addEventListener('change', showReceipt);
$('digits').addEventListener('change', showReceipt);
$('kind').addEventListener('change', showCatalogue);
load();
