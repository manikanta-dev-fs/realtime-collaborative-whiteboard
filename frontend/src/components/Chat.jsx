import React, { useState, useEffect, useRef } from 'react';
import { wsService } from '../services/websocket';
import { MessageSquare, X, Send } from 'lucide-react';

const Chat = ({ roomId }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        const unsubscribe = wsService.onMessage((message) => {
            if (message.type === 'chat') {
                setMessages(prev => [...prev, { text: message.payload, isMe: false, timestamp: new Date() }]);
                scrollToBottom();
            }
        });
        return unsubscribe;
    }, []);

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        // Send to WS
        wsService.sendMessage({
            type: 'chat',
            room_id: roomId,
            payload: newMessage
        });

        // Add to local state
        setMessages(prev => [...prev, { text: newMessage, isMe: true, timestamp: new Date() }]);
        setNewMessage('');
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                style={{
                    position: 'fixed',
                    bottom: '20px',
                    left: '20px',
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    background: '#6366f1',
                    color: 'white',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}
            >
                <MessageSquare size={24} />
            </button>
        );
    }

    return (
        <div style={{
            position: 'fixed',
            bottom: '20px',
            left: '20px',
            width: '320px',
            height: '400px',
            background: 'rgba(30, 41, 59, 0.95)',
            backdropFilter: 'blur(10px)',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1000,
            overflow: 'hidden'
        }}>
            {/* Header */}
            <div style={{
                padding: '1rem',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'rgba(255, 255, 255, 0.02)'
            }}>
                <span style={{ fontWeight: '600', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MessageSquare size={16} /> Room Chat
                </span>
                <button
                    onClick={() => setIsOpen(false)}
                    style={{ background: 'transparent', border: 'none', color: '#94a3b8', padding: '4px' }}
                >
                    <X size={16} />
                </button>
            </div>

            {/* Messages Area */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem'
            }}>
                {messages.length === 0 && (
                    <div style={{ textAlign: 'center', color: '#64748b', fontSize: '0.875rem', marginTop: 'auto', marginBottom: 'auto' }}>
                        Start the conversation!
                    </div>
                )}
                {messages.map((msg, idx) => (
                    <div
                        key={idx}
                        style={{
                            alignSelf: msg.isMe ? 'flex-end' : 'flex-start',
                            maxWidth: '80%',
                            background: msg.isMe ? '#6366f1' : '#334155',
                            color: 'white',
                            padding: '0.5rem 0.75rem',
                            borderRadius: msg.isMe ? '12px 12px 0 12px' : '12px 12px 12px 0',
                            fontSize: '0.9rem',
                            wordBreak: 'break-word',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                        }}
                    >
                        {msg.text}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form
                onSubmit={handleSend}
                style={{
                    padding: '1rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    gap: '0.5rem'
                }}
            >
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    style={{
                        flex: 1,
                        background: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        padding: '0.5rem 0.75rem',
                        color: 'white',
                        outline: 'none',
                        fontSize: '0.9rem'
                    }}
                />
                <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    style={{
                        background: newMessage.trim() ? '#6366f1' : '#334155',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        width: '36px',
                        height: '36px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: newMessage.trim() ? 'pointer' : 'default',
                        transition: 'background 0.2s'
                    }}
                >
                    <Send size={16} />
                </button>
            </form>
        </div>
    );
};

export default Chat;
