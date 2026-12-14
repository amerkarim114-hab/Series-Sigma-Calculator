/**
 * Series and sigma sums: closed forms for polynomial terms, arithmetic and geometric series,
 * and the partial sums that build up. No page code here.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SigmaLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const MAX_TERMS = 100001;
  const MAX_PARTIALS = 200;

  function assertNumbers(values) {
    for (const value of values) {
      if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError('INVALID_INPUT');
    }
  }

  function assertWhole(value) {
    if (Math.floor(value) !== value) throw new RangeError('INVALID_INPUT');
  }

  const sum1 = n => n * (n + 1) / 2;
  const sum2 = n => n * (n + 1) * (2 * n + 1) / 6;
  const sum3 = n => Math.pow(n * (n + 1) / 2, 2);

  /** Sum of c0 + c1 n + c2 n^2 + c3 n^3 from the first index to the last, by closed form. */
  function closedForm(coefficients, first, last) {
    const upto = n => {
      if (n <= 0) return 0;
      return coefficients[0] * n + coefficients[1] * sum1(n) + coefficients[2] * sum2(n) + coefficients[3] * sum3(n);
    };
    return upto(last) - upto(first - 1);
  }

  /** The same sum term by term, to check the closed form. */
  function termByTerm(coefficients, first, last) {
    let total = 0;
    for (let n = first; n <= last; n += 1) {
      total += coefficients[0] + coefficients[1] * n + coefficients[2] * n * n + coefficients[3] * n * n * n;
    }
    return total;
  }

  function sigma(coefficients, first, last) {
    assertNumbers([...coefficients, first, last]);
    if (coefficients.length !== 4) throw new RangeError('INVALID_INPUT');
    assertWhole(first);
    assertWhole(last);
    if (last < first) throw new RangeError('BAD_RANGE');
    if (last - first + 1 > MAX_TERMS) throw new RangeError('TOO_MANY_TERMS');
    const exact = closedForm(coefficients, first, last);
    const counted = last - first + 1;
    const check = termByTerm(coefficients, first, last);
    const matches = Math.abs(check - exact) <= 1e-6 * Math.max(1, Math.abs(exact));
    return { exact, counted, check, matches };
  }

  function arithmetic(first, difference, terms) {
    assertNumbers([first, difference, terms]);
    assertWhole(terms);
    if (terms < 1) throw new RangeError('INVALID_INPUT');
    const last = first + (terms - 1) * difference;
    return { last, sum: terms * (first + last) / 2, mean: (first + last) / 2 };
  }

  function geometric(first, ratio, terms) {
    assertNumbers([first, ratio, terms]);
    assertWhole(terms);
    if (terms < 1) throw new RangeError('INVALID_INPUT');
    const last = first * Math.pow(ratio, terms - 1);
    const sum = Math.abs(ratio - 1) < 1e-12 ? first * terms : first * (1 - Math.pow(ratio, terms)) / (1 - ratio);
    const converges = Math.abs(ratio) < 1;
    return { last, sum, converges, infinite: converges ? first / (1 - ratio) : 0 };
  }

  /** Partial sums after each step, for the table and the chart. */
  function partialSums(coefficients, first, last, step) {
    assertNumbers([...coefficients, first, last, step]);
    assertWhole(first);
    assertWhole(last);
    assertWhole(step);
    if (step < 1) throw new RangeError('INVALID_INPUT');
    if (last < first) throw new RangeError('BAD_RANGE');
    if (last - first + 1 > MAX_TERMS) throw new RangeError('TOO_MANY_TERMS');
    const rows = [];
    let total = 0;
    for (let n = first; n <= last; n += 1) {
      const term = coefficients[0] + coefficients[1] * n + coefficients[2] * n * n + coefficients[3] * n * n * n;
      total += term;
      if ((n - first) % step === 0 || n === last) rows.push({ n, term, total });
      if (rows.length >= MAX_PARTIALS) break;
    }
    return rows;
  }

  /** One entry point for every language: mode, numbers in, array of numbers out. */
  function calculate(mode, values) {
    assertNumbers(values);
    if (mode === 'sigma') {
      if (values.length !== 6) throw new RangeError('INVALID_INPUT');
      const result = sigma(values.slice(0, 4), values[4], values[5]);
      return [result.exact, result.counted, result.matches ? 1 : 0];
    }
    if (mode === 'arith') {
      if (values.length !== 3) throw new RangeError('INVALID_INPUT');
      const result = arithmetic(values[0], values[1], values[2]);
      return [result.last, result.sum, result.mean];
    }
    if (mode === 'geo') {
      if (values.length !== 3) throw new RangeError('INVALID_INPUT');
      const result = geometric(values[0], values[1], values[2]);
      return [result.last, result.sum, result.converges ? 1 : 0, result.infinite];
    }
    if (mode === 'partials') {
      if (values.length !== 7) throw new RangeError('INVALID_INPUT');
      return partialSums(values.slice(0, 4), values[4], values[5], values[6]).map(row => row.total);
    }
    throw new RangeError('UNKNOWN_MODE');
  }

  return { MAX_TERMS, sum1, sum2, sum3, closedForm, termByTerm, sigma, arithmetic, geometric, partialSums, calculate };
});
