import api from './axiosInstance';

// API tạo frame mới
export const createFrame = async (frameData) => {
  try {
    const formData = new FormData();
    formData.append('name', frameData.name);
    formData.append('templateId', frameData.templateId);
    if (frameData.description) {
      formData.append('description', frameData.description);
    }
    if (frameData.type) {
      formData.append('type', frameData.type);
    }
    if (frameData.stt) {
      formData.append('stt', frameData.stt);
    }
    if (frameData.image) {
      formData.append('image', frameData.image);
    }

    const response = await api.post('/api/frame', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error creating frame:', error);
    throw error;
  }
};

// API cập nhật frame
export const updateFrame = async (frameData) => {
  try {
    const formData = new FormData();

    // ID bắt buộc
    formData.append('id', frameData.id);
    
    // Các field có thể cập nhật
    if (frameData.name) {
      formData.append('name', frameData.name);
    }
    if (frameData.type) {
      formData.append('type', frameData.type);
    }
    if (frameData.stt) {
      formData.append('stt', frameData.stt);
    }
    if (frameData.image) {
      formData.append('image', frameData.image);
    }
    if (frameData.templateId) {
      formData.append('templateId', frameData.templateId);
    }

    const response = await api.put('/api/frame', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error updating frame:', error);
    throw error;
  }
};

// API lấy tất cả frame của 1 template
export const getFramesByTemplate = async (templateId) => {
  try {
    const response = await api.get(`/api/frame/get/${templateId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching frames by template:', error);
    throw error;
  }
};

// API lấy thông tin 1 frame
export const getFrameById = async (frameId) => {
  try {
    const response = await api.get(`/api/frame/${frameId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching frame by ID:', error);
    throw error;
  }
};

// API xóa frame
export const deleteFrame = async (frameId) => {
  try {
    const response = await api.delete(`/api/frame/${frameId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting frame:', error);
    throw error;
  }
};