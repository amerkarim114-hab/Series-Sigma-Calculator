// Series and sigma sums in Java, the same modes and formulas as lib.js.
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

public final class Sigma {

    private static final double MAX_TERMS = 100001;
    private static final int MAX_PARTIALS = 200;

    private static final class InputError extends Exception {
        InputError(String code) {
            super(code);
        }
    }

    private static double whole(double value) throws InputError {
        if (Math.floor(value) != value) {
            throw new InputError("INVALID_INPUT");
        }
        return value;
    }

    private static double term(double[] c, double n) {
        return c[0] + c[1] * n + c[2] * n * n + c[3] * n * n * n;
    }

    private static double closedForm(double[] c, double first, double last) {
        return upto(c, last) - upto(c, first - 1);
    }

    private static double upto(double[] c, double n) {
        if (n <= 0) {
            return 0;
        }
        double s1 = n * (n + 1) / 2;
        double s2 = n * (n + 1) * (2 * n + 1) / 6;
        double s3 = s1 * s1;
        return c[0] * n + c[1] * s1 + c[2] * s2 + c[3] * s3;
    }

    private static double[] sigma(double[] c, double first, double last) throws InputError {
        if (last < first) {
            throw new InputError("BAD_RANGE");
        }
        if (last - first + 1 > MAX_TERMS) {
            throw new InputError("TOO_MANY_TERMS");
        }
        double exact = closedForm(c, first, last);
        double check = 0;
        for (double n = first; n <= last; n += 1) {
            check += term(c, n);
        }
        boolean matches = Math.abs(check - exact) <= 1e-6 * Math.max(1, Math.abs(exact));
        return new double[] {exact, last - first + 1, matches ? 1 : 0};
    }

    private static double[] arithmetic(double first, double difference, double terms) throws InputError {
        if (terms < 1) {
            throw new InputError("INVALID_INPUT");
        }
        double last = first + (terms - 1) * difference;
        return new double[] {last, terms * (first + last) / 2, (first + last) / 2};
    }

    private static double[] geometric(double first, double ratio, double terms) throws InputError {
        if (terms < 1) {
            throw new InputError("INVALID_INPUT");
        }
        double last = first * Math.pow(ratio, terms - 1);
        double total = Math.abs(ratio - 1) < 1e-12
                ? first * terms
                : first * (1 - Math.pow(ratio, terms)) / (1 - ratio);
        boolean converges = Math.abs(ratio) < 1;
        double infinite = converges ? first / (1 - ratio) : 0;
        return new double[] {last, total, converges ? 1 : 0, infinite};
    }

    private static double[] partialSums(double[] c, double first, double last, double step) throws InputError {
        if (step < 1) {
            throw new InputError("INVALID_INPUT");
        }
        if (last < first) {
            throw new InputError("BAD_RANGE");
        }
        if (last - first + 1 > MAX_TERMS) {
            throw new InputError("TOO_MANY_TERMS");
        }
        List<Double> rows = new ArrayList<>();
        double total = 0;
        for (double n = first; n <= last; n += 1) {
            total += term(c, n);
            double offset = n - first;
            if (offset % step == 0 || n == last) {
                rows.add(total);
            }
            if (rows.size() >= MAX_PARTIALS) {
                break;
            }
        }
        double[] out = new double[rows.size()];
        for (int i = 0; i < out.length; i++) {
            out[i] = rows.get(i);
        }
        return out;
    }

    private static double[] calculate(String mode, double[] values) throws InputError {
        if (mode.equals("sigma")) {
            if (values.length != 6) {
                throw new InputError("INVALID_INPUT");
            }
            double[] c = {values[0], values[1], values[2], values[3]};
            return sigma(c, whole(values[4]), whole(values[5]));
        }
        if (mode.equals("arith")) {
            if (values.length != 3) {
                throw new InputError("INVALID_INPUT");
            }
            return arithmetic(values[0], values[1], whole(values[2]));
        }
        if (mode.equals("geo")) {
            if (values.length != 3) {
                throw new InputError("INVALID_INPUT");
            }
            return geometric(values[0], values[1], whole(values[2]));
        }
        if (mode.equals("partials")) {
            if (values.length != 7) {
                throw new InputError("INVALID_INPUT");
            }
            double[] c = {values[0], values[1], values[2], values[3]};
            return partialSums(c, whole(values[4]), whole(values[5]), whole(values[6]));
        }
        throw new InputError("UNKNOWN_MODE");
    }

    public static void main(String[] args) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder output = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) {
            String trimmed = line.trim();
            if (trimmed.isEmpty()) {
                continue;
            }
            String[] parts = trimmed.split("\\s+");
            List<Double> values = new ArrayList<>();
            boolean bad = false;
            for (int i = 1; i < parts.length; i++) {
                try {
                    values.add(Double.parseDouble(parts[i]));
                } catch (NumberFormatException error) {
                    bad = true;
                    values.add(Double.NaN);
                }
            }
            try {
                if (bad) {
                    throw new InputError("INVALID_INPUT");
                }
                double[] numbers = new double[values.size()];
                for (int i = 0; i < numbers.length; i++) {
                    numbers[i] = values.get(i);
                    if (!Double.isFinite(numbers[i])) {
                        throw new InputError("INVALID_INPUT");
                    }
                }
                double[] results = calculate(parts[0], numbers);
                output.append("OK");
                for (double value : results) {
                    output.append(' ').append(Double.toString(value));
                }
                output.append('\n');
            } catch (InputError error) {
                output.append("ERROR ").append(error.getMessage()).append('\n');
            }
        }
        System.out.print(output);
    }
}
