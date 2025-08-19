// roomService.js
import api from './axiosInstance';

const ROOM_BASE_URL = 'https://9831cc60c433.ngrok-free.app';

export const roomService = {
  async getRooms() {
    try {
      const response = await api.get('/api/room', {baseURL: ROOM_BASE_URL});
      console.log('✅ Lấy danh sách rooms thành công:', response.data);

      return response.data;
    } catch (error) {
      console.error('❌ Lỗi khi lấy danh sách rooms:', error);
      throw error;
    }
  },

  async createRoom(roomData) {
    console.log('🚀 Gửi yêu cầu tạo room với dữ liệu:', roomData);
    try {
      const response = await api.post('/api/room', roomData, {
        baseURL: ROOM_BASE_URL,
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      console.error('❌ Lỗi khi tạo room:', error.response?.data || error);
      throw error;
    }
  },

  async updateRoom(roomData) {
    try {
      const response = await api.put('/api/room', roomData, {
        baseURL: ROOM_BASE_URL,
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      console.error('❌ Lỗi khi cập nhật room:', error);
      throw error;
    }
  },

  async deleteRoom(roomId) {
    try {
      const response = await api.delete(`/api/room/${roomId}`, {
        baseURL: ROOM_BASE_URL,
      });
      return response.data;
    } catch (error) {
      console.error('❌ Lỗi khi xóa room:', error);
      throw error;
    }
  },
};
