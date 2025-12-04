import { useState, useEffect } from 'react'
import AccountForm from './components/AccountForm'
import AccountList from './components/AccountList'
import './App.css'

function App() {
  const [accounts, setAccounts] = useState([])
  const API_URL = 'http://localhost:8080/accounts'

  const fetchAccounts = async () => {
    try {
      const response = await fetch(API_URL)
      const data = await response.json()
      setAccounts(data)
    } catch (error) {
      console.error('Error fetching accounts:', error)
    }
  }

  useEffect(() => {
    fetchAccounts()
  }, [])

  return (
    <div className="container">
      <h1>🏦 React Bank</h1>
      <AccountForm onAccountCreated={fetchAccounts} apiUrl={API_URL} />
      <AccountList accounts={accounts} onTransactionComplete={fetchAccounts} apiUrl={API_URL} />
    </div>
  )
}

export default App
