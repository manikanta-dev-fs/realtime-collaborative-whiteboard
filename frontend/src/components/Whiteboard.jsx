import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import Canvas from './Canvas';
import Toolbar from './Toolbar';
import Chat from './Chat';
import { wsService } from '../services/websocket';
import { getRoomStrokes } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Users } from 'lucide-react';

const Whiteboard = () => {
    const { roomId } = useParams();
    const { token } = useAuth();
    const canvasRef = useRef(null);
    const [activeTool, setActiveTool] = useState('brush');
    const [color, setColor] = useState('#000000');
    const [brushSize, setBrushSize] = useState(5);
    const [fillShape, setFillShape] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [onlineUsers, setOnlineUsers] = useState([]);

    useEffect(() => {
        // Connect to WebSocket with auth token
        wsService.connect(roomId, token);
        setIsConnected(true);

        // Load existing strokes
        const loadHistory = async () => {
            try {
                const strokes = await getRoomStrokes(roomId);
                strokes.forEach(stroke => {
                    const data = stroke.data;
                    canvasRef.current.drawRemoteStroke(data);
                });
            } catch (error) {
                console.error("Failed to load history", error);
            }
        };
        loadHistory();

        // Listen for messages
        const unsubscribe = wsService.onMessage((message) => {
            if (message.type === 'draw') {
                const { payload } = message;
                canvasRef.current.drawRemoteStroke(payload);
            } else if (message.type === 'clear') {
                canvasRef.current.clear();
            } else if (message.type === 'cursor') {
                // Update remote cursor position
                const { payload, user } = message;
                if (user && user.id && payload) {
                    canvasRef.current.updateRemoteCursor(user.id, payload.x, payload.y, user.name);
                }
            }
        });

        // Listen for user join/leave
        const unsubscribeJoin = wsService.onUserJoined((user) => {
            setOnlineUsers(prev => [...prev.filter(u => u.id !== user.id), user]);
        });

        const unsubscribeLeave = wsService.onUserLeft((user) => {
            setOnlineUsers(prev => prev.filter(u => u.id !== user.id));
        });

        return () => {
            wsService.disconnect();
            unsubscribe();
            unsubscribeJoin();
            unsubscribeLeave();
            setIsConnected(false);
        };
    }, [roomId, token]);

    // Keyboard shortcuts for undo/redo
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                handleUndo();
            } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
                e.preventDefault();
                handleRedo();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleDraw = (strokeData) => {
        // Send to WebSocket
        wsService.sendMessage({
            type: 'draw',
            room_id: roomId,
            payload: strokeData
        });
    };

    const handleCursorMove = (x, y) => {
        // Send cursor position to WebSocket
        wsService.sendCursorPosition(x, y);
    };

    const handleClear = () => {
        if (window.confirm("Are you sure you want to clear the whiteboard?")) {
            canvasRef.current.clear();
            wsService.sendMessage({
                type: 'clear',
                room_id: roomId,
                payload: null
            });
        }
    };

    const handleDownload = () => {
        if (!canvasRef.current) return;

        const canvas = canvasRef.current.getCanvas();
        if (!canvas) return;

        const image = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = image;
        link.download = `whiteboard-${roomId}.png`;
        link.click();
    };

    const handleUndo = () => {
        if (canvasRef.current) {
            canvasRef.current.undo();
        }
    };

    const handleRedo = () => {
        if (canvasRef.current) {
            canvasRef.current.redo();
        }
    };

    return (
        <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Toolbar
                activeTool={activeTool}
                setActiveTool={setActiveTool}
                color={color}
                setColor={setColor}
                brushSize={brushSize}
                setBrushSize={setBrushSize}
                fillShape={fillShape}
                setFillShape={setFillShape}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onClear={handleClear}
                onDownload={handleDownload}
            />
            <Canvas
                ref={canvasRef}
                color={color}
                brushSize={brushSize}
                tool={activeTool}
                fillShape={fillShape}
                onDraw={handleDraw}
                onCursorMove={handleCursorMove}
            />
            <Chat roomId={roomId} />

            {/* User List Panel */}
            {onlineUsers.length > 0 && (
                <div style={{
                    position: 'absolute',
                    top: '20px',
                    right: '20px',
                    background: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    padding: '16px',
                    minWidth: '200px',
                    zIndex: 100
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '12px',
                        color: '#1a202c',
                        fontWeight: '600'
                    }}>
                        <Users size={18} />
                        <span>Online ({onlineUsers.length})</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {onlineUsers.map((user, index) => (
                            <div key={user.id || index} style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px',
                                background: '#f7fafc',
                                borderRadius: '8px'
                            }}>
                                <div style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    background: `hsl(${(user.name?.charCodeAt(0) || 0) * 137.5 % 360}, 70%, 50%)`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    fontWeight: '600',
                                    fontSize: '14px'
                                }}>
                                    {user.name?.charAt(0).toUpperCase() || 'A'}
                                </div>
                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                    <div style={{
                                        fontWeight: '500',
                                        fontSize: '14px',
                                        color: '#2d3748',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                    }}>
                                        {user.name || 'Anonymous'}
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        fontSize: '12px',
                                        color: '#10b981'
                                    }}>
                                        <div style={{
                                            width: '6px',
                                            height: '6px',
                                            borderRadius: '50%',
                                            background: '#10b981'
                                        }}></div>
                                        Active
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div style={{ position: 'fixed', bottom: 10, right: 10, fontSize: '0.8em', opacity: 0.5 }}>
                Room: {roomId} | {isConnected ? 'Connected' : 'Disconnected'}
            </div>
        </div>
    );
};

export default Whiteboard;
