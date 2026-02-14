import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createRoom } from '../services/api';
import { Plus, LogOut, Users, Video } from 'lucide-react';

const Dashboard = () => {
    const [rooms, setRooms] = useState([]);
    const [joinCode, setJoinCode] = useState('');
    const [loading, setLoading] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleCreateRoom = async () => {
        setLoading(true);
        try {
            const room = await createRoom();
            navigate(`/room/${room.id}`);
        } catch (error) {
            console.error('Failed to create room:', error);
            alert('Error creating room. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleJoinRoom = () => {
        if (joinCode.trim()) {
            navigate(`/room/${joinCode.trim()}`);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '20px'
        }}>
            {/* Header */}
            <div style={{
                maxWidth: '1200px',
                margin: '0 auto',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '40px'
            }}>
                <div>
                    <h1 style={{ color: 'white', margin: '0', fontSize: '32px' }}>
                        <Video size={32} style={{ verticalAlign: 'middle', marginRight: '10px' }} />
                        Collaborative Whiteboard
                    </h1>
                    <p style={{ color: 'rgba(255,255,255,0.8)', margin: '8px 0 0 42px' }}>
                        Welcome, {user?.name}!
                    </p>
                </div>
                <button
                    onClick={logout}
                    style={{
                        background: 'rgba(255,255,255,0.2)',
                        border: '2px solid white',
                        color: 'white',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '16px',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <LogOut size={18} />
                    Logout
                </button>
            </div>

            {/* Main Content */}
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '20px',
                    marginBottom: '40px'
                }}>
                    {/* Create Room Card */}
                    <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        padding: '30px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}>
                        <h2 style={{ margin: '0 0 20px', color: '#1a202c', fontSize: '24px' }}>
                            Create New Room
                        </h2>
                        <p style={{ color: '#718096', marginBottom: '20px' }}>
                            Start a new collaborative whiteboard session
                        </p>
                        <button
                            onClick={handleCreateRoom}
                            disabled={loading}
                            style={{
                                width: '100%',
                                background: loading ? '#a5b4fc' : '#667eea',
                                color: 'white',
                                border: 'none',
                                padding: '14px',
                                borderRadius: '8px',
                                fontSize: '16px',
                                fontWeight: '600',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px'
                            }}
                        >
                            <Plus size={20} />
                            {loading ? 'Creating...' : 'Create Room'}
                        </button>
                    </div>

                    {/* Join Room Card */}
                    <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        padding: '30px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}>
                        <h2 style={{ margin: '0 0 20px', color: '#1a202c', fontSize: '24px' }}>
                            Join Room
                        </h2>
                        <p style={{ color: '#718096', marginBottom: '20px' }}>
                            Enter a room code to join
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <input
                                type="text"
                                value={joinCode}
                                onChange={(e) => setJoinCode(e.target.value)}
                                placeholder="Enter room code"
                                onKeyPress={(e) => e.key === 'Enter' && handleJoinRoom()}
                                style={{
                                    flex: 1,
                                    padding: '14px',
                                    border: '2px solid #e2e8f0',
                                    borderRadius: '8px',
                                    fontSize: '16px',
                                    outline: 'none'
                                }}
                            />
                            <button
                                onClick={handleJoinRoom}
                                style={{
                                    background: '#10b981',
                                    color: 'white',
                                    border: 'none',
                                    padding: '14px 24px',
                                    borderRadius: '8px',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                <Users size={20} />
                                Join
                            </button>
                        </div>
                    </div>
                </div>

                {/* Info Section */}
                <div style={{
                    background: 'rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '16px',
                    padding: '30px',
                    border: '1px solid rgba(255,255,255,0.2)'
                }}>
                    <h3 style={{ color: 'white', margin: '0 0 16px', fontSize: '20px' }}>
                        Quick Start Guide
                    </h3>
                    <ul style={{ color: 'rgba(255,255,255,0.9)', lineHeight: '1.8', paddingLeft: '20px' }}>
                        <li>Create a new room to start drawing</li>
                        <li>Share the room code with others to collaborate</li>
                        <li>Use the toolbar to select drawing tools</li>
                        <li>Your work is automatically saved</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
