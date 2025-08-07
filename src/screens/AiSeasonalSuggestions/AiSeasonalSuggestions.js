import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {cloudIcon, SunIcon, Umbrella} from '../../assets/icons/Icons';
// import { Calendar, Cloud, Droplets, Sun, Thermometer, Sprout, Leaf, Apple } from 'lucide-react-native';

const seasonalData = {
  spring: {
    name: 'Xuân',
    color: '#22c55e',
    icon: Umbrella,
    suggestions: [
      {
        title: 'Trồng rau xanh',
        desc: 'Thời điểm lý tưởng để trồng rau cải, rau muống, rau lang',
        priority: 'high',
      },
      {
        title: 'Chuẩn bị đất',
        desc: 'Xới đất, bón phân hữu cơ cho mùa vụ mới',
        priority: 'medium',
      },
      {
        title: 'Gieo hạt giống',
        desc: 'Gieo các loại hạt giống như bí, mướp, đậu',
        priority: 'high',
      },
    ],
  },
  summer: {
    name: 'Hè',
    color: '#f59e0b',
    icon: SunIcon,
    suggestions: [
      {
        title: 'Tưới nước thường xuyên',
        desc: 'Tăng cường tưới nước vào buổi sáng sớm và chiều tối',
        priority: 'high',
      },
      {
        title: 'Trồng cây chịu nắng',
        desc: 'Trồng ớt, cà chua, dưa hấu, bí đỏ',
        priority: 'medium',
      },
      {
        title: 'Che chắn nắng',
        desc: 'Sử dụng lưới che nắng cho cây non và rau xanh',
        priority: 'high',
      },
    ],
  },
  autumn: {
    name: 'Thu',
    color: '#ea580c',
    icon: cloudIcon,
    suggestions: [
      {
        title: 'Thu hoạch mùa vụ',
        desc: 'Thời điểm thu hoạch lúa, ngô, khoai lang',
        priority: 'high',
      },
      {
        title: 'Trồng rau mùa đông',
        desc: 'Bắt đầu trồng cải thảo, củ cải, su hào',
        priority: 'medium',
      },
      {
        title: 'Phòng chống sâu bệnh',
        desc: 'Kiểm tra và xử lý sâu bệnh trước mùa đông',
        priority: 'medium',
      },
    ],
  },
  winter: {
    name: 'Đông',
    color: '#3b82f6',
    icon: cloudIcon,
    suggestions: [
      {
        title: 'Bảo vệ cây khỏi lạnh',
        desc: 'Che phủ cây bằng nilon hoặc lưới bảo vệ',
        priority: 'high',
      },
      {
        title: 'Trồng cây chịu lạnh',
        desc: 'Trồng bắp cải, cà rốt, đậu Hà Lan',
        priority: 'medium',
      },
      {
        title: 'Giảm tưới nước',
        desc: 'Giảm tần suất tưới nước do độ ẩm cao',
        priority: 'low',
      },
    ],
  },
};

const weatherTips = [
  {
    icon: SunIcon,
    title: 'Nhiệt độ',
    tip: 'Theo dõi nhiệt độ để điều chỉnh lịch trồng trọt',
  },
  {
    icon: SunIcon,
    title: 'Độ ẩm',
    tip: 'Duy trì độ ẩm đất từ 60-80% cho cây trồng',
  },
  {
    icon: SunIcon,
    title: 'Ánh sáng',
    tip: 'Đảm bảo cây nhận đủ 6-8 tiếng ánh sáng/ngày',
  },
];

export default function AiSeasonalSuggestions() {
  const [selectedSeason, setSelectedSeason] = useState('spring');
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getCurrentSeason = () => {
    const month = currentDate.getMonth();
    if (month >= 2 && month <= 4) {
      return 'spring';
    }
    if (month >= 5 && month <= 7) {
      return 'summer';
    }
    if (month >= 8 && month <= 10) {
      return 'autumn';
    }
    return 'winter';
  };

  const currentSeason = getCurrentSeason();
  const seasonData = seasonalData[selectedSeason];
  const IconComponent = seasonData.icon;

  const getPriorityColor = priority => {
    switch (priority) {
      case 'high':
        return '#ef4444';
      case 'medium':
        return '#f59e0b';
      case 'low':
        return '#22c55e';
      default:
        return '#6b7280';
    }
  };

  const getPriorityText = priority => {
    switch (priority) {
      case 'high':
        return 'Ưu tiên cao';
      case 'medium':
        return 'Ưu tiên trung bình';
      case 'low':
        return 'Ưu tiên thấp';
      default:
        return 'Bình thường';
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, {backgroundColor: seasonData.color}]}>
        <View style={styles.headerContent}>
          <IconComponent size={40} color="white" />
          <Text style={styles.headerTitle}>AI Nông Nghiệp Thông Minh</Text>
          <Text style={styles.headerSubtitle}>
            Gợi ý mùa vụ được cá nhân hóa
          </Text>
        </View>
      </View>

      {/* Current Season Indicator */}
      <View style={styles.currentSeasonCard}>
        <Text style={styles.currentSeasonText}>
          Mùa hiện tại:{' '}
          <Text
            style={[
              styles.currentSeasonName,
              {color: seasonalData[currentSeason].color},
            ]}>
            {seasonalData[currentSeason].name}
          </Text>
        </Text>
        <Text style={styles.dateText}>
          {currentDate.toLocaleDateString('vi-VN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </Text>
      </View>

      {/* Season Selector */}
      <View style={styles.seasonSelector}>
        <Text style={styles.sectionTitle}>Chọn mùa để xem gợi ý</Text>
        <View style={styles.seasonButtons}>
          {Object.entries(seasonalData).map(([key, season]) => {
            const SeasonIcon = season.icon;
            return (
              <TouchableOpacity
                key={key}
                style={[
                  styles.seasonButton,
                  {
                    backgroundColor:
                      selectedSeason === key ? season.color : '#f3f4f6',
                  },
                ]}
                onPress={() => setSelectedSeason(key)}>
                <SeasonIcon
                  size={24}
                  color={selectedSeason === key ? 'white' : season.color}
                />
                <Text
                  style={[
                    styles.seasonButtonText,
                    {color: selectedSeason === key ? 'white' : season.color},
                  ]}>
                  {season.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* AI Suggestions */}
      <View style={styles.suggestionsSection}>
        <Text style={styles.sectionTitle}>
          🤖 Gợi ý AI cho mùa {seasonData.name}
        </Text>
        {seasonData.suggestions.map((suggestion, index) => (
          <View key={index} style={styles.suggestionCard}>
            <View style={styles.suggestionHeader}>
              <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
              <View
                style={[
                  styles.priorityBadge,
                  {backgroundColor: getPriorityColor(suggestion.priority)},
                ]}>
                <Text style={styles.priorityText}>
                  {getPriorityText(suggestion.priority)}
                </Text>
              </View>
            </View>
            <Text style={styles.suggestionDesc}>{suggestion.desc}</Text>
          </View>
        ))}
      </View>

      {/* Weather Tips */}
      <View style={styles.weatherSection}>
        <Text style={styles.sectionTitle}>🌤️ Lời khuyên thời tiết</Text>
        {weatherTips.map((tip, index) => {
          const TipIcon = tip.icon;
          return (
            <View key={index} style={styles.weatherTip}>
              <View style={styles.weatherIconContainer}>
                <TipIcon size={24} color={seasonData.color} />
              </View>
              <View style={styles.weatherTipContent}>
                <Text style={styles.weatherTipTitle}>{tip.title}</Text>
                <Text style={styles.weatherTipText}>{tip.tip}</Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* AI Insights */}
      <View style={styles.insightsSection}>
        <Text style={styles.sectionTitle}>Thông tin chi tiết từ AI</Text>
        <View style={styles.insightCard}>
          <Text style={styles.insightTitle}>Dự đoán năng suất</Text>
          <Text style={styles.insightText}>
            Dựa trên dữ liệu thời tiết và lịch sử trồng trọt, AI dự đoán năng
            suất mùa vụ này sẽ tăng 15% so với năm trước nếu áp dụng các gợi ý.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 10,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 5,
  },
  currentSeasonCard: {
    margin: 20,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  currentSeasonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 10,
  },
  currentSeasonName: {
    fontWeight: 'bold',
  },
  dateText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 5,
  },
  seasonSelector: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 15,
  },
  seasonButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  seasonButton: {
    flex: 1,
    alignItems: 'center',
    padding: 15,
    marginHorizontal: 5,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  seasonButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 5,
  },
  suggestionsSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  suggestionCard: {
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
  suggestionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  suggestionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
  },
  suggestionDesc: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  weatherSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  weatherTip: {
    flexDirection: 'row',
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
  weatherIconContainer: {
    marginRight: 15,
  },
  weatherTipContent: {
    flex: 1,
  },
  weatherTipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  weatherTipText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  insightsSection: {
    marginHorizontal: 20,
    marginBottom: 30,
  },
  insightCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  insightTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 10,
    marginBottom: 10,
  },
  insightText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});
