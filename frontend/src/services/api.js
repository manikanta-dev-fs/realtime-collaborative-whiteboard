import axios from 'axios';

const API_URL = '/api';

export const createRoom = async () => {
    try {
        const response = await axios.post(`${API_URL}/rooms/`, {});
        return response.data;
    } catch (error) {
        console.error("API Error creating room:", error);
        throw error;
    }
};

export const getRoom = async (roomId) => {
    const response = await axios.get(`${API_URL}/rooms/${roomId}`);
    return response.data;
};

export const getRoomStrokes = async (roomId) => {
    const response = await axios.get(`${API_URL}/rooms/${roomId}/strokes`);
    return response.data;
};
