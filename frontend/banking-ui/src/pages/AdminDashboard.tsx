import React, { useEffect, useState } from 'react'
import type { User } from '../App'
import { coreClient } from '../services/api'

type Tx = { id?: number; cardNumber?: string; type: string; amount: number; status?: string; timestamp?: string }

type Props = { user?: User }

export default function AdminDashboard({ user }: Props) {
  const [txs, setTxs] = useState<Tx[]>([])
  const [cards, setCards] = useState<any[]>([])
  const [cardNumber, setCardNumber] = useState('')
  const [pin, setPin] = useState('')
  const [initBalance, setInitBalance] = useState<number>(0)
  const [customerName, setCustomerName] = useState('')

  // Admins stored locally for demo
  const [admins, setAdmins] = useState<Array<{username:string; password:string}>>(() => {
    try{
      const raw = localStorage.getItem('bank_admins')
      if (raw) return JSON.parse(raw)
    }catch{}
    return [{ username: 'admin', password: 'admin' }]
  })
  const [newAdminUser, setNewAdminUser] = useState('')
  const [newAdminPass, setNewAdminPass] = useState('')
  const [newCustUser, setNewCustUser] = useState('')
  const [newCustPass, setNewCustPass] = useState('')
  const [newCustCard, setNewCustCard] = useState('')

  useEffect(() => { fetchAll(); fetchCards() }, [])

  async function fetchAll() {
    try {
      const r = await coreClient.get('/transactions')
      setTxs(r.data || [])
    } catch (e) {
      console.error(e)
    }
  }

  async function fetchCards() {
    try {
      const r = await coreClient.get('/cards')
      setCards(r.data || [])
    } catch (e) { console.error(e) }
  }

  async function createCard() {
    if (!cardNumber || !pin || !customerName) return alert('cardNumber, pin and customerName required')
    try {
      const r = await coreClient.post('/card', { cardNumber, pin, balance: initBalance, customerName })
      alert(r.data.message || 'ok')
      setCardNumber(''); setPin(''); setInitBalance(0); setCustomerName('')
      await fetchCards();
      await fetchAll();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'error')
    }
  }

  function addAdmin() {
    if (!newAdminUser || !newAdminPass) return alert('username and password required')
    const next = [...admins, { username: newAdminUser, password: newAdminPass }]
    setAdmins(next)
    localStorage.setItem('bank_admins', JSON.stringify(next))
    setNewAdminUser(''); setNewAdminPass('')
  }

  function addCustomer() {
    if (!newCustUser || !newCustPass || !newCustCard) return alert('username / password / card required')
    try {
      const raw = localStorage.getItem('bank_customers')
      const cur = raw ? JSON.parse(raw) : [{ username: 'cust1', password: 'pass', cardNumber: '4123456789012345' }]
      if (cur.find((c:any)=>c.username===newCustUser)) return alert('username already exists')
      if (!cards.find(c=>c.cardNumber===newCustCard)) return alert('card not found - create or refresh cards list first')
      const next = [...cur, { username: newCustUser, password: newCustPass, cardNumber: newCustCard }]
      localStorage.setItem('bank_customers', JSON.stringify(next))
      setNewCustUser(''); setNewCustPass(''); setNewCustCard('')
      alert('Customer user created')
    } catch (err) { alert('failed to add customer') }
  }

  return (
    <div className="page">
      <h2>Admin Dashboard (All Transactions)</h2>
      <div style={{marginBottom:8}}>Welcome, <b>{user?.username || 'admin'}</b></div>
      <div className="card">
        <h3>Create new Customer/Card</h3>
        <div>
          <input placeholder="cardNumber" value={cardNumber} onChange={e => setCardNumber(e.target.value)} />
        </div>
        <div>
          <input placeholder="PIN" type="password" value={pin} onChange={e => setPin(e.target.value)} />
        </div>
        <div>
          <input placeholder="Customer name" value={customerName} onChange={e => setCustomerName(e.target.value)} />
        </div>
        <div>
          <input placeholder="initial balance" type="number" value={initBalance} onChange={e => setInitBalance(Number(e.target.value))} />
        </div>
        <div>
          <button onClick={createCard}>Create Card</button>
        </div>

        <h3 style={{marginTop:16}}>Existing Accounts</h3>
        <button onClick={fetchCards}>Refresh Cards</button>
        <table style={{width: '100%'}}>
          <thead><tr><th>Card</th><th>Customer</th><th>Balance</th></tr></thead>
          <tbody>
            {cards.map(c => (
              <tr key={c.cardNumber}>
                <td>{c.cardNumber}</td>
                <td>{c.customerName}</td>
                <td>${(c.balance||0).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 style={{marginTop:16}}>Admin Users</h3>
        <div>
          <input placeholder="admin username" value={newAdminUser} onChange={e => setNewAdminUser(e.target.value)} />
          <input placeholder="admin password" type="password" value={newAdminPass} onChange={e => setNewAdminPass(e.target.value)} />
          <button onClick={addAdmin}>Add Admin</button>
        </div>
        <ul>
          {admins.map((a, i) => <li key={i}>{a.username}</li>)}
        </ul>

        <h3 style={{marginTop:16}}>Create Customer Login</h3>
        <div>
          <input placeholder="customer username" value={newCustUser} onChange={e => setNewCustUser(e.target.value)} />
          <input placeholder="customer password" type="password" value={newCustPass} onChange={e => setNewCustPass(e.target.value)} />
          <select value={newCustCard} onChange={e => setNewCustCard(e.target.value)}>
            <option value="">-- select card to bind --</option>
            {cards.map(c => <option key={c.cardNumber} value={c.cardNumber}>{c.cardNumber} — {c.customerName}</option>)}
          </select>
          <button onClick={addCustomer}>Create Customer</button>
        </div>
        <div style={{marginTop:8}}>
          <small>Existing customer logins are stored locally for the POC and used by the Login screen.</small>
        </div>

        <h3 style={{marginTop:16}}>All Transactions</h3>
        <button onClick={fetchAll}>Refresh</button>
        <table style={{width: '100%'}}>
          <thead><tr><th>ID</th><th>Card</th><th>Type</th><th>Amount</th><th>Status</th><th>Time</th></tr></thead>
          <tbody>
            {txs.map(t => (
              <tr key={(t as any).id}>
                <td>{(t as any).id}</td>
                <td>{t.cardNumber}</td>
                <td>{t.type}</td>
                <td>{t.amount}</td>
                <td>{t.status}</td>
                <td>{t.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
