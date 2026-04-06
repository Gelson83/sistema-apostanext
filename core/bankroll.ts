export function canStake(
  stake: number,
  bankroll: number,
  riskPercent: number
) {
  return stake <= bankroll * (riskPercent / 100)
}

export function applyResult(
  bankroll: number,
  profit: number
) {
  return Math.max(0, bankroll + profit)
}
