import { useState } from 'react'

function PaymentForm({ onPaymentCreated, apiUrl }) {
    const [amount, setAmount] = useState('')
    const [sender, setSender] = useState('')
    const [recipient, setRecipient] = useState('')
    const [currency, setCurrency] = useState('USD')

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!amount || !sender || !recipient) return

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: parseFloat(amount),
                    currency,
                    senderBank: sender,
                    recipientBank: recipient
                })
            })

            if (response.ok) {
                setAmount('')
                setSender('')
                setRecipient('')
                onPaymentCreated()
            } else {
                alert('Payment failed')
            }
        } catch (error) {
            alert('Error creating payment')
        }
    }

    return (
        <div className="card">
            <h3>Initiate Payment</h3>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Amount:</label>
                    <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
                </div>
                <div className="form-group">
                    <label>Currency:</label>
                    <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                    </select>
                </div>
                <div className="form-group">
                    <label>Sender Bank:</label>
                    <input type="text" value={sender} onChange={(e) => setSender(e.target.value)} placeholder="e.g. Chase" />
                </div>
                <div className="form-group">
                    <label>Recipient Bank:</label>
                    <input type="text" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="e.g. BoA" />
                </div>
                <button type="submit">Send Payment</button>
            </form>
        </div>
    )
}

export default PaymentForm
