import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';

const WarehouseManagement = () => {
  const [supplies, setSupplies] = useState([]);
  const [activeTab, setActiveTab] = useState('list');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedSupply, setSelectedSupply] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    quantity: '',
    unit: '',
    expiryDate: '',
    notes: '',
  });

  // Initialize with sample data
  useEffect(() => {
    setSupplies([
      {
        id: 1,
        name: 'Phân NPK',
        type: 'Phân bón',
        quantity: 50,
        unit: 'kg',
        expiryDate: '2025-12-31',
      },
      {
        id: 2,
        name: 'Thuốc diệt sâu',
        type: 'Thuốc BVTV',
        quantity: 20,
        unit: 'lít',
        expiryDate: '2025-08-15',
      },
      {
        id: 3,
        name: 'Hạt giống lúa',
        type: 'Hạt giống',
        quantity: 100,
        unit: 'kg',
        expiryDate: '2026-03-20',
      },
    ]);
  }, []);

  const resetForm = () => {
    setFormData({
      name: '',
      type: '',
      quantity: '',
      unit: '',
      expiryDate: '',
      notes: '',
    });
  };

  const openModal = (type, supply = null) => {
    setModalType(type);
    setSelectedSupply(supply);
    if (supply && (type === 'import' || type === 'export')) {
      setFormData({...formData, quantity: '', notes: ''});
    } else if (type === 'add') {
      resetForm();
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    resetForm();
    setSelectedSupply(null);
  };

  const addSupply = () => {
    if (
      !formData.name ||
      !formData.type ||
      !formData.quantity ||
      !formData.unit
    ) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    const newSupply = {
      id: Date.now(),
      name: formData.name,
      type: formData.type,
      quantity: parseInt(formData.quantity),
      unit: formData.unit,
      expiryDate: formData.expiryDate,
    };

    setSupplies([...supplies, newSupply]);
    closeModal();
    Alert.alert('Thành công', 'Đã thêm vật tư mới');
  };

  const importSupply = () => {
    if (!formData.quantity || parseInt(formData.quantity) <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập số lượng hợp lệ');
      return;
    }

    const updatedSupplies = supplies.map(supply => {
      if (supply.id === selectedSupply.id) {
        return {
          ...supply,
          quantity: supply.quantity + parseInt(formData.quantity),
        };
      }
      return supply;
    });

    setSupplies(updatedSupplies);
    closeModal();
    Alert.alert(
      'Thành công',
      `Đã nhập ${formData.quantity} ${selectedSupply.unit} ${selectedSupply.name}`,
    );
  };

  const exportSupply = () => {
    const exportQty = parseInt(formData.quantity);
    if (!exportQty || exportQty <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập số lượng hợp lệ');
      return;
    }

    if (exportQty > selectedSupply.quantity) {
      Alert.alert('Lỗi', 'Số lượng xuất vượt quá tồn kho');
      return;
    }

    const updatedSupplies = supplies.map(supply => {
      if (supply.id === selectedSupply.id) {
        return {...supply, quantity: supply.quantity - exportQty};
      }
      return supply;
    });

    setSupplies(updatedSupplies);
    closeModal();
    Alert.alert(
      'Thành công',
      `Đã xuất ${exportQty} ${selectedSupply.unit} ${selectedSupply.name}`,
    );
  };

  const checkExpiry = expiryDate => {
    if (!expiryDate) {
      return 'normal';
    }
    const today = new Date();
    const expiry = new Date(expiryDate);
    const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    if (daysLeft < 0) {
      return 'expired';
    }
    if (daysLeft <= 30) {
      return 'warning';
    }
    return 'normal';
  };

  const getStatusColor = status => {
    switch (status) {
      case 'expired':
        return '#ff4444';
      case 'warning':
        return '#ff9800';
      default:
        return '#4CAF50';
    }
  };

  const renderSupplyList = () => (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Danh sách vật tư</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => openModal('add')}>
          <Text style={styles.buttonText}>+ Thêm</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.listContainer}>
        {supplies.map(supply => {
          const status = checkExpiry(supply.expiryDate);
          return (
            <View
              key={supply.id}
              style={[
                styles.supplyCard,
                {borderLeftColor: getStatusColor(status)},
              ]}>
              <View style={styles.supplyHeader}>
                <Text style={styles.supplyName}>{supply.name}</Text>
                <Text style={styles.supplyType}>{supply.type}</Text>
              </View>

              <View style={styles.supplyDetails}>
                <Text style={styles.quantity}>
                  Tồn kho: {supply.quantity} {supply.unit}
                </Text>
                {supply.expiryDate && (
                  <Text
                    style={[styles.expiry, {color: getStatusColor(status)}]}>
                    HSD: {supply.expiryDate}
                  </Text>
                )}
              </View>

              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.importButton]}
                  onPress={() => openModal('import', supply)}>
                  <Text style={styles.actionButtonText}>Nhập</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.exportButton]}
                  onPress={() => openModal('export', supply)}>
                  <Text style={styles.actionButtonText}>Xuất</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );

  const renderInventory = () => {
    const lowStock = supplies.filter(s => s.quantity < 10);
    const expiringSoon = supplies.filter(
      s => checkExpiry(s.expiryDate) === 'warning',
    );
    const expired = supplies.filter(
      s => checkExpiry(s.expiryDate) === 'expired',
    );

    return (
      <View style={styles.container}>
        <Text style={styles.headerTitle}>Tình trạng tồn kho</Text>
        <ScrollView style={styles.inventoryContainer}>
          {expired.length > 0 && (
            <View style={styles.alertSection}>
              <Text style={[styles.alertTitle, {color: '#ff4444'}]}>
                ⚠️ Đã hết hạn ({expired.length})
              </Text>
              {expired.map(item => (
                <Text key={item.id} style={styles.alertItem}>
                  {item.name}: {item.quantity} {item.unit}
                </Text>
              ))}
            </View>
          )}

          {expiringSoon.length > 0 && (
            <View style={styles.alertSection}>
              <Text style={[styles.alertTitle, {color: '#ff9800'}]}>
                ⏰ Sắp hết hạn ({expiringSoon.length})
              </Text>
              {expiringSoon.map(item => (
                <Text key={item.id} style={styles.alertItem}>
                  {item.name}: {item.expiryDate}
                </Text>
              ))}
            </View>
          )}

          {lowStock.length > 0 && (
            <View style={styles.alertSection}>
              <Text style={[styles.alertTitle, {color: '#2196F3'}]}>
                📉 Tồn kho thấp ({lowStock.length})
              </Text>
              {lowStock.map(item => (
                <Text key={item.id} style={styles.alertItem}>
                  {item.name}: {item.quantity} {item.unit}
                </Text>
              ))}
            </View>
          )}

          <View style={styles.summarySection}>
            <Text style={styles.summaryTitle}>Tồn kho tổng quan</Text>
            {supplies.map(supply => (
              <View key={supply.id} style={styles.summaryRow}>
                <Text style={styles.summaryName}>{supply.name}</Text>
                <Text style={styles.summaryQuantity}>
                  {supply.quantity} {supply.unit}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  };

  const renderModal = () => (
    <Modal visible={modalVisible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            {modalType === 'add' && 'Thêm vật tư mới'}
            {modalType === 'import' && `Nhập kho - ${selectedSupply?.name}`}
            {modalType === 'export' && `Xuất kho - ${selectedSupply?.name}`}
          </Text>

          {modalType === 'add' && (
            <>
              <TextInput
                style={styles.input}
                placeholder="Tên vật tư *"
                value={formData.name}
                onChangeText={text => setFormData({...formData, name: text})}
              />
              <TextInput
                style={styles.input}
                placeholder="Loại vật tư *"
                value={formData.type}
                onChangeText={text => setFormData({...formData, type: text})}
              />
              <TextInput
                style={styles.input}
                placeholder="Số lượng *"
                keyboardType="numeric"
                value={formData.quantity}
                onChangeText={text =>
                  setFormData({...formData, quantity: text})
                }
              />
              <TextInput
                style={styles.input}
                placeholder="Đơn vị tính *"
                value={formData.unit}
                onChangeText={text => setFormData({...formData, unit: text})}
              />
              <TextInput
                style={styles.input}
                placeholder="Hạn sử dụng (YYYY-MM-DD)"
                value={formData.expiryDate}
                onChangeText={text =>
                  setFormData({...formData, expiryDate: text})
                }
              />
            </>
          )}

          {(modalType === 'import' || modalType === 'export') && (
            <>
              <Text style={styles.currentStock}>
                Tồn kho hiện tại: {selectedSupply?.quantity}{' '}
                {selectedSupply?.unit}
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Số lượng"
                keyboardType="numeric"
                value={formData.quantity}
                onChangeText={text =>
                  setFormData({...formData, quantity: text})
                }
              />
              <TextInput
                style={styles.input}
                placeholder="Ghi chú"
                value={formData.notes}
                onChangeText={text => setFormData({...formData, notes: text})}
              />
            </>
          )}

          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={closeModal}>
              <Text style={styles.cancelButtonText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => {
                if (modalType === 'add') {
                  addSupply();
                } else if (modalType === 'import') {
                  importSupply();
                } else if (modalType === 'export') {
                  exportSupply();
                }
              }}>
              <Text style={styles.confirmButtonText}>
                {modalType === 'add' && 'Thêm'}
                {modalType === 'import' && 'Nhập'}
                {modalType === 'export' && 'Xuất'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.app}>
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'list' && styles.activeTab]}
          onPress={() => setActiveTab('list')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'list' && styles.activeTabText,
            ]}>
            Danh sách
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'inventory' && styles.activeTab]}
          onPress={() => setActiveTab('inventory')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'inventory' && styles.activeTabText,
            ]}>
            Tồn kho
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'list' ? renderSupplyList() : renderInventory()}
      {renderModal()}
    </View>
  );
};

const styles = {
  app: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    elevation: 2,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#2196F3',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#2196F3',
    fontWeight: '600',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  listContainer: {
    flex: 1,
  },
  supplyCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    elevation: 2,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  supplyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  supplyName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  supplyType: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  supplyDetails: {
    marginBottom: 12,
  },
  quantity: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  expiry: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  importButton: {
    backgroundColor: '#2196F3',
  },
  exportButton: {
    backgroundColor: '#ff9800',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  inventoryContainer: {
    flex: 1,
  },
  alertSection: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  alertItem: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    paddingLeft: 8,
  },
  summarySection: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    elevation: 1,
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  summaryName: {
    fontSize: 14,
    color: '#333',
  },
  summaryQuantity: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  currentStock: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    textAlign: 'center',
    backgroundColor: '#f0f8ff',
    padding: 8,
    borderRadius: 6,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#2196F3',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
};

export default WarehouseManagement;
