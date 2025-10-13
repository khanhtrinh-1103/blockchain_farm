// roomService.js
import api from './axiosInstance';
import Config from 'react-native-config';


export const roomService = {
  async getRooms() {
    try {
      const response = await api.get('/api/room', {baseURL: Config.API_URL});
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
        baseURL: Config.API_URL,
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
        baseURL: Config.API_URL,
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
        baseURL: Config.API_URL,
      });
      return response.data;
    } catch (error) {
      console.error('❌ Lỗi khi xóa room:', error);
      throw error;
    }
  },
};
