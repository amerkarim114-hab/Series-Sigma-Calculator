<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim — Series and Sigma Summation

Add up a sigma notation series with the standard closed forms, work arithmetic and geometric series,
and see the partial sums build up. Built by **Amer Karim** for Thanawiya algebra.

- Live page: https://amerkarim114-hab.github.io/Series-Sigma-Calculator/
- Source: https://github.com/amerkarim114-hab/Series-Sigma-Calculator

## What it answers

| Panel | Question | How it is worked out |
|---|---|---|
| 1 | What is Σ (c₀ + c₁n + c₂n² + c₃n³)? | the closed forms for Σ1, Σn, Σn² and Σn³, with the same sum done term by term as a check |
| 2 | Arithmetic series | last term a₁ + (n − 1)d, sum n(a₁ + last)/2, mean of the first and last |
| 3 | Geometric series | last term, finite sum (with the r = 1 case handled), and the infinite sum when |r| < 1 |
| 4 | Partial sums | the running total after every step you choose, as a table and as bars on a canvas |

## Run it in four languages

```bash
node cli.mjs sigma 0 1 0 0 1 100
python3 sigma.py sigma 0 1 0 0 1 100
g++ -std=c++17 -O2 sigma.cpp -o sigma && ./sigma sigma 0 1 0 0 1 100
java Sigma.java sigma 0 1 0 0 1 100
```

Modes: `sigma <c0> <c1> <c2> <c3> <first> <last>`, `arith <a1> <d> <n>`, `geo <a1> <r> <n>`,
`partials <c0> <c1> <c2> <c3> <first> <last> <step>`. Good lines start with `OK`; refused input
starts with `ERROR` and the reason (`INVALID_INPUT`, `BAD_RANGE`, `TOO_MANY_TERMS`, `UNKNOWN_MODE`).

## Tests

```bash
npm test            # node --test: 8 tests against lib.js
python3 verify.py   # the stored fixtures in all four languages
```

The tests check the closed forms against the term-by-term sums rather than against themselves, plus
the values a student would know: 1 + 2 + ... + 100 = 5050, the squares to 5 give 55, the cubes to 3
give 36, 2, 5, 8, 11, 14 sums to 40 with mean 8, and 1, ½, ¼, ⅛ sums to 1.875 with an infinite sum
of 2.

## What it refuses instead of answering

- A last index before the first, a fractional index, or a range over 100 001 terms.
- A number of terms below 1, or a coefficient list that is not four numbers.

## Layout

```
index.html       the four panels and the canvas
style.css        the styling
app.mjs          reads the fields, calls lib.js, prints the numbers and draws the bars
lib.js           the series maths (browser global SigmaLib, or require in Node)
cli.mjs          the same maths from a terminal
sigma.py         Python version
sigma.cpp        C++ version
Sigma.java       Java version
cases.json       the shared fixtures
verify.py        runs the fixtures in four languages
sigma.test.mjs   the node:test suite
```

## Limits

- Terms are polynomials up to n³; anything else has to be written as a sum of those.
- The partial-sums table and chart stop at 200 rows.
- The page rounds to 4 decimals; the CLI prints full precision.

By Amer Karim.
