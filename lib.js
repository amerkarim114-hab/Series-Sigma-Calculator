(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.SigmaLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  function intOk(n) { return fin(n) && Math.floor(n) === n; }

  function s1(N) { return N * (N + 1) / 2; }
  function s2(N) { return N * (N + 1) * (2 * N + 1) / 6; }
  function s3(N) { return Math.pow(N * (N + 1) / 2, 2); }

  // c = [c0, c1, c2, c3] for c0 + c1 n + c2 n^2 + c3 n^3
  function closed(c, a, b) {
    function S(N) {
      if (N <= 0) return 0;
      return c[0] * N + c[1] * s1(N) + c[2] * s2(N) + c[3] * s3(N);
    }
    return S(b) - S(a - 1);
  }

  function direct(c, a, b) {
    var s = 0, n;
    for (n = a; n <= b; n++) s += c[0] + c[1] * n + c[2] * n * n + c[3] * n * n * n;
    return s;
  }

  function sigma(c, a, b) {
    if (!fin(a) || !fin(b) || !intOk(a) || !intOk(b)) return { ok: false, reason: 'The first and last index must be whole numbers.' };
    if (b < a) return { ok: false, reason: 'The last index must be at least the first index.' };
    if (b - a > 100000) return { ok: false, reason: 'That is more than 100 001 terms. Try a smaller range.' };
    for (var i = 0; i < 4; i++) if (!fin(c[i])) return { ok: false, reason: 'Every coefficient must be a number (use 0 when a power is missing).' };
    var exact = closed(c, a, b);
    var counted = b - a + 1;
    var check = counted <= 5000 ? direct(c, a, b) : null;
    return { ok: true, exact: exact, counted: counted, check: check, matches: check === null ? null : Math.abs(check - exact) <= 1e-6 * Math.max(1, Math.abs(exact)) };
  }

  function arithmetic(a1, d, n) {
    if (!fin(a1) || !fin(d) || !intOk(n) || n < 1) return { ok: false, reason: 'First term and difference must be numbers, and n a whole number of at least 1.' };
    var last = a1 + (n - 1) * d;
    return { ok: true, last: last, sum: n * (a1 + last) / 2, mean: (a1 + last) / 2 };
  }

  function geometric(a1, r, n) {
    if (!fin(a1) || !fin(r) || !intOk(n) || n < 1) return { ok: false, reason: 'First term and ratio must be numbers, and n a whole number of at least 1.' };
    var last = a1 * Math.pow(r, n - 1);
    var sum = Math.abs(r - 1) < 1e-12 ? a1 * n : a1 * (1 - Math.pow(r, n)) / (1 - r);
    var inf = Math.abs(r) < 1 ? a1 / (1 - r) : null;
    return { ok: true, last: last, sum: sum, infinite: inf, converges: Math.abs(r) < 1 };
  }

  function partial(c, a, b, step) {
    step = step && step > 0 ? Math.floor(step) : 1;
    var rows = [], running = 0, n;
    for (n = a; n <= b; n += step) {
      var t = c[0] + c[1] * n + c[2] * n * n + c[3] * n * n * n;
      running += t;
      rows.push({ n: n, term: t, running: running });
      if (rows.length >= 60) break;
    }
    return rows;
  }

  // "2n^2 - 3n + 1" -> coefficients, for display and for a quick check of a typed formula.
  function polyText(c) {
    var names = ['', 'n', 'n²', 'n³'], out = '';
    for (var i = 3; i >= 0; i--) {
      var v = Math.round(c[i] * 1e6) / 1e6;
      if (v === 0) continue;
      var mag = Math.abs(v), head;
      if (i === 0) head = String(mag);
      else if (mag === 1) head = names[i];
      else head = String(mag) + names[i];
      if (out === '') out = (v < 0 ? '−' : '') + head;
      else out += (v < 0 ? ' − ' : ' + ') + head;
    }
    return out === '' ? '0' : out;
  }

  return { closed: closed, direct: direct, sigma: sigma, arithmetic: arithmetic, geometric: geometric, partial: partial, polyText: polyText };
});
