import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

export default function SmartFarmingAI() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Cập nhật thời gian
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Lấy dữ liệu thời tiết thực
  const fetchWeather = async () => {
    try {
      const lat = 21.0285; // Hà Nội
      const lon = 105.8542;
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,relative_humidity_2m,precipitation,windspeed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Asia/Bangkok&forecast_days=3`;

      const res = await fetch(url);
      const data = await res.json();

      const now = new Date();
      const currentHour = now.getHours();

      const currentTemp = data.hourly.temperature_2m[currentHour];
      const currentHumidity = data.hourly.relative_humidity_2m[currentHour];
      const currentWind = data.hourly.windspeed_10m[currentHour];
      const todayRain = data.daily.precipitation_sum[0];

      const tomorrowMax = data.daily.temperature_2m_max[1];
      const tomorrowMin = data.daily.temperature_2m_min[1];
      const tomorrowRain = data.daily.precipitation_sum[1];

      setWeather({
        current: {
          temp: currentTemp,
          humidity: currentHumidity,
          wind: currentWind,
          rain: todayRain,
        },
        tomorrow: {
          max: tomorrowMax,
          min: tomorrowMin,
          rain: tomorrowRain,
        },
      });
      setLoading(false);
      setRefreshing(false);
    } catch (error) {
      console.error('Lỗi:', error);
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWeather();
    const interval = setInterval(fetchWeather, 600000); // Cập nhật mỗi 10 phút
    return () => clearInterval(interval);
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWeather();
  };

  // Phân tích và gợi ý AI
  const getAISuggestions = () => {
    if (!weather) return [];

    const suggestions = [];
    const {current, tomorrow} = weather;

    // Nhiệt độ cao
    if (current.temp > 35) {
      suggestions.push({
        type: 'warning',
        icon: '🌡️',
        title: 'Cảnh báo nắng nóng',
        desc: `Nhiệt độ ${current.temp.toFixed(
          1,
        )}°C - Cần tưới nước sớm (5-6h sáng) và che chắn cho cây non`,
        priority: 'high',
      });
    } else if (current.temp > 30) {
      suggestions.push({
        type: 'info',
        icon: '☀️',
        title: 'Thời tiết nóng',
        desc: 'Tăng cường tưới nước 2 lần/ngày, tránh giờ trưa',
        priority: 'medium',
      });
    }

    // Nhiệt độ thấp
    if (current.temp < 15) {
      suggestions.push({
        type: 'warning',
        icon: '❄️',
        title: 'Cảnh báo lạnh',
        desc: `Nhiệt độ ${current.temp.toFixed(
          1,
        )}°C - Che phủ cây bằng nilon, hạn chế tưới nước`,
        priority: 'high',
      });
    }

    // Độ ẩm
    if (current.humidity > 85) {
      suggestions.push({
        type: 'warning',
        icon: '💧',
        title: 'Độ ẩm cao',
        desc: `Độ ẩm ${current.humidity}% - Nguy cơ nấm bệnh, tăng cường thông gió`,
        priority: 'medium',
      });
    } else if (current.humidity < 40) {
      suggestions.push({
        type: 'info',
        icon: '🌵',
        title: 'Không khí khô',
        desc: 'Cần tưới nước thường xuyên, phun sương cho cây',
        priority: 'medium',
      });
    }

    // Mưa
    if (tomorrow.rain > 10) {
      suggestions.push({
        type: 'info',
        icon: '🌧️',
        title: 'Dự báo mưa ngày mai',
        desc: `Có thể mưa ${tomorrow.rain.toFixed(
          1,
        )}mm - Hoãn tưới nước, chuẩn bị thoát nước`,
        priority: 'high',
      });
    }

    // Gió mạnh
    if (current.wind > 20) {
      suggestions.push({
        type: 'warning',
        icon: '💨',
        title: 'Gió mạnh',
        desc: `Tốc độ gió ${current.wind.toFixed(
          1,
        )} km/h - Gia cố cây, che chắn cây non`,
        priority: 'high',
      });
    }

    // Gợi ý mùa vụ theo tháng
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) {
      suggestions.push({
        type: 'success',
        icon: '🌱',
        title: 'Mùa xuân - Thời vụ trồng',
        desc: 'Trồng rau xanh: cải, rau muống, rau lang. Gieo hạt: bí, mướp, đậu',
        priority: 'low',
      });
    } else if (month >= 5 && month <= 7) {
      suggestions.push({
        type: 'success',
        icon: '🍅',
        title: 'Mùa hè - Cây chịu nắng',
        desc: 'Trồng: ớt, cà chua, dưa hấu, bí đỏ. Tưới nước nhiều',
        priority: 'low',
      });
    } else if (month >= 8 && month <= 10) {
      suggestions.push({
        type: 'success',
        icon: '🌾',
        title: 'Mùa thu - Thu hoạch',
        desc: 'Thu hoạch lúa, ngô. Trồng rau mùa đông: cải thảo, củ cải',
        priority: 'low',
      });
    } else {
      suggestions.push({
        type: 'success',
        icon: '🥬',
        title: 'Mùa đông - Cây chịu lạnh',
        desc: 'Trồng: bắp cải, cà rốt, đậu Hà Lan. Che phủ cây',
        priority: 'low',
      });
    }

    return suggestions;
  };

  const suggestions = getAISuggestions();

  const getPriorityColor = priority => {
    switch (priority) {
      case 'high':
        return '#fee2e2';
      case 'medium':
        return '#fef3c7';
      default:
        return '#dcfce7';
    }
  };

  const getPriorityBorder = priority => {
    switch (priority) {
      case 'high':
        return '#fca5a5';
      case 'medium':
        return '#fcd34d';
      default:
        return '#86efac';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#22c55e" />
        <Text style={styles.loadingText}>Đang tải dữ liệu thời tiết...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>AI Nông Nghiệp Thông Minh</Text>
        <Text style={styles.headerSubtitle}>
          {currentTime.toLocaleDateString('vi-VN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </Text>
        <Text style={styles.headerTime}>
          {currentTime.toLocaleTimeString('vi-VN')}
        </Text>
      </View>

      {/* Thời tiết hiện tại */}
      {weather && (
        <View style={styles.weatherSection}>
          <Text style={styles.sectionTitle}>🌤️ Thời tiết Hà Nội</Text>

          <View style={styles.weatherGrid}>
            <View style={[styles.weatherCard, {backgroundColor: '#fff7ed'}]}>
              <Text style={styles.weatherIcon}>🌡️</Text>
              <Text style={styles.weatherLabel}>Nhiệt độ</Text>
              <Text style={[styles.weatherValue, {color: '#ea580c'}]}>
                {weather.current.temp.toFixed(1)}°C
              </Text>
            </View>

            <View style={[styles.weatherCard, {backgroundColor: '#eff6ff'}]}>
              <Text style={styles.weatherIcon}>💧</Text>
              <Text style={styles.weatherLabel}>Độ ẩm</Text>
              <Text style={[styles.weatherValue, {color: '#2563eb'}]}>
                {weather.current.humidity}%
              </Text>
            </View>

            <View style={[styles.weatherCard, {backgroundColor: '#ecfeff'}]}>
              <Text style={styles.weatherIcon}>💨</Text>
              <Text style={styles.weatherLabel}>Gió</Text>
              <Text style={[styles.weatherValue, {color: '#0891b2'}]}>
                {weather.current.wind.toFixed(1)} km/h
              </Text>
            </View>

            <View style={[styles.weatherCard, {backgroundColor: '#eef2ff'}]}>
              <Text style={styles.weatherIcon}>🌧️</Text>
              <Text style={styles.weatherLabel}>Mưa hôm nay</Text>
              <Text style={[styles.weatherValue, {color: '#4f46e5'}]}>
                {weather.current.rain.toFixed(1)} mm
              </Text>
            </View>
          </View>

          {/* Dự báo ngày mai */}
          <View style={styles.forecastCard}>
            <Text style={styles.forecastTitle}>☀️ Dự báo ngày mai</Text>
            <View style={styles.forecastRow}>
              <View style={styles.forecastItem}>
                <Text style={styles.forecastLabel}>Cao nhất</Text>
                <Text style={[styles.forecastValue, {color: '#dc2626'}]}>
                  {weather.tomorrow.max.toFixed(1)}°C
                </Text>
              </View>
              <View style={styles.forecastItem}>
                <Text style={styles.forecastLabel}>Thấp nhất</Text>
                <Text style={[styles.forecastValue, {color: '#2563eb'}]}>
                  {weather.tomorrow.min.toFixed(1)}°C
                </Text>
              </View>
              <View style={styles.forecastItem}>
                <Text style={styles.forecastLabel}>Lượng mưa</Text>
                <Text style={[styles.forecastValue, {color: '#0891b2'}]}>
                  {weather.tomorrow.rain.toFixed(1)} mm
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Gợi ý AI */}
      <View style={styles.suggestionsSection}>
        <Text style={styles.sectionTitle}>
          🤖 Gợi ý AI dựa trên thời tiết thực
        </Text>

        {suggestions.map((sug, idx) => (
          <View
            key={idx}
            style={[
              styles.suggestionCard,
              {
                backgroundColor: getPriorityColor(sug.priority),
                borderColor: getPriorityBorder(sug.priority),
              },
            ]}>
            <View style={styles.suggestionHeader}>
              <Text style={styles.suggestionIcon}>{sug.icon}</Text>
              <View style={styles.suggestionContent}>
                <Text style={styles.suggestionTitle}>{sug.title}</Text>
                <Text style={styles.suggestionDesc}>{sug.desc}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          📡 Dữ liệu từ Open-Meteo API
        </Text>
        <Text style={styles.footerText}>Cập nhật tự động mỗi 10 phút</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0fdf4',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
  },
  header: {
    backgroundColor: '#22c55e',
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 4,
  },
  headerTime: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  weatherSection: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  weatherGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  weatherCard: {
    width: '48%',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth:1,
    borderColor: '#cfcfcfff',
  },
  weatherIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  weatherLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  weatherValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  forecastCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    marginTop: 12,
    borderWidth:1,
    borderColor: '#cfcfcfff',
    
  },
  forecastTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  forecastRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  forecastItem: {
    alignItems: 'center',
    flex: 1,
  },
  forecastLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  forecastValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  suggestionsSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  suggestionCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 2,
    
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  suggestionIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  suggestionDesc: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
});