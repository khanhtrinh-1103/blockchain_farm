import api from './axiosInstance';


export const addButtonsToFrame = async (frameId, data) => {
  try {
    const response = await api.post('/api/button-frame', {
      frameId,
      data,
    });
    console.log('Buttons added to frame:', response.data);
    
    return response.data;
  } catch (error) {
    console.error('Error adding buttons to frame:', error);
    throw error;
  }
};

export const getButtonsByFrame = async (frameId) => {
  try {
    const response = await api.get(`/api/button-frame/get-all/${frameId}`);
    return response.data;
  } catch (error) {
    console.error('Error getting buttons by frame:', error);
    throw error;
  }
};


export const deleteButtonsFromFrame = async (ids) => {
  try {
    const response = await api.post('/api/button-frame/delete', {
      ids,
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting buttons from frame:', error);
    throw error;
  }
};
// Lấy tất cả các nút
export const getAllButtons = async (category = null) => {
  try {
    const url = category
      ? `/api/button/get-all?category=${encodeURIComponent(category)}`
      : '/api/button/get-all';
    const response = await api.get(url);
    console.log('Đã lấy danh sách tất cả nút:', response.data);
    return response.data;
  } catch (error) {
    console.error('Lỗi khi lấy danh sách tất cả nút:', error);
    throw error;
  }
};