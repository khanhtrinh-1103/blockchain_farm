// sensorService.js
const API_BASE_URL = 'http://127.0.0.1:8000';

class SensorService {
  // Lấy dữ liệu sensor bằng POST
  static async getSensorData() {
    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          // Có thể thêm dữ liệu gửi lên server nếu cần
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return {
        success: true,
        data: data
      };
    } catch (error) {
      console.error('Error fetching sensor data:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Lấy dữ liệu với retry mechanism
  static async getSensorDataWithRetry(maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
      const result = await this.getSensorData();
      if (result.success) {
        return result;
      }

      if (i < maxRetries - 1) {
        // Đợi 1 giây trước khi thử lại
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return {
      success: false,
      error: 'Failed to fetch data after multiple attempts'
    };
  }
}

export default SensorService;