class WebSocketService {
    constructor() {
        this.socket = null;
        this.messageHandlers = [];
        this.userJoinedHandlers = [];
        this.userLeftHandlers = [];
    }

    connect(roomId, token = null) {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';

        let wsUrl;
        if (import.meta.env.DEV) {
            // Include token as query parameter
            wsUrl = `ws://${window.location.hostname}:8000/ws/${roomId}${token ? `?token=${token}` : ''}`;
        } else {
            wsUrl = `${protocol}//${window.location.host}/ws/${roomId}${token ? `?token=${token}` : ''}`;
        }

        this.socket = new WebSocket(wsUrl);

        this.socket.onopen = () => {
            console.log('WebSocket Connected');
        };

        this.socket.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data);

                // Handle special events
                if (message.type === 'user_joined') {
                    this.userJoinedHandlers.forEach(handler => handler(message.payload.user));
                } else if (message.type === 'user_left') {
                    this.userLeftHandlers.forEach(handler => handler(message.payload.user));
                } else if (message.type === 'cursor') {
                    // Handle cursor movement
                    this.messageHandlers.forEach(handler => handler(message));
                } else {
                    // Regular messages (draw, clear, etc.)
                    this.messageHandlers.forEach(handler => handler(message));
                }
            } catch (e) {
                console.error('Error parsing message:', e);
            }
        };

        this.socket.onclose = () => {
            console.log('WebSocket Disconnected');
        };

        this.socket.onerror = (error) => {
            console.error('WebSocket Error:', error);
        };
    }

    sendMessage(message) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify(message));
        } else {
            console.warn('WebSocket not connected');
        }
    }

    sendCursorPosition(x, y) {
        this.sendMessage({
            type: 'cursor',
            payload: { x, y }
        });
    }

    onMessage(handler) {
        this.messageHandlers.push(handler);
        return () => {
            this.messageHandlers = this.messageHandlers.filter(h => h !== handler);
        };
    }

    onUserJoined(handler) {
        this.userJoinedHandlers.push(handler);
        return () => {
            this.userJoinedHandlers = this.userJoinedHandlers.filter(h => h !== handler);
        };
    }

    onUserLeft(handler) {
        this.userLeftHandlers.push(handler);
        return () => {
            this.userLeftHandlers = this.userLeftHandlers.filter(h => h !== handler);
        };
    }

    disconnect() {
        if (this.socket) {
            this.socket.close();
            this.socket = null;
        }
    }
}

export const wsService = new WebSocketService();
