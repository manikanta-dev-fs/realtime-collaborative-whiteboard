import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';

const Canvas = forwardRef(({ color, brushSize, tool, fillShape, onDraw, onCursorMove }, ref) => {
    const canvasRef = useRef(null);
    const contextRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const lastPoint = useRef({ x: 0, y: 0 });
    const snapshotRef = useRef(null);

    // Text/Note Input State
    const [inputState, setInputState] = useState({ x: 0, y: 0, text: '', visible: false, type: 'text' });
    const inputRef = useRef(null);

    // Remote Cursors State
    const [remoteCursors, setRemoteCursors] = useState({});
    const cursorThrottleRef = useRef(null);

    // Undo/Redo History Stack
    const [history, setHistory] = useState([]);
    const [historyStep, setHistoryStep] = useState(-1);

    // Scale for high DPI displays
    const prepareCanvas = () => {
        const canvas = canvasRef.current;
        const parent = canvas.parentElement;
        const rect = parent.getBoundingClientRect();

        // Setup internal resolution
        canvas.width = rect.width;
        canvas.height = rect.height;

        // Setup context
        const ctx = canvas.getContext('2d');
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = color;
        ctx.lineWidth = brushSize;
        contextRef.current = ctx;
    };

    useEffect(() => {
        prepareCanvas();
        // Handle window resize
        const handleResize = () => {
            // resizing logic could go here
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (contextRef.current) {
            contextRef.current.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
            contextRef.current.lineWidth = brushSize;
            contextRef.current.fillStyle = color;
        }
    }, [color, brushSize, tool, fillShape]);

    // Save state to history after drawing
    const saveToHistory = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const imageData = canvas.toDataURL();
        setHistory(prev => {
            // Remove any forward history if we're not at the end
            const newHistory = prev.slice(0, historyStep + 1);
            // Add new state
            newHistory.push(imageData);
            // Limit history to 50 states
            if (newHistory.length > 50) newHistory.shift();
            return newHistory;
        });
        setHistoryStep(prev => Math.min(prev + 1, 49));
    };

    const handleMouseMove = ({ nativeEvent }) => {
        const { offsetX, offsetY } = nativeEvent;

        // Throttle cursor position updates (send every 50ms max)
        if (onCursorMove) {
            if (cursorThrottleRef.current) {
                clearTimeout(cursorThrottleRef.current);
            }
            cursorThrottleRef.current = setTimeout(() => {
                onCursorMove(offsetX, offsetY);
            }, 50);
        }
    };

    const startDrawing = ({ nativeEvent }) => {
        const { offsetX, offsetY } = nativeEvent;

        if (tool === 'text' || tool === 'note') {
            if (inputState.visible) {
                // Convert existing input to stroke before moving
                commitInput();
            }
            setInputState({ x: offsetX, y: offsetY, text: '', visible: true, type: tool });
            setTimeout(() => inputRef.current?.focus(), 50); // Be async to allow render
            return;
        }

        lastPoint.current = { x: offsetX, y: offsetY };
        setIsDrawing(true);

        const ctx = contextRef.current;
        // Save state for shape preview
        if (['rectangle', 'circle', 'triangle', 'line'].includes(tool)) {
            snapshotRef.current = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);
        } else {
            ctx.beginPath();
            ctx.moveTo(offsetX, offsetY);
        }
    };

    const commitInput = () => {
        if (!inputState.visible || !inputState.text.trim()) {
            setInputState(prev => ({ ...prev, visible: false }));
            return;
        }

        const { x, y, text, type } = inputState;

        // Draw locally
        const ctx = contextRef.current;
        ctx.font = type === 'note' ? '16px sans-serif' : '20px sans-serif';
        ctx.textBaseline = 'top';

        if (type === 'note') {
            // Draw Sticky Note Background
            ctx.fillStyle = '#fef3c7'; // Amber-100
            ctx.fillRect(x, y, 150, 150);
            ctx.strokeStyle = '#d97706';
            ctx.strokeRect(x, y, 150, 150);

            ctx.fillStyle = '#000000';
            // Simple text wrap (very basic)
            ctx.fillText(text, x + 10, y + 10);
        } else {
            // Text Tool
            ctx.fillStyle = color;
            ctx.fillText(text, x, y);
        }

        // Broadcast
        onDraw({
            tool: type,
            x: x,
            y: y,
            text: text,
            color: color,
            size: brushSize // font size?
        });

        setInputState(prev => ({ ...prev, visible: false, text: '' }));
    };

    const draw = ({ nativeEvent }) => {
        if (!isDrawing) return;
        const { offsetX, offsetY } = nativeEvent;
        const ctx = contextRef.current;

        const startX = lastPoint.current.x;
        const startY = lastPoint.current.y;

        if (tool === 'brush' || tool === 'eraser') {
            ctx.lineTo(offsetX, offsetY);
            ctx.stroke();

            // Broadcast points immediately for fluid drawing
            onDraw({
                x1: startX, y1: startY, x2: offsetX, y2: offsetY,
                color, size: brushSize, tool
            });

            // Update last point
            lastPoint.current = { x: offsetX, y: offsetY };

        } else if (['rectangle', 'circle', 'triangle', 'line'].includes(tool)) {
            // Restore original image to clear previous preview
            ctx.putImageData(snapshotRef.current, 0, 0);

            ctx.beginPath();
            ctx.fillStyle = color; // Ensure fill style is current color

            if (tool === 'rectangle') {
                ctx.rect(startX, startY, offsetX - startX, offsetY - startY);
                if (fillShape) ctx.fill();
            } else if (tool === 'circle') {
                const radius = Math.sqrt(Math.pow(offsetX - startX, 2) + Math.pow(offsetY - startY, 2));
                ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
                if (fillShape) ctx.fill();
            } else if (tool === 'triangle') {
                ctx.moveTo(startX, startY + (offsetY - startY)); // Bottom left
                ctx.lineTo(startX + (offsetX - startX) / 2, startY); // Top center
                ctx.lineTo(offsetX, offsetY); // Bottom right
                ctx.closePath();
                if (fillShape) ctx.fill();
            } else if (tool === 'line') {
                ctx.moveTo(startX, startY);
                ctx.lineTo(offsetX, offsetY);
            }

            ctx.stroke();
        }
    };

    const finishDrawing = ({ nativeEvent }) => {
        if (!isDrawing) return;
        setIsDrawing(false);
        contextRef.current.closePath();

        const { offsetX, offsetY } = nativeEvent;
        const startX = lastPoint.current.x;
        const startY = lastPoint.current.y;

        // For shapes, we broadcast the final result only
        if (['rectangle', 'circle', 'triangle', 'line'].includes(tool)) {
            onDraw({
                x1: startX, y1: startY, x2: offsetX, y2: offsetY,
                color, size: brushSize, tool,
                fill: fillShape
            });
        }

        // Save current canvas state to history
        saveToHistory();
    };

    // Add handler for remote shape drawing
    useImperativeHandle(ref, () => ({
        drawRemoteStroke: ({ x1, y1, x2, y2, color, size, tool, fill, text }) => {
            const ctx = contextRef.current;
            if (!ctx) return;

            ctx.save();
            ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
            ctx.lineWidth = size;
            ctx.fillStyle = color;
            ctx.beginPath();

            if (tool === 'brush' || tool === 'eraser') {
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            } else if (tool === 'line') {
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            } else if (tool === 'rectangle') {
                ctx.rect(x1, y1, x2 - x1, y2 - y1);
                if (fill) ctx.fill();
                ctx.stroke();
            } else if (tool === 'circle') {
                const radius = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
                ctx.arc(x1, y1, radius, 0, 2 * Math.PI);
                if (fill) ctx.fill();
                ctx.stroke();
            } else if (tool === 'triangle') {
                ctx.moveTo(x1, y2);
                ctx.lineTo(x1 + (x2 - x1) / 2, y1);
                ctx.lineTo(x2, y2);
                ctx.closePath();
                if (fill) ctx.fill();
                ctx.stroke();
            } else if (tool === 'text') {
                ctx.font = '20px sans-serif';
                ctx.fillStyle = color;
                ctx.textBaseline = 'top';
                ctx.fillText(text || '', x1, y1);
            } else if (tool === 'note') {
                ctx.fillStyle = '#fef3c7';
                ctx.fillRect(x1, y1, 150, 150);
                ctx.strokeStyle = '#d97706';
                ctx.strokeRect(x1, y1, 150, 150);
                ctx.fillStyle = '#000000';
                ctx.font = '16px sans-serif';
                ctx.fillText(text || '', x1 + 10, y1 + 10);
            }

            ctx.closePath();
            ctx.restore();
        },
        updateRemoteCursor: (userId, x, y, userName) => {
            setRemoteCursors(prev => ({
                ...prev,
                [userId]: { x, y, userName, timestamp: Date.now() }
            }));
        },
        removeRemoteCursor: (userId) => {
            setRemoteCursors(prev => {
                const newCursors = { ...prev };
                delete newCursors[userId];
                return newCursors;
            });
        },
        undo: () => {
            if (historyStep > 0) {
                const canvas = canvasRef.current;
                const ctx = contextRef.current;
                const img = new Image();

                setHistoryStep(prev => prev - 1);
                const prevImageData = history[historyStep - 1];

                img.onload = () => {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0);
                };
                img.src = prevImageData;

                return true;
            }
            return false;
        },
        redo: () => {
            if (historyStep < history.length - 1) {
                const canvas = canvasRef.current;
                const ctx = contextRef.current;
                const img = new Image();

                setHistoryStep(prev => prev + 1);
                const nextImageData = history[historyStep + 1];

                img.onload = () => {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0);
                };
                img.src = nextImageData;

                return true;
            }
            return false;
        },
        clear: () => {
            const canvas = canvasRef.current;
            const ctx = contextRef.current;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            saveToHistory();
        },
        getCanvas: () => canvasRef.current
    }));

    return (
        <div className="canvas-container">
            <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseUp={finishDrawing}
                onMouseMove={(e) => {
                    draw(e);
                    handleMouseMove(e);
                }}
                onMouseLeave={finishDrawing}
                style={{ display: 'block', width: '100%', height: '100%' }}
            />

            {/* Text Input Overlay */}
            {inputState.visible && (
                <div
                    style={{
                        position: 'absolute',
                        left: inputState.x,
                        top: inputState.y,
                        zIndex: 10,
                    }}
                >
                    {inputState.type === 'note' ? (
                        <div style={{
                            width: '150px',
                            height: '150px',
                            background: '#fef3c7',
                            border: '1px solid #d97706',
                            padding: '10px',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}>
                            <textarea
                                ref={inputRef}
                                value={inputState.text}
                                onChange={(e) => setInputState(prev => ({ ...prev, text: e.target.value }))}
                                onBlur={commitInput}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        commitInput();
                                    }
                                    if (e.key === 'Escape') {
                                        setInputState(prev => ({ ...prev, visible: false }));
                                    }
                                }}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    background: 'transparent',
                                    border: 'none',
                                    resize: 'none',
                                    outline: 'none',
                                    fontFamily: 'sans-serif',
                                    fontSize: '16px'
                                }}
                                placeholder="Type a note..."
                            />
                        </div>
                    ) : (
                        <input
                            ref={inputRef}
                            value={inputState.text}
                            onChange={(e) => setInputState(prev => ({ ...prev, text: e.target.value }))}
                            onBlur={commitInput}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    commitInput();
                                }
                                if (e.key === 'Escape') {
                                    setInputState(prev => ({ ...prev, visible: false }));
                                }
                            }}
                            style={{
                                background: 'transparent',
                                border: '1px solid #3b82f6',
                                padding: '4px',
                                color: color,
                                fontSize: '20px',
                                outline: 'none',
                                minWidth: '100px'
                            }}
                            autoFocus
                        />
                    )}
                </div>
            )}

            {/* Remote Cursors Overlay */}
            {Object.entries(remoteCursors).map(([userId, cursor]) => (
                <div
                    key={userId}
                    style={{
                        position: 'absolute',
                        left: cursor.x,
                        top: cursor.y,
                        pointerEvents: 'none',
                        zIndex: 1000,
                        transform: 'translate(-2px, -2px)'
                    }}
                >
                    {/* Cursor Icon */}
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path
                            d="M5.65376 12.3673L13.0564 5.22192C13.8447 4.45933 15.1358 5.11254 15.0091 6.21376L14.4489 11.7357C14.3978 12.2251 14.7494 12.6681 15.2388 12.7192L20.7607 13.2794C21.862 13.4061 22.5152 14.6972 21.7526 15.4855L14.3471 22.8899C13.5847 23.6525 12.2936 22.9993 12.4203 21.8981L12.9805 16.3762C13.0316 15.8868 12.68 15.4438 12.1906 15.3927L6.66873 14.8325C5.56751 14.7058 4.91431 13.4147 5.67689 12.6268L5.65376 12.3673Z"
                            fill={`hsl(${(cursor.userName?.charCodeAt(0) || 0) * 137.5 % 360}, 70%, 50%)`}
                            stroke="white"
                            strokeWidth="1"
                        />
                    </svg>
                    {/* User Name Label */}
                    <div style={{
                        position: 'absolute',
                        top: '24px',
                        left: '12px',
                        background: `hsl(${(cursor.userName?.charCodeAt(0) || 0) * 137.5 % 360}, 70%, 50%)`,
                        color: 'white',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: '500',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}>
                        {cursor.userName}
                    </div>
                </div>
            ))}
        </div>
    );
});

export default Canvas;
