import { useState, useRef, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

function ChatWindow({ apiUrl }) {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Hi! I can analyze your payments. Ask me things like "Show me total volume by currency" or "List recent failed transactions".' }
    ])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(scrollToBottom, [messages])

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!input.trim()) return

        const userMsg = { role: 'user', text: input }
        setMessages(prev => [...prev, userMsg])
        setInput('')
        setIsLoading(true)

        try {
            const response = await fetch(`${apiUrl.replace('/payments', '/chat')}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg.text })
            })
            const data = await response.json()

            let botResponse = { role: 'bot', text: '', data: null, type: 'text' }

            if (data.error) {
                botResponse.text = `Error: ${data.error}`
            } else if (data.data) {
                if (data.data.length === 0) {
                    botResponse.text = "I found no records matching your request."
                } else {
                    // Analyze data shape for visualization
                    const firstRow = data.data[0]
                    const keys = Object.keys(firstRow)

                    // Heuristic: If we have a String key (Category) and a Number key (Value), try a Chart
                    const stringKey = keys.find(k => typeof firstRow[k] === 'string')
                    // Check for number OR numeric string
                    const numberKey = keys.find(k => {
                        const val = firstRow[k]
                        return typeof val === 'number' || (!isNaN(parseFloat(val)) && isFinite(val))
                    })

                    if (data.data.length > 1 && stringKey && numberKey) {
                        botResponse.type = 'chart'
                        botResponse.data = data.data
                        botResponse.chartConfig = { x: stringKey, y: numberKey }
                        botResponse.text = `Here is the data for ${stringKey} vs ${numberKey}:`
                    } else if (data.data.length === 1 && keys.length === 1) {
                        // Single value
                        botResponse.text = `The result is ${data.data[0][keys[0]]}`
                    } else {
                        // List
                        botResponse.text = `Here is what I found:\n` +
                            data.data.map(row => JSON.stringify(row)).join('\n')
                    }
                }
            } else {
                botResponse.text = "I couldn't understand the result."
            }

            setMessages(prev => [...prev, botResponse])
        } catch (error) {
            setMessages(prev => [...prev, { role: 'bot', text: "Sorry, I'm having trouble connecting to the server." }])
        } finally {
            setIsLoading(false)
        }
    }

    const renderMessageContent = (msg) => {
        if (msg.type === 'chart' && msg.data) {
            return (
                <div style={{ width: '100%', height: 200, marginTop: 10 }}>
                    <p>{msg.text}</p>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={msg.data}>
                            <XAxis dataKey={msg.chartConfig.x} tick={{ fontSize: 10 }} />
                            <YAxis tick={{ fontSize: 10 }} />
                            <Tooltip />
                            <Bar dataKey={msg.chartConfig.y} fill="#3498db">
                                {msg.data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#3498db' : '#2980b9'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )
        }
        return msg.text
    }

    return (
        <div className={`chat-widget ${isOpen ? 'open' : ''}`}>
            <div className="chat-header" onClick={() => setIsOpen(!isOpen)}>
                <span>✨ AI Insights</span>
                <span>{isOpen ? '−' : '+'}</span>
            </div>

            {isOpen && (
                <div className="chat-body">
                    <div className="messages">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`message ${msg.role}`}>
                                {renderMessageContent(msg)}
                            </div>
                        ))}
                        {isLoading && <div className="message bot">Thinking...</div>}
                        <div ref={messagesEndRef} />
                    </div>
                    <form onSubmit={handleSubmit} className="chat-input">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about your data..."
                        />
                        <button type="submit">Send</button>
                    </form>
                </div>
            )}
        </div>
    )
}

export default ChatWindow
