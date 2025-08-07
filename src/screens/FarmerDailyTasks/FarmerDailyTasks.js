import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  TextInput,
  Modal,
  Alert,
  SafeAreaView,
  StatusBar,
  RefreshControl,
  Dimensions,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import apiService from '../../utils/WorkAPI';
import { getUserId } from '../../utils/auth';
import CommonHeader from '../../components/layout/header'; // Đảm bảo đường dẫn đúng
import { Colors } from '../../constants/themes';

const { width, height } = Dimensions.get('window');

// Compact Calendar Component
const Calendar = ({ onDateSelect, selectedDate }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const monthNames = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
  const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    return Array(firstDay).fill(null).concat(
      Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1))
    );
  };

  const isDateDisabled = (date) => date && date < new Date().setHours(0, 0, 0, 0);
  const isDateSelected = (date) => date && selectedDate && 
    date.toDateString() === selectedDate.toDateString();

  const navigateMonth = (direction) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + direction, 1));
  };

  return (
    <View style={calendarStyles.container}>
      <View style={calendarStyles.header}>
        <TouchableOpacity onPress={() => navigateMonth(-1)}>
          <Text style={calendarStyles.nav}>‹</Text>
        </TouchableOpacity>
        <Text style={calendarStyles.monthYear}>
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </Text>
        <TouchableOpacity onPress={() => navigateMonth(1)}>
          <Text style={calendarStyles.nav}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={calendarStyles.dayNames}>
        {dayNames.map((day, i) => (
          <Text key={i} style={calendarStyles.dayName}>{day}</Text>
        ))}
      </View>

      <View style={calendarStyles.daysContainer}>
        {getDaysInMonth(currentMonth).map((date, i) => (
          <TouchableOpacity
            key={i}
            style={[
              calendarStyles.dayCell,
              isDateDisabled(date) && calendarStyles.disabledDay,
              isDateSelected(date) && calendarStyles.selectedDay,
            ]}
            onPress={() => date && !isDateDisabled(date) && onDateSelect(date)}
            disabled={!date || isDateDisabled(date)}
          >
            <Text style={[
              calendarStyles.dayText,
              isDateDisabled(date) && calendarStyles.disabledText,
              isDateSelected(date) && calendarStyles.selectedText,
            ]}>
              {date ? date.getDate() : ''}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const WorkManagementApp = () => {
  const [works, setWorks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [selectedWork, setSelectedWork] = useState(null);
  const [workDetail, setWorkDetail] = useState(null);
  const [formData, setFormData] = useState({ job: '', description: '', working_day: '' });
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [userId, setUserId] = useState(null);

  // Status configuration
  const statusConfig = {
    'Not Doing': { icon: '⏳', color: '#FF9800', text: 'Chưa làm', gradient: ['#FF9800', '#F57C00'] },
    'Doing': { icon: '⚡', color: '#2196F3', text: 'Đang làm', gradient: ['#2196F3', '#1976D2'] },
    'Done': { icon: '✅', color: '#4CAF50', text: 'Hoàn thành', gradient: ['#4CAF50', '#388E3C'] },
  };

  // Initialize user ID
  useEffect(() => {
    const initUserId = async () => {
      const id = await getUserId();
      setUserId(id);
    };
    initUserId();
  }, []);

  // Fetch works for current user
  const fetchWorks = async () => {
    if (!userId) return;
    setIsLoading(true);
    try {
      const data = await apiService.fetchWorks();
      setWorks(data.filter(work => work.user_id === userId));
    } catch (error) {
      console.error('Error fetching works:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch work detail
  const fetchWorkDetail = async (workId) => {
    try {
      const detail = await apiService.getWorkDetail(workId);
      setWorkDetail(detail);
      setDetailModalVisible(true);
    } catch (error) {
      console.error('Error fetching work detail:', error);
    }
  };

  // Create new work
  const createWork = async () => {
    if (!formData.job || !formData.working_day) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    try {
      const formattedDate = selectedDate
        ? `${selectedDate.getDate().toString().padStart(2, '0')}/${(selectedDate.getMonth() + 1).toString().padStart(2, '0')}/${selectedDate.getFullYear()} ${new Date().toLocaleTimeString('en-GB', { hour12: false }).slice(0, 5)}`
        : formData.working_day;

      await apiService.createWork({
        ...formData,
        working_day: formattedDate,
        user_id: userId,
      });
      
      Alert.alert('Thành công', 'Công việc đã được tạo');
      resetForm();
      setModalVisible(false);
      fetchWorks();
    } catch (error) {
      console.error('Error creating work:', error);
    }
  };

  // Update work status
  const updateWorkStatus = async (workId, newStatus) => {
    try {
      await apiService.updateWorkStatus(workId, newStatus);
      Alert.alert('Thành công', 'Trạng thái đã được cập nhật');
      setStatusModalVisible(false);
      fetchWorks();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // Delete work
  const deleteWork = async (workId) => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa công việc này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deleteWork(workId);
              Alert.alert('Thành công', 'Công việc đã được xóa');
              fetchWorks();
            } catch (error) {
              console.error('Error deleting work:', error);
            }
          },
        },
      ]
    );
  };

  // Helper functions
  const resetForm = () => {
    setFormData({ job: '', description: '', working_day: '' });
    setSelectedDate(null);
    setShowCalendar(false);
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    const formattedDate = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
    setFormData({ ...formData, working_day: formattedDate });
    setShowCalendar(false);
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('vi-VN');
    } catch {
      return dateString;
    }
  };

  // Cấu hình rightActions cho CommonHeader
  const rightActions = [
    {
      icon: (
        <View style={styles.addButton}>
          <Text style={styles.addButtonText}>+</Text>
        </View>
      ),
      onPress: () => {
        resetForm();
        setModalVisible(true);
      },
    },
  ];

  // Render work item
  const renderWorkItem = ({ item }) => {
    const status = statusConfig[item.status] || statusConfig['Not Doing'];
    
    return (
      <View style={styles.workItem}>
        <View style={styles.workHeader}>
          <View style={styles.workTitleContainer}>
            <Text style={styles.workTitle}>{item.job}</Text>
            <View style={styles.workActions}>
              <TouchableOpacity onPress={() => fetchWorkDetail(item._id)} style={styles.actionButton}>
                <Text style={styles.actionIcon}>👁</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => deleteWork(item._id)} style={styles.actionButton}>
                <Text style={styles.actionIcon}>🗑</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {item.description && (
          <Text style={styles.workDescription}>{item.description}</Text>
        )}

        <View style={styles.workMeta}>
          <Text style={styles.workDate}>📅 {formatDate(item.working_day)}</Text>
          <Text style={styles.workCreated}>🕐 {item.creation_date}</Text>
        </View>

        <View style={styles.statusRow}>
          <View style={[styles.statusBadge, { backgroundColor: status.color }]}>
            <Text style={styles.statusIcon}>{status.icon}</Text>
            <Text style={styles.statusText}>{status.text}</Text>
          </View>
          <TouchableOpacity
            style={styles.updateButton}
            onPress={() => {
              setSelectedWork(item);
              setStatusModalVisible(true);
            }}
          >
            <Text style={styles.updateButtonText}>Cập nhật</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Render modals
  const renderModal = (visible, onClose, title, children) => (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );

  useEffect(() => {
    fetchWorks();
  }, [userId]);

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader
        title="🎯 Quản lý công việc"
        rightActions={rightActions}
        showLogo={false}
        showBackButton={true}
        titleStyle={{ fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' }}
      />
      <FlatList
        data={works}
        renderItem={renderWorkItem}
        keyExtractor={item => item._id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchWorks();
            }}
            colors={['#6C5CE7']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📝</Text>
            <Text style={styles.emptyText}>Chưa có công việc nào</Text>
            <Text style={styles.emptySubtext}>Nhấn nút + để thêm mới</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Add Work Modal */}
      {renderModal(modalVisible, () => setModalVisible(false), '➕ Thêm công việc', (
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>📋 Tên công việc</Text>
            <TextInput
              style={styles.input}
              value={formData.job}
              onChangeText={(text) => setFormData({ ...formData, job: text })}
              placeholder="Nhập tên công việc..."
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>📝 Mô tả</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              placeholder="Nhập mô tả..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>📅 Ngày làm việc</Text>
            <TouchableOpacity
              style={[styles.input, styles.dateInput]}
              onPress={() => setShowCalendar(true)}
            >
              <Text style={[styles.dateText, !formData.working_day && styles.placeholderText]}>
                {formData.working_day || 'Chọn ngày...'}
              </Text>
              <Text style={styles.calendarIcon}>📅</Text>
            </TouchableOpacity>
          </View>

          {showCalendar && (
            <Calendar onDateSelect={handleDateSelect} selectedDate={selectedDate} />
          )}

          <View style={styles.modalActions}>
            <TouchableOpacity 
              style={[styles.button, styles.cancelButton]} 
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={createWork}>
              <Text style={styles.saveButtonText}>Tạo mới</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {/* Detail Modal */}
      {renderModal(detailModalVisible, () => setDetailModalVisible(false), '👁️ Chi tiết', (
        <ScrollView style={styles.detailContainer}>
          {workDetail && (
            <>
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>📋 Tên công việc</Text>
                <Text style={styles.detailValue}>{workDetail.job}</Text>
              </View>
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>📝 Mô tả</Text>
                <Text style={styles.detailValue}>{workDetail.description || 'Không có mô tả'}</Text>
              </View>
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>📅 Ngày làm việc</Text>
                <Text style={styles.detailValue}>{formatDate(workDetail.working_day)}</Text>
              </View>
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>📊 Trạng thái</Text>
                <View style={[styles.statusBadge, { backgroundColor: statusConfig[workDetail.status]?.color }]}>
                  <Text style={styles.statusIcon}>{statusConfig[workDetail.status]?.icon}</Text>
                  <Text style={styles.statusText}>{statusConfig[workDetail.status]?.text}</Text>
                </View>
              </View>
            </>
          )}
          <TouchableOpacity 
            style={[styles.button, styles.cancelButton]} 
            onPress={() => setDetailModalVisible(false)}
          >
            <Text style={styles.cancelButtonText}>Đóng</Text>
          </TouchableOpacity>
        </ScrollView>
      ))}

      {/* Status Modal */}
      {renderModal(statusModalVisible, () => setStatusModalVisible(false), '🔄 Cập nhật trạng thái', (
        <View style={styles.statusContainer}>
          <Text style={styles.statusQuestion}>Chọn trạng thái mới:</Text>
          {Object.entries(statusConfig).map(([key, config]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.statusOption,
                selectedWork?.status === key && styles.selectedStatusOption,
              ]}
              onPress={() => updateWorkStatus(selectedWork._id, key)}
            >
              <Text style={styles.statusOptionIcon}>{config.icon}</Text>
              <Text style={styles.statusOptionText}>{config.text}</Text>
              {selectedWork?.status === key && <Text style={styles.checkMark}>✓</Text>}
            </TouchableOpacity>
          ))}
          <TouchableOpacity 
            style={[styles.button, styles.cancelButton]} 
            onPress={() => setStatusModalVisible(false)}
          >
            <Text style={styles.cancelButtonText}>Hủy</Text>
          </TouchableOpacity>
        </View>
      ))}
    </SafeAreaView>
  );
};

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,

  },
  listContainer: {
    backgroundColor: Colors.background,
    padding: 16,
    flexGrow: 1,
    marginTop:33
  },
  workItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  workHeader: {
    marginBottom: 12,
  },
  workTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    flex: 1,
  },
  workActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
  },
  actionIcon: {
    fontSize: 16,
  },
  workDescription: {
    fontSize: 14,
    color: '#636E72',
    marginBottom: 12,
    lineHeight: 20,
  },
  workMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  workDate: {
    fontSize: 12,
    color: '#74B9FF',
  },
  workCreated: {
    fontSize: 12,
    color: '#74B9FF',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    flex: 1,
    marginRight: 10,
  },
  statusIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  updateButton: {
    backgroundColor: '#E17055',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  updateButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonText: {
    fontSize: 20,
    color: '#6C5CE7',
    fontWeight: 'bold',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#636E72',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#B2BEC3',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: width * 0.9,
    maxHeight: height * 0.8,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3436',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 18,
    color: '#636E72',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: '#2D3436',
    backgroundColor: '#FAFAFA',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateText: {
    fontSize: 14,
    color: '#2D3436',
  },
  placeholderText: {
    color: '#999',
  },
  calendarIcon: {
    fontSize: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F8F9FA',
  },
  cancelButtonText: {
    color: '#636E72',
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#6C5CE7',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  detailContainer: {
    padding: 20,
  },
  detailSection: {
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: '#636E72',
  },
  statusContainer: {
    padding: 20,
  },
  statusQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 16,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F8F9FA',
    marginBottom: 8,
  },
  selectedStatusOption: {
    backgroundColor: '#E8F4FD',
    borderWidth: 2,
    borderColor: '#6C5CE7',
  },
  statusOptionIcon: {
    fontSize: 16,
    marginRight: 12,
  },
  statusOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    flex: 1,
  },
  checkMark: {
    fontSize: 16,
    color: '#6C5CE7',
  },
});

const calendarStyles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  nav: {
    fontSize: 20,
    color: '#6C5CE7',
    fontWeight: 'bold',
    padding: 8,
  },
  monthYear: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
  },
  dayNames: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayName: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#636E72',
    paddingVertical: 4,
  },
  daysContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: `${100/7}%`,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
  },
  dayText: {
    fontSize: 14,
    color: '#2D3436',
  },
  disabledDay: {
    opacity: 0.3,
  },
  disabledText: {
    color: '#B2BEC3',
  },
  selectedDay: {
    backgroundColor: '#6C5CE7',
  },
  selectedText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default WorkManagementApp;