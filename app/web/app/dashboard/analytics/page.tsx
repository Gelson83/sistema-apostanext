'use client'

import { LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts'
import { useBettingStore } from '@/store/useBettingStore'

export default function Analytics() {
  const bets = useBettingStore(s => s.bets)

  const data = bets.map((b, i) => ({
    index: i + 1,
    profit: b.profit
  }))

  return (
    <LineChart width={600} height={300} data={data}>
      <XAxis dataKey="index" />
      <YAxis />
      <Tooltip />
      <Line type="monotone" dataKey="profit" stroke="#10b981" />
    </LineChart>
  )
}
