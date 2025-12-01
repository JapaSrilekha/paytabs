import React, { useState } from 'react'

type Props = { onLogin: (u: { username: string; role: 'ADMIN' | 'CUSTOMER' }) => void }

export default function Login({ onLogin }: Props) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Use localStorage-managed admins/customers so admin/user creation persists in UI
    try {
      const rawAdmins = localStorage.getItem('bank_admins')
      const admins = rawAdmins ? JSON.parse(rawAdmins) : [{ username: 'admin', password: 'admin' }]

      const rawCust = localStorage.getItem('bank_customers')
      const customers = rawCust ? JSON.parse(rawCust) : [{ username: 'cust1', password: 'pass', cardNumber: '4123456789012345' }]

      const isAdmin = admins.find((a:any) => a.username === username && a.password === password)
      if (isAdmin) { onLogin({ username, role: 'ADMIN'}) ; return }

      const isCust = customers.find((c:any) => c.username === username && c.password === password)
      if (isCust) { onLogin({ username, role: 'CUSTOMER'}) ; return }

      alert('Invalid credentials – use admin/admin or create new users in Admin dashboard')
    } catch (err) {
      // fallback default
      if (username === 'admin' && password === 'admin') onLogin({ username, role: 'ADMIN' })
      else if (username === 'cust1' && password === 'pass') onLogin({ username, role: 'CUSTOMER' })
      else alert('Invalid credentials – use admin/admin or cust1/pass')
    }
  }

  return (
    <div className="page center">
      <div className="card">
        <h2>Banking POC — Login</h2>
        <form onSubmit={handleSubmit}>
          <div>
            <input placeholder="username" value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          <div>
            <input placeholder="password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <div>
            <button type="submit">Login</button>
          </div>
        </form>
        <small>Customer: cust1/pass | Admin: admin/admin</small>
      </div>
    </div>
  )
}
