// apiService.js
import axios from 'axios';
import { Alert } from 'react-native';
import { getUserId } from './auth';

const API_BASE_URL = 'https://iot-zz0v.onrender.com/api/work';

const apiService = {
  // Lấy danh sách công việc
  async fetchWorks() {
    try {
      const response = await axios.get(API_BASE_URL);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error('Không thể tải danh sách công việc');
    } catch (error) {
      Alert.alert('❌ Lỗi', 'Không thể kết nối đến server');
      throw error;
    }
  },

  // Tạo công việc mới
  async createWork(workData) {
    try {
      const userId = await getUserId();
      const response = await axios.post(API_BASE_URL, {
        ...workData,
        user_id: userId,
      });
      if (response.data.success) {
        return response.data;
      }
      throw new Error('Không thể tạo công việc');
    } catch (error) {
      Alert.alert('❌ Lỗi', 'Không thể kết nối đến server');
      throw error;
    }
  },
  // Lấy chi tiết công việc
  async getWorkDetail(workId) {
    try {
      const response = await axios.get(`${API_BASE_URL}/${workId}`);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error('Không thể tải chi tiết công việc');
    } catch (error) {
      Alert.alert('❌ Lỗi', 'Không thể kết nối đến server');
      throw error;
    }
  },


  // Cập nhật trạng thái công việc
  async updateWorkStatus(workId, newStatus) {
    try {
      const response = await axios.put(`${API_BASE_URL}/update-status`, {
        workId,
        status: newStatus,
      });
      if (response.data.success) {
        return response.data;
      }
      throw new Error('Không thể cập nhật trạng thái');
    } catch (error) {
      Alert.alert('❌ Lỗi', 'Không thể kết nối đến server');
      throw error;
    }
  },

  // Xóa công việc
  async deleteWork(workId) {
    try {
      const response = await axios.delete(`${API_BASE_URL}/${workId}`);
      if (response.data.success) {
        return response.data;
      }
      throw new Error('Không thể xóa công việc');
    } catch (error) {
      Alert.alert('❌ Lỗi', 'Không thể kết nối đến server');
      throw error;
    }
  },
};

export default apiService;
