/**
 * Page wiring: read the fields, ask the library, print the numbers and draw the running totals.
 * Every calculation lives in lib.js, so the tests and the page share one implementation.
 */
const { sigma, arithmetic, geometric, partialSums } = globalThis.SigmaLib;

const MESSAGES = {
  INVALID_INPUT: 'Every field needs a number, and the first and last index must be whole numbers.',
  BAD_RANGE: 'The last index must be at least the first index.',
  TOO_MANY_TERMS: 'That is more than 100 001 terms. Try a smaller range.',
  UNKNOWN_MODE: 'That calculation is not part of this tool.'
};

function format(value) {
  if (!Number.isFinite(value)) return '—';
  const rounded = Number(value.toFixed(4));
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

function number(id) {
  const raw = document.getElementById(id).value;
  if (String(raw).trim() === '') throw new RangeError('INVALID_INPUT');
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new RangeError('INVALID_INPUT');
  return value;
}

const coefficients = () => [number('c0'), number('c1'), number('c2'), number('c3')];

function show(id, rows) {
  const box = document.getElementById(id);
  box.replaceChildren();
  for (const [label, text] of rows) {
    const term = document.createElement('dt');
    term.textContent = label;
    const detail = document.createElement('dd');
    detail.textContent = text;
    box.append(term, detail);
  }
  box.hidden = false;
}

function run(id, work) {
  try {
    show(id, work());
  } catch (error) {
    const box = document.getElementById(id);
    box.replaceChildren();
    const term = document.createElement('dt');
    term.textContent = 'Problem';
    const detail = document.createElement('dd');
    detail.className = 'error';
    detail.textContent = MESSAGES[error.message] || 'That calculation could not be done.';
    box.append(term, detail);
    box.hidden = false;
  }
}

function drawBars(rows) {
  const canvas = document.getElementById('plot');
  const context = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  context.clearRect(0, 0, width, height);
  if (!rows.length) return;
  const totals = rows.map(row => row.total);
  const low = Math.min(0, ...totals);
  const high = Math.max(0, ...totals);
  const span = high - low || 1;
  const barWidth = Math.max(2, Math.min(60, (width - 60) / rows.length - 4));
  context.strokeStyle = '#2a3242';
  context.beginPath();
  const baseline = height - 20 - ((0 - low) / span) * (height - 50);
  context.moveTo(30, baseline);
  context.lineTo(width - 10, baseline);
  context.stroke();
  rows.forEach((row, index) => {
    const x = 40 + index * ((width - 60) / rows.length);
    const top = height - 20 - ((row.total - low) / span) * (height - 50);
    const zero = height - 20 - ((0 - low) / span) * (height - 50);
    context.fillStyle = row.total < 0 ? '#fbbf24' : '#6ea8fe';
    context.fillRect(x, Math.min(top, zero), barWidth, Math.max(1, Math.abs(zero - top)));
  });
  context.fillStyle = '#9aa6bd';
  context.font = '13px system-ui';
  context.fillText(`n = ${rows[0].n} to ${rows[rows.length - 1].n}, total ${format(rows[rows.length - 1].total)}`, 40, 18);
}

document.getElementById('btnSigma').addEventListener('click', () => {
  run('outSigma', () => {
    const result = sigma(coefficients(), number('sa'), number('sb'));
    return [
      ['Sum by closed form', format(result.exact)],
      ['Terms counted', String(result.counted)],
      ['Term by term', format(result.check)],
      ['The two agree', result.matches ? 'yes' : 'no']
    ];
  });
});

document.getElementById('btnArith').addEventListener('click', () => {
  run('outArith', () => {
    const result = arithmetic(number('aa1'), number('ad'), number('an'));
    return [
      ['Last term', format(result.last)],
      ['Sum', format(result.sum)],
      ['Mean term', format(result.mean)]
    ];
  });
});

document.getElementById('btnGeo').addEventListener('click', () => {
  run('outGeo', () => {
    const result = geometric(number('ga1'), number('gr'), number('gn'));
    const rows = [
      ['Last term', format(result.last)],
      ['Sum of the terms', format(result.sum)],
      ['Ratio smaller than 1 in size', result.converges ? 'yes' : 'no']
    ];
    if (result.converges) rows.push(['Infinite sum', format(result.infinite)]);
    return rows;
  });
});

document.getElementById('btnTable').addEventListener('click', () => {
  run('outTable', () => {
    const rows = partialSums(coefficients(), number('sa'), number('sb'), number('tstep'));
    drawBars(rows);
    const shown = rows.slice(0, 12).map(row => [`n = ${row.n}`, `${format(row.term)} → total ${format(row.total)}`]);
    if (rows.length > shown.length) shown.push(['...', `${rows.length} rows in all`]);
    return shown;
  });
});
