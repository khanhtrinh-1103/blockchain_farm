import api from './axiosInstance';
import {storage} from '../utils/storage';

// API: Lấy quy trình gieo trồng theo farmCode
export const getFarmProcess = async (farmCode) => {
  try {
    console.log('🌱 Lấy quy trình gieo trồng cho farmCode:', farmCode);
    const response = await api.get(`/api/cultivation/get-farm-process/${farmCode}`);
    console.log('🌱 Kết quả lấy quy trình gieo trồng:', response.data);

    // Kiểm tra cấu trúc phản hồi
    if (response.data && response.data.success && response.data.data) {
      return { data: response.data.data }; // Trả về dữ liệu bên trong data
    } else {
      console.log('🌱 Không tìm thấy dữ liệu quy trình gieo trồng hợp lệ');
      return { data: null };
    }
  } catch (error) {
    console.error('❌ Lỗi khi lấy quy trình gieo trồng:', error.response?.data || error.message);
    return { data: null };
  }
};

// API 5: Lấy tất cả farm theo userId
export const getFarmsByUserId = async () => {
  try {
    const userId = storage.getString('userId');
    if (!userId) {
      throw new Error('Không tìm thấy userId trong storage. Vui lòng đăng nhập lại.');
    }

    const response = await api.get(`/api/cultivation/farm?userId=${userId}`);
    console.log('🌾 Lấy farm theo userId:', userId, 'Kết quả:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Lỗi khi lấy farm theo userId:', error.response?.data || error.message);
    throw error;
  }
};

// API: Tạo farm process mới (Quy trình gieo trồng)
export const createFarmProcess = async (farmData) => {
  try {
    const userId = storage.getString('userId');
    if (!userId) {
      throw new Error('Không tìm thấy userId trong storage. Vui lòng đăng nhập lại.');
    }

    const processData = {
      _farmCode: farmData._id || farmData.farmCode,
      _date: farmData.date,
      _seedType: farmData.seedType,
      _seedSource: farmData.seedSource,
    };

    console.log('🌱 Tạo farm process với data:', processData);
    const response = await api.post('/api/cultivation/create-farm-process', processData);
    return response.data;
  } catch (error) {
    console.error('❌ Lỗi khi tạo farm process:', error.response?.data || error.message);
    throw error;
  }
};

// API: Lấy danh sách quy trình bón phân theo farmCode
export const getFertilizerProcessList = async (farmCode) => {
  try {
    console.log('🌱 Lấy danh sách quy trình bón phân cho farmCode:', farmCode);
    const response = await api.get(`/api/cultivation/get-fertilizer/${farmCode}`);
    console.log('🌱 Kết quả lấy danh sách quy trình bón phân:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Lỗi khi lấy danh sách quy trình bón phân:', error.response?.data || error.message);
    throw error;
  }
};

// API: Lấy danh sách quy trình phun thuốc theo farmCode
export const getMedicineProcessList = async (farmCode) => {
  try {
    console.log('🌱 Lấy danh sách quy trình phun thuốc cho farmCode:', farmCode);
    const response = await api.get(`/api/cultivation/get-medicine/${farmCode}`);
    console.log('🌱 Kết quả lấy danh sách quy trình phun thuốc:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Lỗi khi lấy danh sách quy trình phun thuốc:', error.response?.data || error.message);
    throw error;
  }
};

// API: Lấy danh sách quy trình thu hoạch theo farmCode
export const getPickProcessList = async (farmCode) => {
  try {
    console.log('🌱 Lấy danh sách quy trình thu hoạch cho farmCode:', farmCode);
    const response = await api.get(`/api/cultivation/get-pick/${farmCode}`);
    console.log('🌱 Kết quả lấy danh sách quy trình thu hoạch:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Lỗi khi lấy danh sách quy trình thu hoạch:', error.response?.data || error.message);
    throw error;
  }
};

// API: Lấy quy trình bón phân theo farmCode (Single record check)
export const getFertilizerProcess = async (farmCode) => {
  try {
    console.log('🌱 Kiểm tra quy trình bón phân cho farmCode:', farmCode);
    const response = await api.get(`/api/cultivation/get-fertilizer/${farmCode}`);

    if (response.data && response.data.success && response.data.data) {
      console.log('🌱 Đã có quy trình bón phân:', response.data.data);
      return { data: response.data.data };
    } else {
      console.log('🌱 Chưa có quy trình bón phân');
      return { data: null };
    }
  } catch (error) {
    console.error('❌ Lỗi khi kiểm tra quy trình bón phân:', error.response?.data || error.message);
    return { data: null };
  }
};

// API: Lấy quy trình phun thuốc theo farmCode (Single record check)
export const getMedicineProcess = async (farmCode) => {
  try {
    console.log('🌱 Kiểm tra quy trình phun thuốc cho farmCode:', farmCode);
    const response = await api.get(`/api/cultivation/get-medicine/${farmCode}`);

    // Kiểm tra xem có dữ liệu không, giả định response.data là đối tượng với trường data
    if (response.data && response.data.success && response.data.data) {
      console.log('🌱 Đã có quy trình phun thuốc:', response.data.data);
      return { data: response.data.data }; // Trả về đối tượng data
    } else {
      console.log('🌱 Chưa có quy trình phun thuốc');
      return { data: null };
    }
  } catch (error) {
    console.error('❌ Lỗi khi kiểm tra quy trình phun thuốc:', error.response?.data || error.message);
    return { data: null };
  }
};

// API: Lấy quy trình thu hoạch theo farmCode (Single record check)
export const getPickProcess = async (farmCode) => {
  try {
    console.log('🌱 Kiểm tra quy trình thu hoạch cho farmCode:', farmCode);
    const response = await api.get(`/api/cultivation/get-pick/${farmCode}`);

    // Kiểm tra xem có dữ liệu không, giả định response.data là đối tượng với trường data
    if (response.data && response.data.success && response.data.data) {
      console.log('🌱 Đã có quy trình thu hoạch:', response.data.data);
      return { data: response.data.data }; // Trả về đối tượng data
    } else {
      console.log('🌱 Chưa có quy trình thu hoạch');
      return { data: null };
    }
  } catch (error) {
    console.error('❌ Lỗi khi kiểm tra quy trình thu hoạch:', error.response?.data || error.message);
    return { data: null };
  }
};

// API: Tạo quy trình bón phân
export const createFertilizerProcess = async (fertilizerData) => {
  try {
    const userId = storage.getString('userId');
    if (!userId) {
      throw new Error('Không tìm thấy userId trong storage. Vui lòng đăng nhập lại.');
    }

    const processData = {
      _farmCode: fertilizerData.farmCode,
      _date: fertilizerData.date,
      _name: fertilizerData.name,
      _fType: fertilizerData.fType,
      _amount: fertilizerData.amount,
      _origin: fertilizerData.origin,
      _effect: fertilizerData.effect,
    };

    console.log('🌱 Tạo quy trình bón phân với data:', processData);
    const response = await api.post('/api/cultivation/create-fertilizer', processData);
    return response.data;
  } catch (error) {
    console.error('❌ Lỗi khi tạo quy trình bón phân:', error.response?.data || error.message);
    throw error;
  }
};

// API: Tạo quy trình phun thuốc
export const createMedicineProcess = async (medicineData) => {
  try {
    const userId = storage.getString('userId');
    if (!userId) {
      throw new Error('Không tìm thấy userId trong storage. Vui lòng đăng nhập lại.');
    }

    const processData = {
      _farmCode: medicineData.farmCode,
      _date: medicineData.date,
      _drugName: medicineData.drugName,
      _source: medicineData.source,
      _drugType: medicineData.drugType,
    };

    console.log('🌱 Tạo quy trình phun thuốc với data:', processData);
    const response = await api.post('/api/cultivation/create-medicine', processData);
    return response.data;
  } catch (error) {
    console.error('❌ Lỗi khi tạo quy trình phun thuốc:', error.response?.data || error.message);
    throw error;
  }
};

// API: Tạo quy trình thu hoạch
export const createPickProcess = async (pickData) => {
  try {
    const userId = storage.getString('userId');
    if (!userId) {
      throw new Error('Không tìm thấy userId trong storage. Vui lòng đăng nhập lại.');
    }

    const processData = {
      _farmCode: pickData.farmCode,
      _date: pickData.date,
      _quantity: pickData.quantity,
    };

    console.log('🌱 Tạo quy trình thu hoạch với data:', processData);
    const response = await api.post('/api/cultivation/create-pick', processData);
    return response.data;
  } catch (error) {
    console.error('❌ Lỗi khi tạo quy trình thu hoạch:', error.response?.data || error.message);
    throw error;
  }
};