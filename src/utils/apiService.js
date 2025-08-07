import axios from 'axios';

const API_URL = 'http://192.168.1.33:3001/api/role';
const PERMISSION_URL = 'http://192.168.1.33:3001/api/permission';

const api = axios.create({
  baseURL: 'http://192.168.1.33:3001/api',
  headers: { 'Content-Type': 'application/json' },
});

// Lấy danh sách vai trò
export const fetchRoles = async () => {
  try {
    const response = await api.get('/role');
    console.log('Dữ liệu API Roles:', response.data);
    return response.data;
  } catch (error) {
    console.error('Lỗi fetchRoles:', error.response?.data || error.message);
    throw error;
  }
};

// Lấy danh sách quyền
export const fetchPermissions = async () => {
  try {
    const response = await api.get('/permission');
    console.log('Dữ liệu API Permissions:', response.data);
    return response.data;
  } catch (error) {
    console.error('Lỗi fetchPermissions:', error.response?.data || error.message);
    throw error;
  }
};

// Thêm vai trò mới
export const createRole = async (roleData) => {
  try {
    const response = await api.post('/role', roleData);
    console.log('Response createRole:', response.data);
    return response.data;
  } catch (error) {
    console.error('Lỗi createRole:', error.response?.data || error.message);
    throw error;
  }
};

// Cập nhật vai trò
export const updateRole = async (roleData) => {
  try {
    console.log('Payload updateRole:', roleData);
    const response = await api.put('/role', roleData); // Gửi toàn bộ object trong body
    console.log('Response updateRole:', response.data);
    return response.data;
  } catch (error) {
    console.error('Lỗi updateRole:', error.response?.data || error.message);
    throw error;
  }
};

// Xóa vai trò
export const deleteRole = async (roleId) => {
  try {
    console.log('Deleting role with ID:', roleId);
    const response = await api.delete(`/role/${roleId}`); // Gửi _id trong URL
    console.log('Response deleteRole:', response.data);
    return response.data;
  } catch (error) {
    console.error('Lỗi deleteRole:', error.response?.data || error.message);
    throw error;
  }
};


// Lấy thông tin chi tiết một vai trò theo ID
export const fetchRoleById = async (roleId) => {
  try {
    const response = await api.get(`/role/${roleId}`);
    console.log('Dữ liệu API Role by ID:', response.data);
    return response.data;
  } catch (error) {
    console.error('Lỗi fetchRoleById:', error.response?.data || error.message);
    throw error;
  }
};