import { useState, useEffect } from 'react'
import PaymentForm from './components/PaymentForm'
import TransactionList from './components/TransactionList'
import ChatWindow from './components/ChatWindow'
import './App.css'

function App() {
  const [transactions, setTransactions] = useState([])
  const API_URL = 'http://localhost:8080/payments'

  const fetchTransactions = async () => {
    try {
      const response = await fetch(API_URL)
      const data = await response.json()
      // Sort by date desc
      setTransactions(data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)))
    } catch (error) {
      console.error('Error fetching transactions:', error)
    }
  }

  const seedData = async () => {
    await fetch(`${API_URL}/seed?count=50`, { method: 'POST' })
    fetchTransactions()
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  return (
    <div className="container">
      <header>
        <h1>💳 Global Payment Processor</h1>
        <button onClick={seedData} className="secondary-btn">Generate Mock Traffic</button>
      </header>

      <div className="dashboard-grid">
        <PaymentForm onPaymentCreated={fetchTransactions} apiUrl={API_URL} />
        <TransactionList transactions={transactions} />
      </div>
      <ChatWindow apiUrl={API_URL} />
    </div>
  )
}

export default App
