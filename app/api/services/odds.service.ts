import axios from 'axios'

const ODDS_API = 'https://api.the-odds-api.com/v4/sports'
const API_KEY = process.env.ODDS_API_KEY!

export async function fetchOdds() {
  const res = await axios.get(`${ODDS_API}/soccer_epl/odds`, {
    params: {
      apiKey: API_KEY,
      regions: 'eu',
      markets: 'h2h',
      oddsFormat: 'decimal'
    }
  })

  return res.data
}

/*
export function normalizeOdds(data: any[]) {
  return data.map(match => ({
    event: match.home_team + ' vs ' + match.away_team,
    bookmakers: match.bookmakers.map(b => ({
      name: b.title,
      odds: b.markets[0].outcomes.map(o => ({
        name: o.name,
        odd: o.price
      }))
    }))
  }))
}

*/
