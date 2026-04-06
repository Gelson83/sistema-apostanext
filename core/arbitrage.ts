export function detectArbitrage(odds: number[]) {
  const S = odds.reduce((s, o) => s + 1 / o, 0)

  if (S >= 1) return null

  return {
    margin: (1 / S - 1) * 100,
    S
  }
}

export function arbitrageStakes(
  odds: number[],
  totalStake: number
) {
  const S = odds.reduce((s, o) => s + 1 / o, 0)

  return odds.map(o => ({
    odd: o,
    stake: (totalStake / o) / S
  }))
}
