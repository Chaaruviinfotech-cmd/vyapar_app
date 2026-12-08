
import React, { useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { MdDelete } from 'react-icons/md';

const API_URL = 'http://localhost:5001/api';

function ClientPanel({ waConnected = false }) {
    const [clients, setClients] = useState(() => {
        return JSON.parse(localStorage.getItem('clients') || '[]');
    });

    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [selectedClient, setSelectedClient] = useState(null);
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);

    const [messages, setMessages] = useState([]);

    const saveClients = (data) => {
        setClients(data);
        localStorage.setItem('clients', JSON.stringify(data));
    };

    const addClient = (e) => {
        e.preventDefault();

        if (!name.trim() || !/^[0-9]{10,15}$/.test(phone)) {
            alert('Enter valid client name and mobile number');
            return;
        }

        const exists = clients.some(c => c.phone === phone);

        if (exists) {
            alert('Client already exists');
            return;
        }

        const newClient = {
            id: Date.now(),
            name: name.trim(),
            phone
        };

        saveClients([...clients, newClient]);

        setName('');
        setPhone('');
    };

    const deleteClient = (id) => {
        if (!window.confirm('Delete this client?')) return;

        saveClients(clients.filter(c => c.id !== id));

        if (selectedClient?.id === id) {
            setSelectedClient(null);
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();

        if (!message.trim() || !selectedClient) return;

        if (!waConnected) {
            alert('Please connect WhatsApp first');
            return;
        }

        setSending(true);

        try {
            const response = await fetch(`${API_URL}/send-message`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    businessId: 'MY_SHOP_01',
                    phone: selectedClient.phone,
                    message: message.trim()
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Message failed');
            }

            setMessages(prev => [
                ...prev,
                {
                    clientId: selectedClient.id,
                    text: message.trim(),
                    time: new Date().toLocaleTimeString()
                }
            ]);

            setMessage('');

        } catch (error) {
            alert(error.message);
        } finally {
            setSending(false);
        }
    };

    const clientMessages = messages.filter(
        m => m.clientId === selectedClient?.id
    );

    return (
        <div className="client-panel">

            <div className="client-panel-header">
                <div>
                    <h2>Client Management</h2>
                    <p>Manage clients and send WhatsApp messages</p>
                </div>

                <span className={waConnected ? 'wa-online' : 'wa-offline'}>
                    {waConnected ? '● WhatsApp Connected' : '● WhatsApp Disconnected'}
                </span>
            </div>

            <div className="client-grid">

                {/* ADD CLIENT */}
                <div className="client-card">
                    <h3>+ Add New Client</h3>

                    <form onSubmit={addClient}>
                        <label>Client Name</label>
                        <input
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Enter client name"
                            required
                        />

                        <label>Mobile Number</label>
                        <input
                            value={phone}
                            onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                            placeholder="Enter WhatsApp number"
                            maxLength={15}
                            required
                        />

                        <button className="add-client-btn" type="submit">
                            Add Client
                        </button>
                    </form>
                </div>

                {/* CLIENT LIST */}
                <div className="client-card">
                    <div className="client-list-heading">
                        <h3>Clients</h3>
                        <span>{clients.length} Total</span>
                    </div>

                    <div className="client-list">
                        {clients.length === 0 ? (
                            <p className="empty-client">
                                No clients added yet.
                            </p>
                        ) : (
                            clients.map(client => (
                                <div className="client-item" key={client.id}>
                                    <div className="client-avatar">
                                        {client.name.charAt(0).toUpperCase()}
                                    </div>

                                    <div className="client-info">
                                        <strong>{client.name}</strong>
                                        <span>{client.phone}</span>
                                    </div>

                                    <button
                                        className="whatsapp-btn"
                                        title="Send WhatsApp Message"
                                        onClick={() => setSelectedClient(client)}
                                    >
                                        <FaWhatsapp />
                                    </button>

                                    <button
                                        className="delete-client-btn"
                                        title="Delete Client"
                                        onClick={() => deleteClient(client.id)}
                                    >
                                       <MdDelete />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>

            {/* MESSAGE COMPOSER */}
            {selectedClient && (
                <div className="chat-card">

                    <div className="chat-header">
                        <div>
                            <h3>{selectedClient.name}</h3>
                            <span>{selectedClient.phone}</span>
                        </div>

                        <button onClick={() => setSelectedClient(null)}>
                            ✕
                        </button>
                    </div>

                    <div className="chat-body">
                        {clientMessages.length === 0 ? (
                            <p className="empty-client">
                                Start a conversation with {selectedClient.name}
                            </p>
                        ) : (
                            clientMessages.map((msg, index) => (
                                <div className="sent-message" key={index}>
                                    <p>{msg.text}</p>
                                    <small>{msg.time} ✓</small>
                                </div>
                            ))
                        )}
                    </div>

                    <form className="chat-input" onSubmit={sendMessage}>
                        <input
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                            placeholder="Type your message..."
                            disabled={sending}
                        />

                        <button type="submit" disabled={sending || !message.trim()}>
                            {sending ? 'Sending...' : '➤ Send'}
                        </button>
                    </form>

                </div>
            )}

        </div>
    );
}

export default ClientPanel;
