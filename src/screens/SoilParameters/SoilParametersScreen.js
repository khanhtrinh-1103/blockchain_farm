import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import CommonHeader from '../../components/layout/header'; // Đảm bảo đường dẫn đúng
import { Colors } from '../../constants/themes';

const SoilParametersScreen = () => {
  const parameters = [
    {
      symbol: 'N',
      name: 'Lượng Nitrogen (Đạm) trong đất',
      icon: '🌱',
      color: '#4CAF50',
      value: '45 ppm',
      range: '40-60 ppm',
      status: 'Tốt',
    },
    {
      symbol: 'P',
      name: 'Lượng Phosphorus (Lân) trong đất',
      icon: '🌿',
      color: '#FF9800',
      value: '28 ppm',
      range: '25-35 ppm',
      status: 'Tốt',
    },
    {
      symbol: 'K',
      name: 'Lượng Potassium (Kali) trong đất',
      icon: '🍃',
      color: '#2196F3',
      value: '15 ppm',
      range: '10-20 ppm',
      status: 'Bình thường',
    },
    {
      symbol: 'pH',
      name: 'Độ pH của đất',
      icon: '⚗️',
      color: '#9C27B0',
      value: '6.5',
      range: '6.0-7.0',
      status: 'Lý tưởng',
    },
    {
      symbol: 'Temperature',
      name: 'Nhiệt độ không khí',
      icon: '🌡️',
      color: '#F44336',
      value: '28°C',
      range: '25-32°C',
      status: 'Phù hợp',
    },
    {
      symbol: 'Humidity',
      name: 'Độ ẩm không khí',
      icon: '💧',
      color: '#00BCD4',
      value: '75%',
      range: '60-80%',
      status: 'Tốt',
    },
    {
      symbol: 'Moisture',
      name: 'Độ ẩm của đất',
      icon: '🌊',
      color: '#607D8B',
      value: '65%',
      range: '50-70%',
      status: 'Tốt',
    },
    {
      symbol: 'Crop',
      name: 'Biến mục tiêu, cho biết loại cây trồng được khuyến nghị',
      description: '(ví dụ: lúa, ngô, dưa, chuối,...)',
      icon: '🌾',
      color: '#795548',
      value: 'Lúa',
      range: 'Các loại cây phù hợp',
      status: 'Khuyến nghị',
    },
  ];

  const sampleData = [
    {
      id: 1,
      location: 'Đồng bằng sông Cửu Long',
      N: 42,
      P: 25,
      K: 18,
      pH: 6.2,
      temperature: 29,
      humidity: 78,
      moisture: 62,
      crop: 'Lúa',
    },
    {
      id: 2,
      location: 'Tây Nguyên',
      N: 38,
      P: 30,
      K: 22,
      pH: 5.8,
      temperature: 24,
      humidity: 85,
      moisture: 58,
      crop: 'Cà phê',
    },
    {
      id: 3,
      location: 'Đồng bằng Bắc Bộ',
      N: 48,
      P: 28,
      K: 16,
      pH: 6.8,
      temperature: 26,
      humidity: 72,
      moisture: 68,
      crop: 'Ngô',
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Lý tưởng':
      case 'Tốt':
        return '#4CAF50';
      case 'Phù hợp':
      case 'Bình thường':
        return '#FF9800';
      case 'Khuyến nghị':
        return '#2196F3';
      default:
        return '#757575';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <CommonHeader
        title="Thông Số Đất"
        subtitle="Khuyến nghị cho cây trồng"
        showBackButton={true}
        style={styles.header}
        showLogo={false}
        backgroundColor="#2E7D32"
        titleStyle={{ fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 5 }}
        subtitleStyle={{ fontSize: 16, color: '#C8E6C9', opacity: 0.9 }}
      />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>
            Các thông số trong bộ dữ liệu này thường bao gồm:
          </Text>

          {parameters.map((param, index) => (
            <View key={index} style={styles.parameterCard}>
              <View style={styles.parameterHeader}>
                <View style={styles.iconContainer}>
                  <Text style={styles.icon}>{param.icon}</Text>
                </View>
                <View style={styles.parameterInfo}>
                  <Text style={[styles.parameterSymbol, { color: param.color }]}>
                    {param.symbol}:
                  </Text>
                  <Text style={styles.parameterName}>{param.name}</Text>
                  {param.description && (
                    <Text style={styles.parameterDescription}>
                      {param.description}
                    </Text>
                  )}
                  {/* Dữ liệu mẫu */}
                  <View style={styles.dataContainer}>
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Giá trị hiện tại:</Text>
                      <Text style={styles.dataValue}>{param.value}</Text>
                    </View>
                    <View style={styles.dataRow}>
                      <Text style={styles.dataLabel}>Khoảng tối ưu:</Text>
                      <Text style={styles.dataRange}>{param.range}</Text>
                    </View>
                    <View style={styles.statusContainer}>
                      <Text style={styles.statusLabel}>Trạng thái:</Text>
                      <View style={[styles.statusBadge, { backgroundColor: getStatusColor(param.status) }]}>
                        <Text style={styles.statusText}>{param.status}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
              <View style={[styles.colorIndicator, { backgroundColor: param.color }]} />
            </View>
          ))}

          {/* Dữ liệu mẫu từ các vùng khác nhau */}
          <View style={styles.sampleDataSection}>
            <Text style={styles.sampleDataTitle}>Dữ liệu mẫu từ các vùng</Text>
            {sampleData.map((sample) => (
              <View key={sample.id} style={styles.sampleCard}>
                <View style={styles.sampleHeader}>
                  <Text style={styles.sampleLocation}>{sample.location}</Text>
                  <View style={styles.cropTag}>
                    <Text style={styles.cropTagText}>{sample.crop}</Text>
                  </View>
                </View>
                <View style={styles.sampleDataGrid}>
                  <View style={styles.sampleDataItem}>
                    <Text style={styles.sampleDataLabel}>N:</Text>
                    <Text style={styles.sampleDataValue}>{sample.N} ppm</Text>
                  </View>
                  <View style={styles.sampleDataItem}>
                    <Text style={styles.sampleDataLabel}>P:</Text>
                    <Text style={styles.sampleDataValue}>{sample.P} ppm</Text>
                  </View>
                  <View style={styles.sampleDataItem}>
                    <Text style={styles.sampleDataLabel}>K:</Text>
                    <Text style={styles.sampleDataValue}>{sample.K} ppm</Text>
                  </View>
                  <View style={styles.sampleDataItem}>
                    <Text style={styles.sampleDataLabel}>pH:</Text>
                    <Text style={styles.sampleDataValue}>{sample.pH}</Text>
                  </View>
                  <View style={styles.sampleDataItem}>
                    <Text style={styles.sampleDataLabel}>Nhiệt độ:</Text>
                    <Text style={styles.sampleDataValue}>{sample.temperature}°C</Text>
                  </View>
                  <View style={styles.sampleDataItem}>
                    <Text style={styles.sampleDataLabel}>Độ ẩm KK:</Text>
                    <Text style={styles.sampleDataValue}>{sample.humidity}%</Text>
                  </View>
                  <View style={styles.sampleDataItem}>
                    <Text style={styles.sampleDataLabel}>Độ ẩm đất:</Text>
                    <Text style={styles.sampleDataValue}>{sample.moisture}%</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content:{
    marginTop:30,
  },

  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    backgroundColor:Colors.background,
    marginTop: 55,
    padding:20,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1B5E20',
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 24,
  },
  parameterCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    borderLeftWidth: 4,
    borderLeftColor: '#E0E0E0',
  },
  parameterHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  icon: {
    fontSize: 24,
  },
  parameterInfo: {
    flex: 1,
  },
  parameterSymbol: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  parameterName: {
    fontSize: 16,
    color: '#333333',
    lineHeight: 22,
    marginBottom: 4,
  },
  parameterDescription: {
    fontSize: 14,
    color: '#666666',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  colorIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  dataContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dataLabel: {
    fontSize: 14,
    color: '#666666',
    flex: 1,
  },
  dataValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  dataRange: {
    fontSize: 14,
    color: '#666666',
    fontStyle: 'italic',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusLabel: {
    fontSize: 14,
    color: '#666666',
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  sampleDataSection: {
    marginTop: 30,
  },
  sampleDataTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1B5E20',
    marginBottom: 20,
    textAlign: 'center',
  },
  sampleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sampleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sampleLocation: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1B5E20',
    flex: 1,
  },
  cropTag: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  cropTagText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  sampleDataGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  sampleDataItem: {
    width: '48%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 4,
  },
  sampleDataLabel: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  sampleDataValue: {
    fontSize: 14,
    color: '#333333',
    fontWeight: 'bold',
  },
});

export default SoilParametersScreen;
