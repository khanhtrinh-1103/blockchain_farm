import React, {useState, useEffect, useCallback, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  ImageBackground,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Images from '../../assets/images/Images';
import {
  fetchRoles,
  fetchPermissions,
  createRole,
  updateRole,
  deleteRole,
  fetchRoleById,
} from '../../utils/apiService';
import {Colors} from '../../constants/themes';

const {width: screenWidth} = Dimensions.get('window');

const AdminRoleManager = () => {
  const navigation = useNavigation();
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formData, setFormData] = useState({name: '', description: ''});
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([fetchRolesData(), fetchPermissionsData()]);
    } catch (error) {
      console.error('Lỗi loadInitialData:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu ban đầu');
    } finally {
      setLoading(false);
    }
  }, [fetchRolesData, fetchPermissionsData]);

  const fetchRolesData = useCallback(async () => {
    try {
      const result = await fetchRoles();
      if (result.data && Array.isArray(result.data)) {
        const mappedRoles = result.data.map(role => ({
          id: role._id,
          name: role.name || 'Không có tên',
          description: role.display_name || '',
          permissions: Array.isArray(role.permissionIds)
            ? role.permissionIds
            : [],
          color: role.color || Colors.primary,
        }));
        setRoles(mappedRoles);
      } else {
        setRoles([]);
      }
    } catch (error) {
      console.error('Lỗi fetchRolesData:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách vai trò');
    }
  }, []);

  const fetchPermissionsData = useCallback(async () => {
    try {
      const result = await fetchPermissions();
      if (result.data && Array.isArray(result.data)) {
        setPermissions(result.data);
      } else {
        setPermissions([]);
      }
    } catch (error) {
      console.error('Lỗi fetchPermissionsData:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách quyền');
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([fetchRolesData(), fetchPermissionsData()]);
    } finally {
      setRefreshing(false);
    }
  }, [fetchRolesData, fetchPermissionsData]);

  const openModal = useCallback((role = null) => {
    if (role && role.id) {
      setEditingRole(role);
      setFormData({name: role.name || '', description: role.description || ''});
    } else {
      setEditingRole(null);
      setFormData({name: '', description: ''});
    }
    setModalVisible(true);
  }, []);

  const openPermissionModal = useCallback(async role => {
    if (!role || !role.id) {
      Alert.alert('Lỗi', 'Vai trò không hợp lệ');
      return;
    }
    setEditingRole(role);
    setLoading(true);
    try {
      const [roleResponse, permissionsResponse] = await Promise.all([
        fetchRoleById(role.id),
        fetchPermissions(),
      ]);

      const rolePermissions = roleResponse.data?.permissionIds || [];
      const allPermissions = permissionsResponse.data || [];

      const permissionsWithSelected = allPermissions.map(permission => ({
        ...permission,
        isSelected: rolePermissions.includes(permission._id),
      }));

      setPermissions(permissionsWithSelected);
      setSelectedPermissions(
        allPermissions.filter(p => rolePermissions.includes(p._id)),
      );
      setPermissionModalVisible(true);
    } catch (error) {
      console.error('Lỗi openPermissionModal:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin vai trò');
    } finally {
      setLoading(false);
    }
  }, []);

  const closeModal = useCallback(() => {
    setModalVisible(false);
    setEditingRole(null);
    setFormData({name: '', description: ''});
  }, []);

  const closePermissionModal = useCallback(() => {
    setPermissionModalVisible(false);
    setEditingRole(null);
    setSelectedPermissions([]);
  }, []);

  const handleSave = useCallback(async () => {
    if (!formData.name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên vai trò');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        _id: editingRole?.id,
        name: formData.name,
        display_name: formData.description,
        permissionIds: editingRole?.permissions || [],
      };

      if (editingRole && editingRole.id) {
        await updateRole(payload);
        Alert.alert('Thành công', 'Vai trò đã được cập nhật');
      } else {
        await createRole(payload);
        Alert.alert('Thành công', 'Vai trò mới đã được thêm');
      }
      await fetchRolesData();
      closeModal();
    } catch (error) {
      console.error('Lỗi handleSave:', error);
      Alert.alert('Lỗi', 'Không thể lưu vai trò');
    } finally {
      setLoading(false);
    }
  }, [formData, editingRole, fetchRolesData, closeModal]);

  const handleSavePermissions = useCallback(async () => {
    if (!editingRole || !editingRole.id) {
      Alert.alert('Lỗi', 'Vai trò không hợp lệ');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        _id: editingRole.id,
        name: editingRole.name,
        display_name: editingRole.description,
        permissionIds: selectedPermissions.map(p => p._id),
      };
      await updateRole(payload);
      await fetchRolesData();
      Alert.alert('Thành công', 'Quyền đã được lưu');
      closePermissionModal();
    } catch (error) {
      console.error('Lỗi handleSavePermissions:', error);
      Alert.alert('Lỗi', 'Không thể lưu quyền');
    } finally {
      setLoading(false);
    }
  }, [editingRole, selectedPermissions, fetchRolesData, closePermissionModal]);

  const handleDelete = useCallback(
    (roleId, roleName) => {
      if (!roleId) {
        Alert.alert('Lỗi', 'ID vai trò không hợp lệ');
        return;
      }
      Alert.alert(
        'Xác nhận xóa',
        `Bạn có chắc chắn muốn xóa vai trò "${roleName}"?`,
        [
          {text: 'Hủy', style: 'cancel'},
          {
            text: 'Xóa',
            style: 'destructive',
            onPress: async () => {
              setLoading(true);
              try {
                await deleteRole(roleId);
                await fetchRolesData();
                Alert.alert('Thành công', 'Vai trò đã được xóa');
              } catch (error) {
                console.error('Lỗi handleDelete:', error);
                Alert.alert('Lỗi', 'Không thể xóa vai trò');
              } finally {
                setLoading(false);
              }
            },
          },
        ],
      );
    },
    [fetchRolesData],
  );

  const togglePermission = useCallback(permission => {
    if (!permission || !permission._id) {
      return;
    }
    const isSelected = permission.isSelected;
    setPermissions(prev =>
      prev.map(p =>
        p._id === permission._id ? {...p, isSelected: !isSelected} : p,
      ),
    );
    setSelectedPermissions(prev =>
      isSelected
        ? prev.filter(p => p._id !== permission._id)
        : [...prev, permission],
    );
  }, []);

  const renderRoleItem = useCallback(
    ({item}) => {
      if (!item || !item.id) {
        return null;
      }

      const permissionCount = item.permissions?.length || 0;
      const displayPermissions = permissions.filter(p =>
        item.permissions?.includes(p._id),
      );

      return (
        <View style={styles.roleCard}>
          <View style={styles.roleHeader}>
            <View style={styles.roleInfo}>
              <View style={[styles.roleAvatar, {backgroundColor: '#46C586'}]}>
                <Text style={styles.roleAvatarText}>
                  {item.name?.charAt(0).toUpperCase() || 'R'}
                </Text>
              </View>
              <View style={styles.roleDetails}>
                <Text style={styles.roleName}>{item.name}</Text>
                <Text style={styles.roleDescription}>{item.description}</Text>
                <View style={styles.roleStats}>
                  <Text style={styles.permissionCount}>
                    {permissionCount} quyền hạn
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.roleActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => openModal(item)}
                disabled={loading}>
                <Text style={styles.actionButtonText}>✏️</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.permissionButton]}
                onPress={() => openPermissionModal(item)}
                disabled={loading}>
                <Text style={styles.actionButtonText}>⚙️</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDelete(item.id, item.name)}
                disabled={loading}>
                <Text style={styles.actionButtonText}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.permissionsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.permissionsList}>
              {displayPermissions.length > 0 ? (
                displayPermissions.map(permission => (
                  <View key={permission._id} style={styles.permissionChip}>
                    <Text style={styles.permissionChipText}>
                      {permission.display_name}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noPermissionsText}>Chưa có quyền hạn</Text>
              )}
            </ScrollView>
          </View>
        </View>
      );
    },
    [permissions, openModal, openPermissionModal, handleDelete, loading],
  );

  const renderPermissionOption = useCallback(
    permission => {
      if (!permission || !permission._id) {
        return null;
      }
      const isSelected = permission.isSelected;
      return (
        <TouchableOpacity
          key={permission._id}
          style={[
            styles.permissionOption,
            isSelected && styles.selectedPermission,
          ]}
          onPress={() => togglePermission(permission)}
          disabled={loading}>
          <Text
            style={[
              styles.permissionOptionText,
              isSelected && styles.selectedPermissionText,
            ]}>
            {permission.display_name || 'Không có tên quyền'}
          </Text>
          <View style={[styles.checkbox, isSelected && styles.checkedBox]}>
            {isSelected && <Text style={styles.checkmark}>✓</Text>}
          </View>
        </TouchableOpacity>
      );
    },
    [togglePermission, loading],
  );

  const memoizedRoles = useMemo(
    () => roles.filter(role => role && typeof role === 'object' && role.id),
    [roles],
  );

  const keyExtractor = useCallback(item => item.id.toString(), []);

  const getItemLayout = useCallback(
    (_, index) => ({
      length: 140,
      offset: 140 * index,
      index,
    }),
    [],
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <ImageBackground
        source={Images.common.header}
        style={styles.headerBackground}
        resizeMode="cover"
      />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Quản lý Vai trò</Text>
        <TouchableOpacity
          style={[styles.addButton, loading && styles.disabledButton]}
          onPress={() => openModal()}
          disabled={loading}>
          <Text style={styles.addButtonText}>+ Thêm</Text>
        </TouchableOpacity>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00C638" />
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      ) : (
        <FlatList
          data={memoizedRoles}
          renderItem={renderRoleItem}
          keyExtractor={keyExtractor}
          getItemLayout={getItemLayout}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>Chưa có vai trò nào</Text>
              <Text style={styles.emptyDescription}>
                Nhấn nút "Thêm" để tạo vai trò mới
              </Text>
            </View>
          }
        />
      )}

      {/* Role Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingRole ? 'Chỉnh sửa vai trò' : 'Thêm vai trò mới'}
              </Text>
              <TouchableOpacity onPress={closeModal} disabled={loading}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalBody}
              showsVerticalScrollIndicator={false}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tên vai trò *</Text>
                <TextInput
                  style={[styles.input, loading && styles.disabledInput]}
                  value={formData.name}
                  onChangeText={text => setFormData({...formData, name: text})}
                  placeholder="Nhập tên vai trò"
                  placeholderTextColor="#94A3B8"
                  editable={!loading}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Mô tả</Text>
                <TextInput
                  style={[
                    styles.input,
                    styles.textArea,
                    loading && styles.disabledInput,
                  ]}
                  value={formData.description}
                  onChangeText={text =>
                    setFormData({...formData, description: text})
                  }
                  placeholder="Nhập mô tả vai trò"
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={4}
                  editable={!loading}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={closeModal}
                disabled={loading}>
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.button,
                  styles.saveButton,
                  loading && styles.disabledButton,
                ]}
                onPress={handleSave}
                disabled={loading}>
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editingRole ? 'Cập nhật' : 'Thêm mới'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Permission Modal */}
      <Modal
        visible={permissionModalVisible}
        transparent
        animationType="slide"
        onRequestClose={closePermissionModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Quyền hạn cho {editingRole?.name}
              </Text>
              <TouchableOpacity
                onPress={closePermissionModal}
                disabled={loading}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalBody}
              showsVerticalScrollIndicator={false}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  Chọn quyền hạn ({selectedPermissions.length} đã chọn)
                </Text>
                <View style={styles.permissionsGrid}>
                  {permissions.length > 0 ? (
                    permissions.map(renderPermissionOption)
                  ) : (
                    <Text style={styles.emptyText}>Không có quyền hạn nào</Text>
                  )}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={closePermissionModal}
                disabled={loading}>
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.button,
                  styles.saveButton,
                  loading && styles.disabledButton,
                ]}
                onPress={handleSavePermissions}
                disabled={loading}>
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>Lưu</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 290,
    zIndex: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 35,
    paddingBottom: 10,
    zIndex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    // marginLeft: 20,
    flex: 1,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(37, 17, 17, 0.2)',
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.6,
  },
  listContainer: {
    padding: 20,
    marginTop: 40,
  },
  roleCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  roleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  roleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  roleAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  roleAvatarText: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: 'bold',
  },
  roleDetails: {
    flex: 1,
  },
  roleName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 4,
  },
  roleDescription: {
    fontSize: 14,
    color: Colors.gray,
    lineHeight: 20,
    marginBottom: 8,
  },
  roleStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  permissionCount: {
    fontSize: 12,
    color: Colors.primary,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    fontWeight: '500',
  },
  roleActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
  },
  editButton: {
    backgroundColor: '#FEF3C7',
  },
  permissionButton: {
    backgroundColor: '#DBEAFE',
  },
  deleteButton: {
    backgroundColor: '#FEE2E2',
  },
  actionButtonText: {
    fontSize: 14,
  },
  permissionsContainer: {
    marginTop: 4,
  },
  permissionsList: {
    paddingVertical: 4,
  },
  permissionChip: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.background,
  },
  permissionChipText: {
    fontSize: 12,
    color: Colors.gray,
    fontWeight: '500',
  },
  noPermissionsText: {
    fontSize: 12,
    color: Colors.gray,
    fontStyle: 'italic',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    marginTop: 20,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.gray,
    marginTop: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    color: Colors.gray,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.25,
    shadowRadius: 25,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.background,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.black,
  },
  closeButton: {
    fontSize: 24,
    color: Colors.gray,
    fontWeight: 'bold',
  },
  modalBody: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: Colors.white,
    color: Colors.black,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  disabledInput: {
    backgroundColor: '#F9FAFB',
    opacity: 0.7,
  },
  permissionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  permissionOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.background,
    minWidth: (screenWidth - 88) / 2,
  },
  selectedPermission: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  permissionOptionText: {
    fontSize: 14,
    color: Colors.black,
    flex: 1,
  },
  selectedPermissionText: {
    color: Colors.white,
    fontWeight: '600',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  checkedBox: {
    backgroundColor: Colors.white,
    borderColor: Colors.white,
  },
  checkmark: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.background,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  cancelButton: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: Colors.background,
  },
  cancelButtonText: {
    fontSize: 16,
    color: Colors.gray,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    fontSize: 16,
    color: Colors.white,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 16,
    color: Colors.gray,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default AdminRoleManager;
