import api from './axiosInstance'; // Import instance axios tùy chỉnh

const deviceApi = {
  // Gửi thông tin thiết bị lên server
  saveDeviceInfo: async (device, connectionStatus) => {
    try {
      const payload = {
        deviceType: 'bluetooth',
        name: device.name || 'Unknown Device',
        connectionInfo: {
          id: device.id,
          macAddress: device.id, // MAC address thường là device.id trong BLE
          protocol: 'bluetooth',
        },
        status: connectionStatus,
        timestamp: new Date().toISOString(),
        description: null, // Gửi null cho trường tùy chọn nếu không có giá trị
      };

      const response = await api.post('api/device/connect', payload);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Lỗi khi lưu thông tin thiết bị:', error);
      return { success: false, error };
    }
  },
};

export default deviceApi;