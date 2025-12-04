import { useState } from 'react'

function AccountList({ accounts, onTransactionComplete, apiUrl }) {

    const handleTransaction = async (id, type) => {
        const amount = prompt(`Enter amount to ${type}:`)
        if (!amount || isNaN(amount)) return

        try {
            const response = await fetch(`${apiUrl}/${id}/${type}?amount=${amount}`, { method: 'POST' })
            if (response.ok) {
                onTransactionComplete()
            } else {
                const error = await response.json()
                alert('Transaction failed: ' + (error.message || 'Unknown error'))
            }
        } catch (error) {
            alert('Network error')
        }
    }

    return (
        <div className="card">
            <h3>Accounts</h3>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Owner</th>
                        <th>Balance</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {accounts.map(acc => (
                        <tr key={acc.id}>
                            <td>{acc.id}</td>
                            <td>{acc.owner}</td>
                            <td>${acc.balance.toFixed(2)}</td>
                            <td>
                                <button className="action-btn deposit-btn" onClick={() => handleTransaction(acc.id, 'deposit')}>Deposit</button>
                                <button className="action-btn withdraw-btn" onClick={() => handleTransaction(acc.id, 'withdraw')}>Withdraw</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default AccountList
