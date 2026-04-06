import { create } from 'zustand'
import { Bet } from '@/types/betting'

interface BettingState {
  bankroll: number
  initialBankroll: number
  risk: number
  bets: Bet[]

  placeBet: (bet: Bet) => void
  settleBet: (id: string, won: boolean) => void
}

export const useBettingStore = create<BettingState>((set) => ({
  bankroll: 10000,
  initialBankroll: 10000,
  risk: 5,
  bets: [],

  placeBet: (bet) =>
    set((state) => ({
      bets: [bet, ...state.bets],
      bankroll: state.bankroll - bet.stake
    })),

  settleBet: (id, won) =>
    set((state) => {
      const bet = state.bets.find(b => b.id === id)
      if (!bet) return state

      const profit = won ? bet.stake * bet.options[0].odd - bet.stake : -bet.stake

      return {
        bets: state.bets.map(b =>
          b.id === id
            ? { ...b, status: won ? 'won' : 'lost', profit }
            : b
        ),
        bankroll: state.bankroll + profit
      }
    })
}))
