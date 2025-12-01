import React, { useEffect, useState } from 'react'
import type { User } from '../App'
import { coreClient, gatewayClient } from '../services/api'

type Tx = { id?: number; type: string; amount: number; status?: string; timestamp?: string }

type Props = { user?: User }

export default function CustomerDashboard({ user }: Props) {
  const [availableCards, setAvailableCards] = useState<Array<{cardNumber:string;customerName?:string;balance:number}>>([])
  const [cardNumber, setCardNumber] = useState<string>('')
  const [pin, setPin] = useState('')
  const [balance, setBalance] = useState<number | null>(null)
  const [txs, setTxs] = useState<Tx[]>([])
  const [amount, setAmount] = useState(0)

  useEffect(() => {
    fetchCards()
  }, [])

  useEffect(() => {
    // when cardNumber changes, refresh data
    fetchCard()
    fetchTxs()
  }, [cardNumber])

  async function fetchCard() {
    if (!cardNumber) return
    try {
      const r = await coreClient.get(`/card/${cardNumber}`)
      setBalance(r.data.balance)
    } catch (e) {
      console.error(e)
    }
  }

  async function fetchCards() {
    try {
      const r = await coreClient.get('/cards')
      const list = r.data || []
      setAvailableCards(list)
      if (!cardNumber && list.length > 0) {
        setCardNumber(list[0].cardNumber)
        setBalance(list[0].balance)
      }
    } catch (e) { console.error(e) }
  }

  async function fetchTxs() {
    try {
      if (!cardNumber) return
      const r = await coreClient.get(`/transactions/${cardNumber}`)
      setTxs(r.data || [])
    } catch (e) {
      console.error(e)
    }
  }

  async function doTopup() {
    if (!pin) return alert('PIN required for this demo')
    try {
      const r = await gatewayClient.post('/transaction', { cardNumber, pin, amount, type: 'topup' })
      alert(r.data.message || JSON.stringify(r.data))
      await fetchCard();
      await fetchTxs();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'error')
    }
  }

  return (
    <div className="page">
      <h2>Customer Dashboard</h2>
      <div style={{marginBottom:8}}>Welcome, <b>{user?.username || 'customer'}</b></div>
      <div className="card small">
        <div>
          <b>Card:</b>
          <select value={cardNumber} onChange={e => { setCardNumber(e.target.value); setPin(''); setAmount(0); }}>
            {availableCards.map(c => (
              <option key={c.cardNumber} value={c.cardNumber}>{c.cardNumber} — {c.customerName || 'Unknown'}</option>
            ))}
          </select>
        </div>
        <div><b>Balance:</b> {balance !== null ? `$${balance.toFixed(2)}` : '—'}</div>
        <div><b>Available amount:</b> {balance !== null ? `$${balance.toFixed(2)}` : '—'}</div>
      </div>

      <div className="card">
        <h3>Top-up</h3>
        <div>
          <input placeholder="PIN" type="password" value={pin} onChange={e => setPin(e.target.value)} />
        </div>
        <div>
          <input placeholder="amount" type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} />
        </div>
        <div>
          <button onClick={doTopup}>Top-up</button>
        </div>
      </div>

      <div className="card">
        <h3>Transactions</h3>
        <button onClick={fetchTxs}>Refresh</button>
        <ul>
          {txs.map((t) => (
            <li key={(t as any).id}>{t.type} ${t.amount} — {t.status} — {t.timestamp}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
