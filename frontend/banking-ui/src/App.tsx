import React, { useState } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import Login from './pages/Login'
import CustomerDashboard from './pages/CustomerDashboard'
import AdminDashboard from './pages/AdminDashboard'

export type User = { username: string; role: 'ADMIN' | 'CUSTOMER' }

function App() {
  const [user, setUser] = useState<User | null>(null)
  const navigate = useNavigate()

  const onLogin = (u: User) => {
    setUser(u)
    if (u.role === 'ADMIN') navigate('/admin/dashboard')
    else navigate('/customer/dashboard')
  }

  React.useEffect(() => {
    // initialize default admin/customer accounts for the POC if not present
    try {
      if (!localStorage.getItem('bank_admins')) localStorage.setItem('bank_admins', JSON.stringify([{ username: 'admin', password: 'admin' }]))
      if (!localStorage.getItem('bank_customers')) localStorage.setItem('bank_customers', JSON.stringify([{ username: 'cust1', password: 'pass', cardNumber: '4123456789012345' }]))
    } catch (e) { /* ignore */ }
  }, [])

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login onLogin={onLogin} />} />
      <Route path="/customer/dashboard" element={user && user.role === 'CUSTOMER' ? <CustomerDashboard user={user} /> : <Navigate to="/login" />} />
      <Route path="/admin/dashboard" element={user && user.role === 'ADMIN' ? <AdminDashboard user={user} /> : <Navigate to="/login" />} />
    </Routes>
  )
}

export default App
