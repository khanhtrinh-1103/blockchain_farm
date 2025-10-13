import api from './axiosInstance';

// Lấy danh sách tất cả template
export const getAllTemplates = async () => {
  try {
    const response = await api.get('/api/template-device/get-all');
    return response.data;
  } catch (error) {
    console.error('Lỗi khi lấy danh sách template:', error);
    throw error;
  }
};

// Tạo template mới
export const createTemplate = async (formData) => {
  try {
    const response = await api.post('/api/template-device', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('Tạo template :', response.data);
    
    return response.data;
  } catch (error) {
    console.error('Lỗi khi tạo template:', error);
    throw error;
  }
};

// Cập nhật template
export const updateTemplate = async (formData) => {
  console.log('Cập nhật template với dữ liệu:', formData);
  try {
    const response = await api.put('/api/template-device', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Lỗi khi cập nhật template:', error);
    throw error;
  }
};

// Xóa template
export const deleteTemplate = async (id) => {
  try {
    const response = await api.delete(`/api/template-device/${id}`);
    return response.data;
  } catch (error) {
    console.error('Lỗi khi xóa template:', error);
    throw error;
  }
};