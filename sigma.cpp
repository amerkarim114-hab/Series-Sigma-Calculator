// Series and sigma sums in C++, the same modes and formulas as lib.js.
#include <cmath>
#include <cstddef>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>

namespace {

constexpr double MAX_TERMS = 100001;
constexpr std::size_t MAX_PARTIALS = 200;

struct InputError : std::runtime_error {
    explicit InputError(const std::string& code) : std::runtime_error(code) {}
};

double whole(double value) {
    if (std::floor(value) != value) throw InputError("INVALID_INPUT");
    return value;
}

double term(const std::vector<double>& c, double n) {
    return c[0] + c[1] * n + c[2] * n * n + c[3] * n * n * n;
}

double closedForm(const std::vector<double>& c, double first, double last) {
    auto upto = [&c](double n) {
        if (n <= 0) return 0.0;
        const double s1 = n * (n + 1) / 2;
        const double s2 = n * (n + 1) * (2 * n + 1) / 6;
        const double s3 = s1 * s1;
        return c[0] * n + c[1] * s1 + c[2] * s2 + c[3] * s3;
    };
    return upto(last) - upto(first - 1);
}

std::vector<double> sigma(const std::vector<double>& c, double first, double last) {
    if (last < first) throw InputError("BAD_RANGE");
    if (last - first + 1 > MAX_TERMS) throw InputError("TOO_MANY_TERMS");
    const double exact = closedForm(c, first, last);
    double check = 0;
    for (double n = first; n <= last; n += 1) check += term(c, n);
    const bool matches = std::fabs(check - exact) <= 1e-6 * std::max(1.0, std::fabs(exact));
    return {exact, last - first + 1, matches ? 1.0 : 0.0};
}

std::vector<double> arithmetic(double first, double difference, double terms) {
    if (terms < 1) throw InputError("INVALID_INPUT");
    const double last = first + (terms - 1) * difference;
    return {last, terms * (first + last) / 2, (first + last) / 2};
}

std::vector<double> geometric(double first, double ratio, double terms) {
    if (terms < 1) throw InputError("INVALID_INPUT");
    const double last = first * std::pow(ratio, terms - 1);
    const double total = std::fabs(ratio - 1) < 1e-12
        ? first * terms
        : first * (1 - std::pow(ratio, terms)) / (1 - ratio);
    const bool converges = std::fabs(ratio) < 1;
    const double infinite = converges ? first / (1 - ratio) : 0.0;
    return {last, total, converges ? 1.0 : 0.0, infinite};
}

std::vector<double> partialSums(const std::vector<double>& c, double first, double last, double step) {
    if (step < 1) throw InputError("INVALID_INPUT");
    if (last < first) throw InputError("BAD_RANGE");
    if (last - first + 1 > MAX_TERMS) throw InputError("TOO_MANY_TERMS");
    std::vector<double> rows;
    double total = 0;
    for (double n = first; n <= last; n += 1) {
        total += term(c, n);
        const double offset = n - first;
        if (std::fmod(offset, step) == 0 || n == last) rows.push_back(total);
        if (rows.size() >= MAX_PARTIALS) break;
    }
    return rows;
}

std::vector<double> calculate(const std::string& mode, const std::vector<double>& values) {
    if (mode == "sigma") {
        if (values.size() != 6) throw InputError("INVALID_INPUT");
        const std::vector<double> c(values.begin(), values.begin() + 4);
        return sigma(c, whole(values[4]), whole(values[5]));
    }
    if (mode == "arith") {
        if (values.size() != 3) throw InputError("INVALID_INPUT");
        return arithmetic(values[0], values[1], whole(values[2]));
    }
    if (mode == "geo") {
        if (values.size() != 3) throw InputError("INVALID_INPUT");
        return geometric(values[0], values[1], whole(values[2]));
    }
    if (mode == "partials") {
        if (values.size() != 7) throw InputError("INVALID_INPUT");
        const std::vector<double> c(values.begin(), values.begin() + 4);
        return partialSums(c, whole(values[4]), whole(values[5]), whole(values[6]));
    }
    throw InputError("UNKNOWN_MODE");
}

}  // namespace

int main() {
    std::cout << std::setprecision(17);
    std::string line;
    while (std::getline(std::cin, line)) {
        std::istringstream stream(line);
        std::string mode;
        if (!(stream >> mode)) continue;
        std::vector<double> values;
        std::string token;
        bool bad = false;
        while (stream >> token) {
            try {
                std::size_t used = 0;
                const double value = std::stod(token, &used);
                if (used != token.size()) bad = true;
                values.push_back(value);
            } catch (const std::exception&) {
                bad = true;
                values.push_back(std::nan(""));
            }
        }
        try {
            if (bad) throw InputError("INVALID_INPUT");
            for (double value : values) {
                if (!std::isfinite(value)) throw InputError("INVALID_INPUT");
            }
            const std::vector<double> out = calculate(mode, values);
            std::cout << "OK";
            for (double value : out) std::cout << ' ' << value;
            std::cout << '\n';
        } catch (const InputError& error) {
            std::cout << "ERROR " << error.what() << '\n';
        }
    }
    return 0;
}
