import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRoom } from '../services/api';
import { PenTool, KeyRound, Sparkles } from 'lucide-react';

const Home = () => {
    const [roomId, setRoomId] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleCreateRoom = async () => {
        setIsLoading(true);
        try {
            const room = await createRoom();
            navigate(`/room/${room.id}`);
        } catch (error) {
            console.error('Failed to create room:', error);
            alert('Error creating room. Please ensure backend is running.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleJoinRoom = (e) => {
        e.preventDefault();
        if (roomId.trim()) {
            navigate(`/room/${roomId}`);
        }
    };

    return (
        <div style={{
            height: '100vh',
            background: 'radial-gradient(circle at top right, #1e293b, #0f172a)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
        }}>
            <div style={{
                background: 'rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(10px)',
                padding: '3rem',
                borderRadius: '24px',
                border: '1px solid rgba(255,255,255,0.1)',
                width: '100%',
                maxWidth: '480px',
                textAlign: 'center',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
                <div style={{
                    background: 'linear-gradient(135deg, #6366f1, #a855f7, #ec4899)',
                    width: '80px',
                    height: '80px',
                    borderRadius: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem auto',
                    boxShadow: '0 0 20px rgba(168, 85, 247, 0.4)'
                }}>
                    <PenTool size={40} color="white" />
                </div>

                <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
                    Collaborative Board
                </h1>
                <p style={{ color: '#94a3b8', marginBottom: '2.5rem' }}>
                    Draw, sketch, and collaborate in real-time.
                </p>

                <button
                    onClick={handleCreateRoom}
                    disabled={isLoading}
                    style={{
                        width: '100%',
                        padding: '1rem',
                        background: 'white',
                        color: 'black',
                        fontSize: '1rem',
                        fontWeight: '600',
                        borderRadius: '12px',
                        border: 'none',
                        cursor: isLoading ? 'wait' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        marginBottom: '2rem',
                        transition: 'transform 0.2s'
                    }}
                    onMouseOver={e => !isLoading && (e.currentTarget.style.transform = 'scale(1.02)')}
                    onMouseOut={e => !isLoading && (e.currentTarget.style.transform = 'scale(1)')}
                >
                    <Sparkles size={18} />
                    {isLoading ? 'Creating Magic...' : 'Create New Board'}
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
                    <span style={{ color: '#64748b', fontSize: '0.875rem', fontWeight: '500' }}>OR JOIN EXISTING</span>
                    <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
                </div>

                <form onSubmit={handleJoinRoom} style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <KeyRound size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                        <input
                            type="text"
                            placeholder="Enter Room Code"
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.875rem 1rem 0.875rem 2.5rem',
                                background: 'rgba(15, 23, 42, 0.6)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '12px',
                                color: 'white',
                                outline: 'none',
                                fontSize: '1rem',
                                boxSizing: 'border-box' // Fix padding width issue
                            }}
                        />
                    </div>
                    <button
                        type="submit"
                        style={{
                            background: 'rgba(255,255,255,0.1)',
                            color: 'white',
                            padding: '0 1.5rem',
                            borderRadius: '12px',
                            fontWeight: '600',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}
                    >
                        Join
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Home;
