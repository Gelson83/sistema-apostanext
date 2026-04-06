import express from 'express'
import cors from 'cors'
import { fetchOdds } from '../services/odds.service'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/odds', async (_, res) => {
  const odds = await fetchOdds()
  res.json(odds)
})

app.listen(4000, () =>
  console.log('API running on http://localhost:4000')
)
