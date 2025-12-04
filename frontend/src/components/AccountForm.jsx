import { useState } from 'react'

function AccountForm({ onAccountCreated, apiUrl }) {
    const [owner, setOwner] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!owner) return

        try {
            await fetch(`${apiUrl}?owner=${encodeURIComponent(owner)}`, { method: 'POST' })
            setOwner('')
            onAccountCreated()
        } catch (error) {
            alert('Error creating account')
        }
    }

    return (
        <div className="card">
            <h3>Create New Account</h3>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Owner Name:</label>
                    <input
                        type="text"
                        value={owner}
                        onChange={(e) => setOwner(e.target.value)}
                        placeholder="e.g. Alice"
                    />
                    <button type="submit">Create Account</button>
                </div>
            </form>
        </div>
    )
}

export default AccountForm
