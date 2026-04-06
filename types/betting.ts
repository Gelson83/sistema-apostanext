export interface BettingOption {
  id: string
  name: string
  odd: number
  bookmaker: string
}

export interface Bet {
  id: string
  stake: number
  options: BettingOption[]
  profit: number
  expectedValue: number
  status: 'open' | 'won' | 'lost'
  strategy: 'kelly' | 'fixed' | 'arbitrage'
  createdAt: string
}
