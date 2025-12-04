function TransactionList({ transactions }) {
    return (
        <div className="card">
            <h3>Recent Transactions</h3>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Date</th>
                        <th>Sender</th>
                        <th>Recipient</th>
                        <th>Amount</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {transactions.map(tx => (
                        <tr key={tx.id}>
                            <td>{tx.id.substring(0, 8)}...</td>
                            <td>{new Date(tx.timestamp).toLocaleString()}</td>
                            <td>{tx.senderBank}</td>
                            <td>{tx.recipientBank}</td>
                            <td>{tx.amount.toFixed(2)} {tx.currency}</td>
                            <td>
                                <span className={`status-badge ${tx.status.toLowerCase()}`}>
                                    {tx.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default TransactionList
