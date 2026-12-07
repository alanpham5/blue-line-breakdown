const CENTRAL_NUMERATOR = [
  -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
  1.38357751867269e2, -3.066479806614716e1, 2.506628277459239,
];
const CENTRAL_DENOMINATOR = [
  -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
  6.680131188771972e1, -1.328068155288572e1,
];
const TAIL_NUMERATOR = [
  -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838,
  -2.549732539343734, 4.374664141464968, 2.938163982698783,
];
const TAIL_DENOMINATOR = [
  7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996,
  3.754408661907416,
];
const TAIL_PROBABILITY = 0.02425;

const polynomial = (coefficients, x) =>
  coefficients.reduce((sum, coefficient) => sum * x + coefficient, 0);

const lowerTailQuantile = (p) => {
  const q = Math.sqrt(-2 * Math.log(p));
  return (
    polynomial(TAIL_NUMERATOR, q) / (polynomial(TAIL_DENOMINATOR, q) * q + 1)
  );
};

export const normalQuantile = (p) => {
  if (p < TAIL_PROBABILITY) return lowerTailQuantile(p);
  if (p > 1 - TAIL_PROBABILITY) return -lowerTailQuantile(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return (
    (polynomial(CENTRAL_NUMERATOR, r) * q) /
    (polynomial(CENTRAL_DENOMINATOR, r) * r + 1)
  );
};
