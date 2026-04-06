export function kellyFraction(
  odd: number,
  trueProb: number,
  maxFraction = 0.05
) {
  const b = odd - 1
  const q = 1 - trueProb

  const f = (trueProb * b - q) / b

  return Math.max(0, Math.min(f, maxFraction))
}
