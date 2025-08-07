import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  RefreshControl,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import RNFS from 'react-native-fs';
import axios from 'axios';
import CommonHeader from '../../../components/layout/header'; // Đảm bảo đường dẫn đúng
import { Colors } from '../../../constants/themes';

const { width } = Dimensions.get('window');

const SensorDashboard = () => {
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [sensorData, setSensorData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [averageData, setAverageData] = useState({
    water_level: 0,
    temperature: 0,
    humidity: 0,
    soil_moisture: 0,
  });
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasDataToday, setHasDataToday] = useState(true);
  const [filterDay, setFilterDay] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filteredAverage, setFilteredAverage] = useState(null);

  const API_BASE = 'https://iot-zz0v.onrender.com/api/measurement';

  const fetchInitialData = useCallback(async () => {

  setLoading(true);
  await Promise.all([fetchSensorData(), fetchTodayAverage()]);
  setLoading(false);
}, [setLoading]); // Thêm setLoading vào mảng phụ thuộc của useCallback

useEffect(() => {
  fetchInitialData();
}, [fetchInitialData]);

  const fetchSensorData = async () => {
    try {
      const response = await axios.get(API_BASE);
      if (response.data.success) {
        const formattedData = response.data.data.map(item => ({
          id: item._id,
          waterLevel: item.water_level,
          temperature: item.temperature,
          humidity: item.humidity,
          soilMoisture: item.soil_moisture,
          date: item.date,
          time: item.time,
        }));
        const sortedData = formattedData.sort((a, b) => {
          const dateA = new Date(`${a.date} ${a.time}`);
          const dateB = new Date(`${b.date} ${b.time}`);
          return dateB - dateA;
        });
        setSensorData(sortedData);
        setFilteredData(sortedData);
      }
    } catch (error) {
      console.error('Error fetching sensor data:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu cảm biến');
    }
  };

  const fetchTodayAverage = async () => {
    try {
      const response = await axios.get(`${API_BASE}/average`);
      if (response.data.success) {
        const avg = response.data.data;
        setAverageData({
          water_level: avg.average_water_level?.toFixed(2) || '0',
          temperature: avg.average_temperature?.toFixed(2) || '0',
          humidity: avg.average_humidity?.toFixed(2) || '0',
          soil_moisture: avg.average_soil_moisture?.toFixed(2) || '0',
        });
        setHasDataToday(true);
      }
    } catch (error) {
      console.error('Error fetching average data:', error);
      if (error.response?.status === 500) {
        setHasDataToday(false);
        setAverageData({
          water_level: '0',
          temperature: '0',
          humidity: '0',
          soil_moisture: '0',
        });
      } else {
        Alert.alert('Lỗi', 'Không thể tải dữ liệu trung bình');
      }
    }
  };

  const filterDataByDate = () => {
    if (!filterDay || !filterMonth || !filterYear) {
      setFilteredData(sensorData);
      setFilteredAverage(null);
      return;
    }

    const targetDate = `${filterDay.padStart(2, '0')}/${filterMonth.padStart(2, '0')}/${filterYear}`;
    const filtered = sensorData.filter(item => item.date === targetDate);
    setFilteredData(filtered);

    if (filtered.length > 0) {
      const avg = filtered.reduce(
        (acc, item) => ({
          water_level: acc.water_level + item.waterLevel,
          temperature: acc.temperature + item.temperature,
          humidity: acc.humidity + item.humidity,
          soil_moisture: acc.soil_moisture + item.soilMoisture,
        }),
        { water_level: 0, temperature: 0, humidity: 0, soil_moisture: 0 }
      );

      setFilteredAverage({
        water_level: (avg.water_level / filtered.length).toFixed(2),
        temperature: (avg.temperature / filtered.length).toFixed(2),
        humidity: (avg.humidity / filtered.length).toFixed(2),
        soil_moisture: (avg.soil_moisture / filtered.length).toFixed(2),
      });
    } else {
      setFilteredAverage({
        water_level: '0',
        temperature: '0',
        humidity: '0',
        soil_moisture: '0',
      });
    }
  };

  const clearFilter = () => {
    setFilterDay('');
    setFilterMonth('');
    setFilterYear('');
    setFilteredData(sensorData);
    setFilteredAverage(null);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchInitialData();
    setRefreshing(false);
  };

  const exportToExcel = async () => {
    try {
      const response = await axios.get(`${API_BASE}/export-average`, {
        responseType: 'blob',
      });

      const base64 = await new Promise(resolve => {
        const reader = new FileReader();
        reader.readAsDataURL(response.data);
        reader.onloadend = () => resolve(reader.result.split(',')[1]);
      });

      const fileName = `sensor_data_${new Date().toISOString().split('T')[0]}.xlsx`;
      const path = `${RNFS.DocumentDirectoryPath}/${fileName}`;
      await RNFS.writeFile(path, base64, 'base64');

      const downloadPath = `${RNFS.DownloadDirectoryPath}/${fileName}`;
      await RNFS.moveFile(path, downloadPath);

      Alert.alert('Thành công', 'Đã xuất file Excel thành công');
    } catch (error) {
      console.error('Error exporting Excel:', error);
      Alert.alert('Lỗi', 'Không thể xuất file Excel');
    }
  };

  const exportExcelByDate = async () => {
    try {
      const now = new Date();
      const d = day || now.getDate();
      const m = month || now.getMonth() + 1;
      const y = year || now.getFullYear();

      const response = await axios.get(
        `${API_BASE}/export-mesurement?day=${d}&month=${m}&year=${y}`,
        {responseType: 'blob'}
      );

      const base64 = await new Promise(resolve => {
        const reader = new FileReader();
        reader.readAsDataURL(response.data);
        reader.onloadend = () => resolve(reader.result.split(',')[1]);
      });

      const fileName = `sensor_data_${y}-${m}-${d}.xlsx`;
      const path = `${RNFS.DocumentDirectoryPath}/${fileName}`;
      await RNFS.writeFile(path, base64, 'base64');

      const downloadPath = `${RNFS.DownloadDirectoryPath}/${fileName}`;
      await RNFS.moveFile(path, downloadPath);

      Alert.alert('Thành công', `Đã xuất file Excel cho ngày ${d}/${m}/${y}`);
    } catch (error) {
      console.error('Error exporting Excel by date:', error);
      Alert.alert('Lỗi', 'Không thể xuất file Excel');
    }
  };

  const StatCard = ({ icon, title, value, unit, color, bgColor }) => (
    <View style={[styles.statCard, { backgroundColor: bgColor }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statUnit}>{unit}</Text>
    </View>
  );

  const MiniChart = ({ data, title, color }) => {
    const maxValue = Math.max(...data.map(item => item.value));
    const minValue = Math.min(...data.map(item => item.value));

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{title}</Text>
        <View style={styles.chartArea}>
          {data.slice(-8).map((item, index) => {
            const height = maxValue === minValue ? 50 : 
              ((item.value - minValue) / (maxValue - minValue)) * 80 + 20;
            return (
              <View key={index} style={styles.chartItem}>
                <Text style={styles.chartValue}>{item.value}</Text>
                <View style={[styles.chartBar, { height, backgroundColor: color }]} />
                <Text style={styles.chartLabel}>{item.time}</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  const chartData = {
    temperature: filteredData.map(item => ({
      value: item.temperature,
      time: item.time?.substring(0, 5) || '',
    })),
    humidity: filteredData.map(item => ({
      value: item.humidity,
      time: item.time?.substring(0, 5) || '',
    })),
    waterLevel: filteredData.map(item => ({
      value: item.waterLevel,
      time: item.time?.substring(0, 5) || '',
    })),
    soilMoisture: filteredData.map(item => ({
      value: item.soilMoisture,
      time: item.time?.substring(0, 5) || '',
    })),
  };

  // Cấu hình rightActions cho CommonHeader
  const rightActions = !hasDataToday
    ? [
        {
          label: '⚠️',
          style: styles.noDataBadge,
          onPress: () => {},
        },
      ]
    : [];

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader
        title="🌡️ IoT Sensor Dashboard"
        subtitle="Giám sát môi trường thông minh"
        rightActions={rightActions}
        showLogo={false}
        showBackButton={true}
        titleStyle={{ fontSize: 24, fontWeight: 'bold', color: '#2C3E50' }}
        subtitleStyle={{ fontSize: 14, color: '#7F8C8D', marginTop: 4 }}
      />
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statsHeader}>
            <Text style={styles.statsTitle}>
              {filteredAverage ? '📊 Trung bình ngày đã lọc' : '📊 Trung bình hôm nay'}
            </Text>
            {filteredAverage && (
              <Text style={styles.filteredDate}>
                {filterDay}/{filterMonth}/{filterYear}
              </Text>
            )}
          </View>
          <View style={styles.statsGrid}>
            <StatCard
              icon="💧"
              title="Mực Nước"
              value={filteredAverage ? filteredAverage.water_level : averageData.water_level}
              unit="mm"
              color="#1976D2"
              bgColor="#E3F2FD"
            />
            <StatCard
              icon="🌡️"
              title="Nhiệt Độ"
              value={filteredAverage ? filteredAverage.temperature : averageData.temperature}
              unit="°C"
              color="#D32F2F"
              bgColor="#FFEBEE"
            />
            <StatCard
              icon="💨"
              title="Độ Ẩm KK"
              value={filteredAverage ? filteredAverage.humidity : averageData.humidity}
              unit="%"
              color="#388E3C"
              bgColor="#E8F5E8"
            />
            <StatCard
              icon="🌱"
              title="Độ Ẩm Đất"
              value={filteredAverage ? filteredAverage.soil_moisture : averageData.soil_moisture}
              unit="level"
              color="#F57C00"
              bgColor="#FFF3E0"
            />
          </View>
        </View>

        {/* Filter Section */}
        <View style={styles.filterSection}>
          <Text style={styles.sectionTitle}>🔍 Lọc Dữ Liệu Theo Ngày</Text>
          <View style={styles.filterContainer}>
            <View style={styles.dateInputRow}>
              <TextInput
                style={styles.filterInput}
                placeholder="DD"
                keyboardType="numeric"
                maxLength={2}
                value={filterDay}
                onChangeText={setFilterDay}
              />
              <Text style={styles.dateSeparator}>/</Text>
              <TextInput
                style={styles.filterInput}
                placeholder="MM"
                keyboardType="numeric"
                maxLength={2}
                value={filterMonth}
                onChangeText={setFilterMonth}
              />
              <Text style={styles.dateSeparator}>/</Text>
              <TextInput
                style={styles.filterInput}
                placeholder="YYYY"
                keyboardType="numeric"
                maxLength={4}
                value={filterYear}
                onChangeText={setFilterYear}
              />
            </View>

            <View style={styles.filterButtons}>
              <TouchableOpacity
                style={[styles.filterButton, styles.applyButton]}
                onPress={filterDataByDate}
              >
                <Text style={styles.filterButtonText}>🔍 Lọc</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.filterButton, styles.clearButton]}
                onPress={clearFilter}
              >
                <Text style={styles.filterButtonText}>🗑️ Xóa lọc</Text>
              </TouchableOpacity>
            </View>
          </View>

          {filteredData.length === 0 && (filterDay || filterMonth || filterYear) && (
            <Text style={styles.noDataFilterText}>
              ⚠️ Không có dữ liệu cho ngày {filterDay}/{filterMonth}/{filterYear}
            </Text>
          )}
        </View>

        {/* Charts */}
        <View style={styles.chartsSection}>
          <Text style={styles.sectionTitle}>📊 Biểu Đồ Theo Dõi</Text>
          <MiniChart
            data={chartData.temperature}
            title="🌡️ Nhiệt Độ (°C)"
            color="#FF6B6B"
          />
          <MiniChart
            data={chartData.humidity}
            title="💨 Độ Ẩm Không Khí (%)"
            color="#4ECDC4"
          />
          <MiniChart
            data={chartData.waterLevel}
            title="💧 Mực Nước (mm)"
            color="#45B7D1"
          />
          <MiniChart
            data={chartData.soilMoisture}
            title="🌱 Độ Ẩm Đất"
            color="#F9CA24"
          />
        </View>

        {/* Recent Data Table */}
        <View style={styles.tableContainer}>
          <Text style={styles.sectionTitle}>
            📋 {filteredData.length > 0 && filteredData !== sensorData ?
              `Dữ Liệu Đã Lọc (${filteredData.length} bản ghi)` :
              'Dữ Liệu Gần Nhất'}
          </Text>
          <View style={styles.tableHeader}>
            <Text style={[styles.headerCell, { flex: 1.5 }]}>Thời gian</Text>
            <Text style={[styles.headerCell, { flex: 1 }]}>Nước</Text>
            <Text style={[styles.headerCell, { flex: 1 }]}>Nhiệt độ</Text>
            <Text style={[styles.headerCell, { flex: 1 }]}>Ẩm KK</Text>
            <Text style={[styles.headerCell, { flex: 1 }]}>Ẩm đất</Text>
          </View>

          {filteredData.slice(0, 15).map((item, index) => (
            <View key={item.id} style={styles.tableRow}>
              <Text style={[styles.tableCell, { flex: 1.5 }]}>
                {item.date} {item.time}
              </Text>
              <Text style={[styles.tableCell, { flex: 1 }]}>{item.waterLevel}</Text>
              <Text style={[styles.tableCell, { flex: 1 }]}>{item.temperature}°</Text>
              <Text style={[styles.tableCell, { flex: 1 }]}>{item.humidity}%</Text>
              <Text style={[styles.tableCell, { flex: 1 }]}>{item.soilMoisture}</Text>
            </View>
          ))}
        </View>

        {/* Export Section */}
        <View style={styles.exportSection}>
          <Text style={styles.sectionTitle}>📥 Xuất Dữ Liệu</Text>
          <TouchableOpacity style={styles.exportButton} onPress={exportToExcel}>
            <Text style={styles.exportButtonText}>📊 Xuất Tất Cả Dữ Liệu</Text>
          </TouchableOpacity>

          <View style={styles.dateExportContainer}>
            <Text style={styles.dateExportTitle}>📅 Xuất Theo Ngày</Text>
            <View style={styles.dateInputRow}>
              <TextInput
                style={styles.dateInput}
                placeholder="DD"
                keyboardType="numeric"
                maxLength={2}
                value={day}
                onChangeText={setDay}
              />
              <Text style={styles.dateSeparator}>/</Text>
              <TextInput
                style={styles.dateInput}
                placeholder="MM"
                keyboardType="numeric"
                maxLength={2}
                value={month}
                onChangeText={setMonth}
              />
              <Text style={styles.dateSeparator}>/</Text>
              <TextInput
                style={styles.dateInput}
                placeholder="YYYY"
                keyboardType="numeric"
                maxLength={4}
                value={year}
                onChangeText={setYear}
              />
            </View>

            <TouchableOpacity
              style={[styles.exportButton, styles.dateExportButton]}
              onPress={exportExcelByDate}
            >
              <Text style={styles.exportButtonText}>📥 Xuất Theo Ngày</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    backgroundColor: Colors.background,
    marginTop:45,
  },
  noDataBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#E74C3C',
  },
  noDataText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  statsContainer: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  statsHeader: {
    marginBottom: 12,
    alignItems: 'center',
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 4,
  },
  filteredDate: {
    fontSize: 12,
    color: '#3498DB',
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 40) / 2,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  filterSection: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
  filterContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  filterInput: {
    borderWidth: 1,
    borderColor: '#BDC3C7',
    borderRadius: 8,
    padding: 12,
    width: 60,
    textAlign: 'center',
    fontSize: 16,
    color: '#2C3E50',
    backgroundColor: '#F8F9FA',
  },
  filterButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  filterButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  applyButton: {
    backgroundColor: '#3498DB',
  },
  clearButton: {
    backgroundColor: '#95A5A6',
  },
  filterButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  noDataFilterText: {
    fontSize: 12,
    color: '#E74C3C',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  statIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  statTitle: {
    fontSize: 12,
    color: '#7F8C8D',
    marginBottom: 4,
    textAlign: 'center',
    fontWeight: '600',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statUnit: {
    fontSize: 11,
    color: '#95A5A6',
    fontWeight: '500',
  },
  chartsSection: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 16,
    marginTop: 8,
  },
  chartContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    color: '#2C3E50',
  },
  chartArea: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 120,
  },
  chartItem: {
    alignItems: 'center',
    flex: 1,
  },
  chartValue: {
    fontSize: 10,
    color: '#7F8C8D',
    marginBottom: 4,
    fontWeight: '500',
  },
  chartBar: {
    width: 16,
    borderRadius: 8,
    marginBottom: 4,
  },
  chartLabel: {
    fontSize: 9,
    color: '#95A5A6',
    transform: [{ rotate: '-45deg' }],
  },
  tableContainer: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  headerCell: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#2C3E50',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ECF0F1',
  },
  tableCell: {
    fontSize: 11,
    textAlign: 'center',
    color: '#7F8C8D',
  },
  exportSection: {
    padding: 16,
    marginBottom: 20,
  },
  exportButton: {
    backgroundColor: '#27AE60',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  exportButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dateExportContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  dateExportTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#2C3E50',
    textAlign: 'center',
  },
  dateInputRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateInput: {
    borderWidth: 1,
    borderColor: '#BDC3C7',
    borderRadius: 8,
    padding: 12,
    width: 60,
    textAlign: 'center',
    fontSize: 16,
    color: '#2C3E50',
  },
  dateSeparator: {
    fontSize: 18,
    color: '#7F8C8D',
    marginHorizontal: 8,
  },
  dateExportButton: {
    backgroundColor: '#3498DB',
  },
});

export default SensorDashboard;
