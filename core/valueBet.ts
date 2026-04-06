export function expectedValue(
  odd: number,
  trueProb: number
) {
  return trueProb * odd - 1
}
