import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  ImageBackground,
  SafeAreaView,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import {useRoute} from '@react-navigation/native';
import Images from '../../../assets/images/Images';
import CommonHeader from '../../../components/layout/header';
import {
  createFarmProcess,
  getFarmProcess,
  getFertilizerProcess,
  getMedicineProcess,
  getFertilizerProcessList,
  getMedicineProcessList,
  createFertilizerProcess,
  createMedicineProcess,
  getPickProcess,
  getPickProcessList,
  createPickProcess,
} from '../../../utils/apiFarm';
import {Colors} from '../../../constants/themes';

const Agricultural = ({navigation}) => {
  const route = useRoute();
  const {farmData} = route.params || {};
  const [processStep, setProcessStep] = useState(1); // 1: Gieo trồng, 2: Phun thuốc, 3: Bón phân, 4: Thu hoạch
  const [isLoading, setIsLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState(''); // 'initial', 'fertilizer', 'medicine', 'pick'
  const [processes, setProcesses] = useState({
    initial: null,
    fertilizer: null,
    medicine: null,
    pick: null,
    initialList: [],
    fertilizerList: [],
    medicineList: [],
    pickList: [],
  });
  const [formData, setFormData] = useState({
    farmCode: farmData?.farmCode || '',
    date: '',
    name: '',
    fType: '',
    amount: '',
    origin: '',
    effect: '',
    seedType: '',
    seedSource: '',
    drugName: '',
    source: '',
    drugType: '',
    quantity: '',
  });

const checkProcessStatus = useCallback(async () => {
  if (!farmData?.farmCode) {return;}

  setIsLoading(true);
  try {
    console.log('Calling getFarmProcess with farmCode:', farmData.farmCode);
    const [
      initialResponse,
      fertilizerResponse,
      medicineResponse,
      pickResponse,
      fertilizerListResponse,
      medicineListResponse,
      pickListResponse,
    ] = await Promise.all([
      getFarmProcess(farmData.farmCode).catch(error => {
        console.error('Error in getFarmProcess:', error);
        return { data: null };
      }),
      getFertilizerProcess(farmData.farmCode).catch(() => ({ data: null })),
      getMedicineProcess(farmData.farmCode).catch(() => ({ data: null })),
      getPickProcess(farmData.farmCode).catch(() => ({ data: null })),
      getFertilizerProcessList(farmData.farmCode).catch(() => ({ data: [] })),
      getMedicineProcessList(farmData.farmCode).catch(() => ({ data: [] })),
      getPickProcessList(farmData.farmCode).catch(() => ({ data: [] })),
    ]);

    const newProcesses = {
      initial: initialResponse?.data || null,
      fertilizer: fertilizerResponse?.data || null,
      medicine: medicineResponse?.data || null,
      pick: pickResponse?.data || null,
      initialList: [], // Không có API get initial list
      fertilizerList: fertilizerListResponse?.data || [],
      medicineList: medicineListResponse?.data || [],
      pickList: pickListResponse?.data || [],
    };

    setProcesses(newProcesses);

    if (
      !newProcesses.initial ||
      (newProcesses.initial && Object.keys(newProcesses.initial).length === 0)
    ) {
      setProcessStep(1);
    } else if (
      !newProcesses.medicine ||
      (newProcesses.medicine && Object.keys(newProcesses.medicine).length === 0)
    ) {
      setProcessStep(2);
    } else if (
      !newProcesses.fertilizer ||
      (newProcesses.fertilizer &&
        Object.keys(newProcesses.fertilizer).length === 0)
    ) {
      setProcessStep(3);
    } else if (
      !newProcesses.pick ||
      (newProcesses.pick && Object.keys(newProcesses.pick).length === 0)
    ) {
      setProcessStep(4);
    } else {
      setProcessStep(5);
    }
  } catch (error) {
    console.error('Lỗi khi kiểm tra trạng thái quy trình:', error);
  } finally {
    setIsLoading(false);
  }
}, [farmData?.farmCode, setIsLoading, setProcesses, setProcessStep]); // Thêm các phụ thuộc của hàm

useEffect(() => {
  checkProcessStatus();
}, [farmData?.farmCode, checkProcessStatus]);

  const openModal = type => {
    const defaultDate = new Date()
      .toLocaleDateString('en-GB')
      .split('/')
      .reverse()
      .join('-');
    setModalType(type);
    setFormData(prev => ({
      ...prev,
      date: defaultDate,
      name: '',
      fType: '',
      amount: '',
      origin: '',
      effect: '',
      seedType: '',
      seedSource: '',
      drugName: '',
      source: '',
      drugType: '',
      quantity: '',
    }));
    setModalVisible(true);
  };

  const submitProcess = async () => {
    try {
      if (modalType === 'initial') {
        if (!formData.seedType || !formData.seedSource) {
          Alert.alert('Lỗi', 'Vui lòng điền loại hạt giống và nguồn gốc');
          return;
        }

        const processData = {
          _id: farmData.farmCode,
          farmCode: farmData.farmCode,
          seedType: formData.seedType,
          seedSource: formData.seedSource,
          date:
            formData.date ||
            new Date()
              .toLocaleDateString('en-GB')
              .split('/')
              .reverse()
              .join('-'),
        };

        await createFarmProcess(processData);
        Alert.alert('Thành công', 'Đã bắt đầu quy trình gieo trồng!');

        setProcesses(prev => ({
          ...prev,
          initial: processData,
          initialList: [...prev.initialList, processData],
        }));
        setProcessStep(2);
      } else if (modalType === 'fertilizer') {
        if (!formData.name || !formData.amount) {
          Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
          return;
        }

        const submitData = {
          farmCode: farmData.farmCode,
          date:
            formData.date ||
            new Date()
              .toLocaleDateString('en-GB')
              .split('/')
              .reverse()
              .join('-'),
          name: formData.name,
          fType: 'fertilizer',
          amount: parseInt(formData.amount),
          origin: formData.origin,
          effect: formData.effect,
        };

        await createFertilizerProcess(submitData);
        Alert.alert('Thành công', 'Đã thêm quy trình bón phân!');

        setProcesses(prev => ({
          ...prev,
          fertilizer: submitData,
          fertilizerList: [...prev.fertilizerList, submitData],
        }));
        setProcessStep(4); // Chuyển sang thu hoạch sau bón phân
      } else if (modalType === 'medicine') {
        if (!formData.drugName || !formData.source || !formData.drugType) {
          Alert.alert(
            'Lỗi',
            'Vui lòng điền đầy đủ thông tin (bao gồm loại thuốc)',
          );
          return;
        }

        const submitData = {
          farmCode: farmData.farmCode,
          date:
            formData.date ||
            new Date()
              .toLocaleDateString('en-GB')
              .split('/')
              .reverse()
              .join('-'),
          drugName: formData.drugName,
          source: formData.source,
          drugType: formData.drugType,
        };

        await createMedicineProcess(submitData);
        Alert.alert('Thành công', 'Đã thêm quy trình phun thuốc!');

        setProcesses(prev => ({
          ...prev,
          medicine: submitData,
          medicineList: [...prev.medicineList, submitData],
        }));
        setProcessStep(3); // Chuyển sang bón phân sau phun thuốc
      } else if (modalType === 'pick') {
        if (!formData.quantity) {
          Alert.alert('Lỗi', 'Vui lòng điền số lượng thu hoạch');
          return;
        }

        const submitData = {
          farmCode: farmData.farmCode,
          date:
            formData.date ||
            new Date()
              .toLocaleDateString('en-GB')
              .split('/')
              .reverse()
              .join('-'),
          quantity: parseInt(formData.quantity),
        };

        await createPickProcess(submitData);
        Alert.alert('Thành công', 'Đã thêm quy trình thu hoạch!');

        setProcesses(prev => ({
          ...prev,
          pick: submitData,
          pickList: [...prev.pickList, submitData],
        }));
        setProcessStep(5); // Hoàn thành tất cả quy trình
      }

      setModalVisible(false);
      resetFormData();
    } catch (error) {
      console.error('Lỗi khi thêm quy trình:', error);
      Alert.alert('Lỗi', 'Không thể thêm quy trình');
    }
  };

  const resetFormData = () => {
    setFormData(prev => ({
      ...prev,
      date: new Date()
        .toLocaleDateString('en-GB')
        .split('/')
        .reverse()
        .join('-'),
      name: '',
      fType: '',
      amount: '',
      origin: '',
      effect: '',
      seedType: '',
      seedSource: '',
      drugName: '',
      source: '',
      drugType: '',
      quantity: '',
    }));
  };

  const renderProcessCard = (process, title, type, index = null) => {
    if (!process) {
      return null;
    }

    const cardKey = index !== null ? `${type}-${index}` : type;

    return (
      <View key={cardKey} style={styles.processCard}>
        <View style={styles.processHeader}>
          <Text style={styles.processTitle}>{title}</Text>
          <View style={[styles.statusBadge, {backgroundColor: '#4CAF50'}]}>
            <Text style={styles.statusText}>Hoàn thành</Text>
          </View>
        </View>
        <View style={styles.processContent}>
          {type === 'initial' && (
            <>
              <Text style={styles.processDetail}>
                Loại hạt giống: {process.seedType}
              </Text>
              <Text style={styles.processDetail}>
                Nguồn gốc: {process.seedSource}
              </Text>
            </>
          )}
          {type === 'fertilizer' && (
            <>
              <Text style={styles.processDetail}>Tên phân: {process.name}</Text>
              <Text style={styles.processDetail}>Lượng: {process.amount}</Text>
              <Text style={styles.processDetail}>
                Nguồn gốc: {process.origin}
              </Text>
              <Text style={styles.processDetail}>
                Tác dụng: {process.effect}
              </Text>
            </>
          )}
          {type === 'medicine' && (
            <>
              <Text style={styles.processDetail}>
                Tên thuốc: {process.drugName}
              </Text>
              <Text style={styles.processDetail}>Nguồn: {process.source}</Text>
              <Text style={styles.processDetail}>
                Loại thuốc: {process.drugType}
              </Text>
            </>
          )}
          {type === 'pick' && (
            <>
              <Text style={styles.processDetail}>
                Số lượng thu hoạch: {process.quantity} kg
              </Text>
            </>
          )}
          <Text style={styles.processDate}>Ngày: {process.date}</Text>
        </View>
      </View>
    );
  };

  const renderCurrentStepButton = () => {
    switch (processStep) {
      case 1:
        return (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => openModal('initial')}>
            <Text style={styles.actionButtonText}>
              Bắt đầu quy trình 1: Gieo trồng
            </Text>
          </TouchableOpacity>
        );
      case 2:
        return (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => openModal('medicine')}>
            <Text style={styles.actionButtonText}>
              Bắt đầu quy trình 2: Phun thuốc
            </Text>
          </TouchableOpacity>
        );
      case 3:
        return (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => openModal('fertilizer')}>
            <Text style={styles.actionButtonText}>
              Bắt đầu quy trình 3: Bón phân
            </Text>
          </TouchableOpacity>
        );
      case 4:
        return (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => openModal('pick')}>
            <Text style={styles.actionButtonText}>
              Bắt đầu quy trình 4: Thu hoạch
            </Text>
          </TouchableOpacity>
        );
      case 5:
        return (
          <View style={[styles.actionButton, styles.completedButton]}>
            <Text style={styles.completedButtonText}>
              Đã hoàn thành tất cả quy trình
            </Text>
          </View>
        );
      default:
        return null;
    }
  };

  const renderModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={modalVisible}
      onRequestClose={() => setModalVisible(false)}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>
            {modalType === 'initial'
              ? 'Bắt đầu quy trình gieo trồng'
              : modalType === 'medicine'
              ? 'Thêm quy trình phun thuốc'
              : modalType === 'fertilizer'
              ? 'Thêm quy trình bón phân'
              : 'Thêm quy trình thu hoạch'}
          </Text>

          {modalType === 'initial' ? (
            <>
              <TextInput
                style={styles.input}
                placeholder="Ngày (DD/MM/YYYY)"
                value={
                  formData.date
                    ? formData.date.split('-').reverse().join('/')
                    : ''
                }
                onChangeText={text => {
                  const [day, month, year] = text.split('/');
                  if (
                    day &&
                    month &&
                    year &&
                    !isNaN(new Date(`${year}-${month}-${day}`).getTime())
                  ) {
                    setFormData({...formData, date: `${year}-${month}-${day}`});
                  }
                }}
              />
              <TextInput
                style={styles.input}
                placeholder="Loại hạt giống"
                value={formData.seedType}
                onChangeText={text =>
                  setFormData({...formData, seedType: text})
                }
              />
              <TextInput
                style={styles.input}
                placeholder="Nguồn gốc hạt giống"
                value={formData.seedSource}
                onChangeText={text =>
                  setFormData({...formData, seedSource: text})
                }
              />
            </>
          ) : modalType === 'medicine' ? (
            <>
              <TextInput
                style={styles.input}
                placeholder="Ngày (DD/MM/YYYY)"
                value={
                  formData.date
                    ? formData.date.split('-').reverse().join('/')
                    : ''
                }
                onChangeText={text => {
                  const [day, month, year] = text.split('/');
                  if (
                    day &&
                    month &&
                    year &&
                    !isNaN(new Date(`${year}-${month}-${day}`).getTime())
                  ) {
                    setFormData({...formData, date: `${year}-${month}-${day}`});
                  }
                }}
              />
              <TextInput
                style={styles.input}
                placeholder="Tên thuốc"
                value={formData.drugName}
                onChangeText={text =>
                  setFormData({...formData, drugName: text})
                }
              />
              <TextInput
                style={styles.input}
                placeholder="Nguồn"
                value={formData.source}
                onChangeText={text => setFormData({...formData, source: text})}
              />
              <TextInput
                style={styles.input}
                placeholder="Loại thuốc (drugType)"
                value={formData.drugType}
                onChangeText={text =>
                  setFormData({...formData, drugType: text})
                }
              />
            </>
          ) : modalType === 'fertilizer' ? (
            <>
              <TextInput
                style={styles.input}
                placeholder="Ngày (DD/MM/YYYY)"
                value={
                  formData.date
                    ? formData.date.split('-').reverse().join('/')
                    : ''
                }
                onChangeText={text => {
                  const [day, month, year] = text.split('/');
                  if (
                    day &&
                    month &&
                    year &&
                    !isNaN(new Date(`${year}-${month}-${day}`).getTime())
                  ) {
                    setFormData({...formData, date: `${year}-${month}-${day}`});
                  }
                }}
              />
              <TextInput
                style={styles.input}
                placeholder="Tên phân"
                value={formData.name}
                onChangeText={text => setFormData({...formData, name: text})}
              />
              <TextInput
                style={styles.input}
                placeholder="Số lượng"
                value={formData.amount}
                onChangeText={text => setFormData({...formData, amount: text})}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.input}
                placeholder="Nguồn gốc"
                value={formData.origin}
                onChangeText={text => setFormData({...formData, origin: text})}
              />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Tác dụng"
                value={formData.effect}
                onChangeText={text => setFormData({...formData, effect: text})}
                multiline
                numberOfLines={3}
              />
            </>
          ) : (
            <>
              <TextInput
                style={styles.input}
                placeholder="Ngày (DD/MM/YYYY)"
                value={
                  formData.date
                    ? formData.date.split('-').reverse().join('/')
                    : ''
                }
                onChangeText={text => {
                  const [day, month, year] = text.split('/');
                  if (
                    day &&
                    month &&
                    year &&
                    !isNaN(new Date(`${year}-${month}-${day}`).getTime())
                  ) {
                    setFormData({...formData, date: `${year}-${month}-${day}`});
                  }
                }}
              />
              <TextInput
                style={styles.input}
                placeholder="Số lượng thu hoạch (kg)"
                value={formData.quantity}
                onChangeText={text =>
                  setFormData({...formData, quantity: text})
                }
                keyboardType="numeric"
              />
            </>
          )}

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelButtonText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.submitButton]}
              onPress={submitProcess}>
              <Text style={styles.submitButtonText}>Hoàn thành</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (isLoading) {
    return (
      <ImageBackground
        source={Images.common.farm}
        style={styles.backgroundImage}>
        <SafeAreaView style={styles.container}>
          <CommonHeader
            showBackButton
            title="Quy trình nông nghiệp"
            navigation={navigation}
          />
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#4CAF50" />
            <Text style={styles.loadingText}>Đang tải...</Text>
          </View>
        </SafeAreaView>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground source={Images.common.farm} style={styles.backgroundImage}>
      <SafeAreaView style={styles.container}>
        <CommonHeader
          showBackButton
          title="Quy trình nông nghiệp"
          navigation={navigation}
        />
        <ScrollView
          style={styles.contentContainer}
          showsVerticalScrollIndicator={false}>
          <View style={styles.farmInfoHeader}>
            <Text style={styles.farmName}>
              {farmData?.nameFarm || 'Trang trại'}
            </Text>
            <Text style={styles.farmCode}>
              Mã: {farmData?.farmCode || 'N/A'}
            </Text>
          </View>

          {/* Hiển thị tiến trình */}
          <View style={styles.progressContainer}>
            <Text style={styles.sectionTitle}>Tiến trình quy trình</Text>
            <View style={styles.stepIndicator}>
              <View
                style={[styles.step, processStep >= 1 && styles.completedStep]}>
                <Text
                  style={[
                    styles.stepText,
                    processStep >= 1 && styles.completedStepText,
                  ]}>
                  1
                </Text>
              </View>
              <View
                style={[
                  styles.stepLine,
                  processStep >= 2 && styles.completedStepLine,
                ]}
              />
              <View
                style={[styles.step, processStep >= 2 && styles.completedStep]}>
                <Text
                  style={[
                    styles.stepText,
                    processStep >= 2 && styles.completedStepText,
                  ]}>
                  2
                </Text>
              </View>
              <View
                style={[
                  styles.stepLine,
                  processStep >= 3 && styles.completedStepLine,
                ]}
              />
              <View
                style={[styles.step, processStep >= 3 && styles.completedStep]}>
                <Text
                  style={[
                    styles.stepText,
                    processStep >= 3 && styles.completedStepText,
                  ]}>
                  3
                </Text>
              </View>
              <View
                style={[
                  styles.stepLine,
                  processStep >= 4 && styles.completedStepLine,
                ]}
              />
              <View
                style={[styles.step, processStep >= 4 && styles.completedStep]}>
                <Text
                  style={[
                    styles.stepText,
                    processStep >= 4 && styles.completedStepText,
                  ]}>
                  4
                </Text>
              </View>
            </View>
            <View style={styles.stepLabels}>
              <Text style={styles.stepLabel}>Gieo trồng</Text>
              <Text style={styles.stepLabel}>Phun thuốc</Text>
              <Text style={styles.stepLabel}>Bón phân</Text>
              <Text style={styles.stepLabel}>Thu hoạch</Text>
            </View>
          </View>

          {/* Hiển thị các quy trình đã hoàn thành */}
          <View style={styles.processesContainer}>
            <Text style={styles.sectionTitle}>Các quy trình đã thực hiện</Text>
            {processes.initial &&
              renderProcessCard(
                processes.initial,
                'Quy trình gieo trồng',
                'initial',
              )}
            {processes.medicine &&
              renderProcessCard(
                processes.medicine,
                'Quy trình phun thuốc',
                'medicine',
              )}
            {processes.fertilizer &&
              renderProcessCard(
                processes.fertilizer,
                'Quy trình bón phân',
                'fertilizer',
              )}
            {processes.pick &&
              renderProcessCard(processes.pick, 'Quy trình thu hoạch', 'pick')}

            {!processes.initial &&
              !processes.medicine &&
              !processes.fertilizer &&
              !processes.pick && (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>Chưa có quy trình nào</Text>
                  <Text style={styles.emptySubText}>
                    Bắt đầu quy trình đầu tiên của bạn
                  </Text>
                </View>
              )}
          </View>

          {/* Hiển thị danh sách tất cả quy trình gieo trồng */}
          {processes.initialList.length > 0 && (
            <View style={styles.processesContainer}>
              <Text style={styles.sectionTitle}>
                Lịch sử gieo trồng ({processes.initialList.length})
              </Text>
              {processes.initialList.map((initial, index) =>
                renderProcessCard(
                  initial,
                  `Gieo trồng lần ${index + 1}`,
                  'initial',
                  index,
                ),
              )}
            </View>
          )}

          {/* Hiển thị danh sách tất cả quy trình phun thuốc */}
          {processes.medicineList.length > 0 && (
            <View style={styles.processesContainer}>
              <Text style={styles.sectionTitle}>
                Lịch sử phun thuốc ({processes.medicineList.length})
              </Text>
              {processes.medicineList.map((medicine, index) =>
                renderProcessCard(
                  medicine,
                  `Phun thuốc lần ${index + 1}`,
                  'medicine',
                  index,
                ),
              )}
            </View>
          )}

          {/* Hiển thị danh sách tất cả quy trình bón phân */}
          {processes.fertilizerList.length > 0 && (
            <View style={styles.processesContainer}>
              <Text style={styles.sectionTitle}>
                Lịch sử bón phân ({processes.fertilizerList.length})
              </Text>
              {processes.fertilizerList.map((fertilizer, index) =>
                renderProcessCard(
                  fertilizer,
                  `Bón phân lần ${index + 1}`,
                  'fertilizer',
                  index,
                ),
              )}
            </View>
          )}

          {/* Hiển thị danh sách tất cả quy trình thu hoạch */}
          {processes.pickList.length > 0 && (
            <View style={styles.processesContainer}>
              <Text style={styles.sectionTitle}>
                Lịch sử thu hoạch ({processes.pickList.length})
              </Text>
              {processes.pickList.map((pick, index) =>
                renderProcessCard(
                  pick,
                  `Thu hoạch lần ${index + 1}`,
                  'pick',
                  index,
                ),
              )}
            </View>
          )}

          {/* Nút hành động cho bước tiếp theo */}
          <View style={styles.actionButtonsContainer}>
            {renderCurrentStepButton()}
          </View>
        </ScrollView>
        {renderModal()}
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = {
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    padding: 16,
    marginTop: 55,
    backgroundColor: Colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  farmInfoHeader: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  farmName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 4,
  },
  farmCode: {
    fontSize: 14,
    color: '#666',
  },
  progressContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  step: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  completedStep: {
    backgroundColor: '#4CAF50',
  },
  stepText: {
    color: '#666',
    fontWeight: 'bold',
    fontSize: 16,
  },
  completedStepText: {
    color: 'white',
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 8,
  },
  completedStepLine: {
    backgroundColor: '#4CAF50',
  },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 16,
  },
  processesContainer: {
    marginBottom: 20,
  },
  processCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  processHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  processTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  processContent: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  processDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  processDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    fontStyle: 'italic',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
  },
  actionButtonsContainer: {
    marginTop: 20,
    marginBottom: 20,
  },
  actionButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  completedButton: {
    backgroundColor: '#81C784',
  },
  completedButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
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
    fontSize: 14,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
  },
  submitButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
};
export default Agricultural;
