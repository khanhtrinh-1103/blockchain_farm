import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {LeftIcon, Umbrella} from '../../assets/icons/Icons';
import CommonHeader from '../../components/layout/header';
import {Colors} from '../../constants/themes';
import {updateTemplate, deleteTemplate} from '../../utils/templateApi';
import {
  createFrame,
  updateFrame,
  getFramesByTemplate,
  deleteFrame,
} from '../../utils/frameApi';

const CreateTemplateStep2Screen = () => {
  const navigation = useNavigation();
  const {params: {templateName, templateId} = {}} = useRoute();
  const [frames, setFrames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalState, setModalState] = useState({
    isOpen: false,
    isEdit: false,
    frame: null,
  });
  const [formData, setFormData] = useState({
    name: '',
    type: 'square',
    description: '',
    stt: '',
  });

  console.log('templateId:', templateId);

  const leftActions = [
    {
      icon: <LeftIcon size={24} color="white" />,
      onPress: () => navigation.goBack(),
      style: styles.backButton,
    },
  ];
  const rightActions = [
    {
      icon: <Umbrella size={24} color="white" />,
      onPress: () => {
        if (!templateId) {
          Alert.alert('Lỗi', 'Không tìm thấy templateId');
          return;
        }
        Alert.alert('Xác nhận xóa', 'Bạn có chắc chắn muốn xóa template này?', [
          {text: 'Hủy', style: 'cancel'},
          {
            text: 'Xóa',
            style: 'destructive',
            onPress: async () => {
              try {
                console.log('Calling deleteTemplate with ID:', templateId);
                const data = await deleteTemplate(templateId);
                console.log('deleteTemplate response:', data);
                if (data.success) navigation.navigate('TemplateList');
                else Alert.alert('Lỗi', 'Xóa template thất bại');
              } catch (error) {
                console.error('Error in deleteTemplate:', error);
                Alert.alert('Lỗi', 'Có lỗi xảy ra khi xóa template');
              }
            },
          },
        ]);
      },
      style: styles.closeButton,
    },
  ];

  const loadFrames = useCallback(async () => {
    if (!templateId) {
      console.warn('No templateId provided, skipping loadFrames');
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      console.log('getFramesByTemplate function:', getFramesByTemplate);
      console.log('Calling getFramesByTemplate with ID:', templateId);
      const response = await getFramesByTemplate(templateId);
      console.log('getFramesByTemplate response:', response);
      if (response.success) {
        setFrames(
          (response.data || []).sort(
            (a, b) => (a.stt || Infinity) - (b.stt || Infinity),
          ),
        );
      } else {
        Alert.alert('Lỗi', 'Không thể tải danh sách frame');
      }
    } catch (error) {
      console.error('Error in loadFrames:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách frame');
    } finally {
      setLoading(false);
    }
  }, [templateId]);

  useEffect(() => {
    loadFrames();
  }, [loadFrames]);

  const resetForm = () =>
    setFormData({name: '', type: 'square', description: '', stt: ''});

  const handleDuplicateStt = async (newStt, currentFrameId = null) => {
    const existingFrame = frames.find(
      f => f.stt === newStt && f._id !== currentFrameId,
    );
    if (existingFrame) {
      return new Promise(resolve =>
        Alert.alert(
          'Trùng số thứ tự',
          `Số thứ tự ${newStt} đã được sử dụng. Bạn có muốn chèn vào vị trí này và đẩy các frame khác xuống?`,
          [
            {text: 'Hủy', style: 'cancel', onPress: () => resolve(false)},
            {
              text: 'Đồng ý',
              onPress: async () => {
                try {
                  console.log('Updating frames with stt >=', newStt);
                  const framesToUpdate = frames
                    .filter(f => f.stt >= newStt && f._id !== currentFrameId)
                    .map(f => ({
                      id: f._id,
                      name: f.name,
                      type: f.type,
                      stt: f.stt + 1,
                      templateId,
                      description: f.description,
                    }));
                  await Promise.all(framesToUpdate.map(f => updateFrame(f)));
                  resolve(true);
                } catch (error) {
                  console.error('Error updating frames:', error);
                  Alert.alert('Lỗi', 'Không thể cập nhật các frame');
                  resolve(false);
                }
              },
            },
          ],
        ),
      );
    }
    return true;
  };

  const handleFrameAction = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên frame');
      return;
    }
    if (!templateId) {
      Alert.alert('Lỗi', 'Không tìm thấy templateId');
      return;
    }

    const newStt = formData.stt
      ? parseFloat(formData.stt)
      : modalState.isEdit
      ? modalState.frame.stt
      : frames.length + 1;
    if (
      !(await handleDuplicateStt(
        newStt,
        modalState.isEdit ? modalState.frame._id : null,
      ))
    )
      return;

    try {
      const payload = {
        ...formData,
        stt: newStt,
        templateId,
        ...(modalState.isEdit && {id: modalState.frame._id}),
      };
      console.log(
        `Calling ${
          modalState.isEdit ? 'updateFrame' : 'createFrame'
        } with payload:`,
        payload,
      );
      const response = await (modalState.isEdit ? updateFrame : createFrame)(
        payload,
      );
      console.log(
        `${modalState.isEdit ? 'updateFrame' : 'createFrame'} response:`,
        response,
      );
      if (response.success) {
        setModalState({isOpen: false, isEdit: false, frame: null});
        resetForm();
        loadFrames();
        Alert.alert(
          'Thành công',
          `${modalState.isEdit ? 'Cập nhật' : 'Tạo'} frame thành công`,
        );
      } else {
        Alert.alert(
          'Lỗi',
          `${modalState.isEdit ? 'Cập nhật' : 'Tạo'} frame thất bại`,
        );
      }
    } catch (error) {
      console.error(
        `Error in ${modalState.isEdit ? 'updateFrame' : 'createFrame'}:`,
        error,
      );
      Alert.alert(
        'Lỗi',
        `Có lỗi xảy ra khi ${modalState.isEdit ? 'cập nhật' : 'tạo'} frame`,
      );
    }
  };

  const handleDeleteFrame = frame =>
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc chắn muốn xóa frame "${frame.name}"?`,
      [
        {text: 'Hủy', style: 'cancel'},
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Calling deleteFrame with ID:', frame._id);
              const response = await deleteFrame(frame._id);
              console.log('deleteFrame response:', response);
              if (response.success) {
                const framesToUpdate = frames
                  .filter(f => f._id !== frame._id && f.stt > frame.stt)
                  .map(f => ({
                    id: f._id,
                    name: f.name,
                    type: f.type,
                    stt: f.stt - 1,
                    templateId,
                    description: f.description,
                  }));
                await Promise.all(framesToUpdate.map(f => updateFrame(f)));
                loadFrames();
                Alert.alert('Thành công', 'Xóa frame thành công');
              } else {
                Alert.alert('Lỗi', 'Xóa frame thất bại');
              }
            } catch (error) {
              console.error('Error in deleteFrame:', error);
              Alert.alert('Lỗi', 'Có lỗi xảy ra khi xóa frame');
            }
          },
        },
      ],
    );

  const renderFrameItem = frame => (
    <View
      key={frame._id}
      style={[
        styles.frameItem,
        frame.type === 'square' ? styles.tileSquare : styles.tileRectangle,
      ]}>
      <View style={styles.frameActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => {
            console.log('Opening edit modal for frame:', frame);
            setModalState({isOpen: true, isEdit: true, frame});
            setFormData({
              name: frame.name,
              type: frame.type,
              description: frame.description || '',
              stt: frame.stt?.toString() || '',
            });
          }}>
          <Text style={styles.actionButtonText}>Sửa</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteFrame(frame)}>
          <Text style={styles.actionButtonText}>Xóa</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={styles.frameContent}
        onPress={() =>
          navigation.navigate('IconSelection', {frameId: frame._id})
        }>
        <Text style={styles.frameName}>{frame.name}</Text>
        <Text style={styles.frameType}>
          {frame.type === 'square' ? 'Vuông' : 'Chữ nhật'}
        </Text>
        {frame.stt && <Text style={styles.frameStt}>STT: {frame.stt}</Text>}
      </TouchableOpacity>
    </View>
  );

  const renderModal = () => (
    <Modal
      visible={modalState.isOpen}
      transparent
      animationType="slide"
      onRequestClose={() => {
        setModalState({isOpen: false, isEdit: false, frame: null});
        resetForm();
      }}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            {modalState.isEdit ? 'Sửa Frame' : 'Tạo Frame Mới'}
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Tên frame"
            value={formData.name}
            onChangeText={name => setFormData(p => ({...p, name}))}
          />
          <View style={styles.typeSelector}>
            <Text style={styles.label}>Loại frame:</Text>
            <View style={styles.typeButtons}>
              {['square', 'rectangular'].map(type => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typeButton,
                    formData.type === type && styles.typeButtonActive,
                  ]}
                  onPress={() => setFormData(p => ({...p, type}))}>
                  <Text
                    style={[
                      styles.typeButtonText,
                      formData.type === type && styles.typeButtonTextActive,
                    ]}>
                    {type === 'square' ? 'Vuông' : 'Chữ nhật'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <TextInput
            style={styles.input}
            placeholder="Mô tả (tùy chọn)"
            value={formData.description}
            onChangeText={description =>
              setFormData(p => ({...p, description}))
            }
            multiline
          />
          <TextInput
            style={styles.input}
            placeholder="Số thứ tự (tùy chọn)"
            value={formData.stt}
            onChangeText={stt => setFormData(p => ({...p, stt}))}
            keyboardType="numeric"
          />
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => {
                setModalState({isOpen: false, isEdit: false, frame: null});
                resetForm();
              }}>
              <Text style={styles.cancelButtonText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.confirmButton]}
              onPress={handleFrameAction}>
              <Text style={styles.confirmButtonText}>
                {modalState.isEdit ? 'Cập nhật' : 'Tạo'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const handleSave = async () => {
    if (!templateId) {
      console.error('Không tìm thấy templateId');
      return;
    }
    try {
      console.log('Calling updateTemplate with:', {
        _id: templateId,
        name: templateName,
      });
      const data = await updateTemplate({_id: templateId, name: templateName});
      console.log('updateTemplate response:', data);
      if (data.success) navigation.navigate('TemplateList');
      else Alert.alert('Lỗi', 'Cập nhật template thất bại');
    } catch (error) {
      console.error('Lỗi khi lưu template:', error);
      Alert.alert('Lỗi', 'Có lỗi khi lưu template');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader
        leftActions={leftActions}
        rightActions={rightActions}
        title="Bước 2"
        showBackButton
        showLogo={false}
      />
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.createTemplateContainer}>
          <View style={styles.topSection}>
            <View style={styles.headerSection}>
              <Text style={styles.createTitle}>Quản lý Frame</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => {
                  console.log('Opening create modal');
                  setModalState({isOpen: true, isEdit: false, frame: null});
                  resetForm();
                }}>
                <Text style={styles.addButtonText}>+ Thêm Frame</Text>
              </TouchableOpacity>
            </View>
            {loading ? (
              <View style={styles.loadingContainer}>
                <Text>Đang tải...</Text>
              </View>
            ) : frames.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  Chưa có frame nào. Nhấn "Thêm Frame" để tạo mới.
                </Text>
              </View>
            ) : (
              <View style={styles.framesGrid}>
                {frames.map(renderFrameItem)}
              </View>
            )}
          </View>
          <View style={styles.bottomSection}>
            <View style={styles.progressContainer}>
              <Text style={styles.progressText}>2/2</Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, {width: '100%'}]} />
              </View>
            </View>
            <TouchableOpacity style={styles.saveButton} onPress={()=>navigation.navigate('TemplateList')}>
              <Text style={styles.saveButtonText}>Hoàn thành</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      {renderModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  content: {flex: 1, marginTop: 59, backgroundColor: Colors.background},
  scrollContent: {flexGrow: 1},
  backButton: {marginLeft: 16},
  closeButton: {marginRight: 16},
  createTemplateContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  topSection: {flex: 1},
  headerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  createTitle: {fontSize: 28, fontWeight: 'bold', color: '#2E7D32'},
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {color: 'white', fontWeight: '600'},
  loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  framesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {fontSize: 16, color: '#666', textAlign: 'center'},
  frameItem: {
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tileSquare: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    position: 'relative',
  },
  tileRectangle: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    position: 'relative',
  },
  frameActions: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    gap: 4,
    zIndex: 1,
  },
  actionButton: {paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4},
  editButton: {backgroundColor: '#2196F3'},
  deleteButton: {backgroundColor: '#F44336'},
  actionButtonText: {color: 'white', fontSize: 12, fontWeight: '500'},
  frameContent: {flex: 1, justifyContent: 'center', paddingTop: 20},
  frameName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 4,
  },
  frameType: {fontSize: 14, color: '#666', marginBottom: 2},
  frameStt: {fontSize: 12, color: '#999'},
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  label: {fontSize: 16, fontWeight: '500', marginBottom: 8, color: '#333'},
  typeSelector: {marginBottom: 16},
  typeButtons: {flexDirection: 'row', gap: 8},
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  typeButtonActive: {backgroundColor: '#4CAF50', borderColor: '#4CAF50'},
  typeButtonText: {fontSize: 14, color: '#666'},
  typeButtonTextActive: {color: 'white', fontWeight: '600'},
  modalButtons: {flexDirection: 'row', gap: 12, marginTop: 8},
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {backgroundColor: '#f5f5f5'},
  confirmButton: {backgroundColor: '#4CAF50'},
  cancelButtonText: {color: '#666', fontWeight: '600'},
  confirmButtonText: {color: 'white', fontWeight: '600'},
  bottomSection: {paddingBottom: 20},
  progressContainer: {alignItems: 'center', marginBottom: 30},
  progressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    fontWeight: '500',
  },
  progressBar: {
    width: 200,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {height: '100%', backgroundColor: '#4CAF50', borderRadius: 2},
  saveButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 25,
    paddingVertical: 16,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  saveButtonText: {color: 'white', fontSize: 16, fontWeight: '600'},
});

export default CreateTemplateStep2Screen;
