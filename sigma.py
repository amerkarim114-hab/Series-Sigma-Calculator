"""Series and sigma sums in Python, the same modes and formulas as lib.js."""
import math
import sys

MAX_TERMS = 100001
MAX_PARTIALS = 200


def whole(value):
    if not float(value).is_integer():
        raise ValueError('INVALID_INPUT')
    return int(value)


def sum1(n):
    return n * (n + 1) / 2


def sum2(n):
    return n * (n + 1) * (2 * n + 1) / 6


def sum3(n):
    return (n * (n + 1) / 2) ** 2


def term(coefficients, n):
    return (coefficients[0] + coefficients[1] * n + coefficients[2] * n * n
            + coefficients[3] * n * n * n)


def closed_form(coefficients, first, last):
    def upto(n):
        if n <= 0:
            return 0
        return (coefficients[0] * n + coefficients[1] * sum1(n)
                + coefficients[2] * sum2(n) + coefficients[3] * sum3(n))
    return upto(last) - upto(first - 1)


def sigma(coefficients, first, last):
    if last < first:
        raise ValueError('BAD_RANGE')
    if last - first + 1 > MAX_TERMS:
        raise ValueError('TOO_MANY_TERMS')
    exact = closed_form(coefficients, first, last)
    check = sum(term(coefficients, n) for n in range(first, last + 1))
    matches = abs(check - exact) <= 1e-6 * max(1, abs(exact))
    return exact, last - first + 1, 1 if matches else 0


def arithmetic(first, difference, terms):
    if terms < 1:
        raise ValueError('INVALID_INPUT')
    last = first + (terms - 1) * difference
    return last, terms * (first + last) / 2, (first + last) / 2


def geometric(first, ratio, terms):
    if terms < 1:
        raise ValueError('INVALID_INPUT')
    last = first * ratio ** (terms - 1)
    if abs(ratio - 1) < 1e-12:
        total = first * terms
    else:
        total = first * (1 - ratio ** terms) / (1 - ratio)
    converges = abs(ratio) < 1
    infinite = first / (1 - ratio) if converges else 0
    return last, total, 1 if converges else 0, infinite


def partial_sums(coefficients, first, last, step):
    if step < 1:
        raise ValueError('INVALID_INPUT')
    if last < first:
        raise ValueError('BAD_RANGE')
    if last - first + 1 > MAX_TERMS:
        raise ValueError('TOO_MANY_TERMS')
    rows = []
    total = 0.0
    for n in range(first, last + 1):
        total += term(coefficients, n)
        if (n - first) % step == 0 or n == last:
            rows.append(total)
        if len(rows) >= MAX_PARTIALS:
            break
    return rows


def calculate(mode, values):
    if not all(math.isfinite(v) for v in values):
        raise ValueError('INVALID_INPUT')
    if mode == 'sigma':
        if len(values) != 6:
            raise ValueError('INVALID_INPUT')
        coefficients = values[0:4]
        return list(sigma(coefficients, whole(values[4]), whole(values[5])))
    if mode == 'arith':
        if len(values) != 3:
            raise ValueError('INVALID_INPUT')
        return list(arithmetic(values[0], values[1], whole(values[2])))
    if mode == 'geo':
        if len(values) != 3:
            raise ValueError('INVALID_INPUT')
        return list(geometric(values[0], values[1], whole(values[2])))
    if mode == 'partials':
        if len(values) != 7:
            raise ValueError('INVALID_INPUT')
        return partial_sums(values[0:4], whole(values[4]), whole(values[5]), whole(values[6]))
    raise ValueError('UNKNOWN_MODE')


def main(lines):
    for line in lines:
        parts = line.split()
        if not parts:
            continue
        mode, tokens = parts[0], parts[1:]
        try:
            try:
                values = [float(token) for token in tokens]
            except ValueError:
                raise ValueError('INVALID_INPUT')
            print('OK', *[repr(v) for v in calculate(mode, values)])
        except ValueError as error:
            print('ERROR', error.args[0])


if __name__ == '__main__':
    main(sys.stdin.read().splitlines())
