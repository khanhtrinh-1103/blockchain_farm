import { Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

// Xác định thiết bị có phải là tablet không
export const isTablet = width >= 600 || Platform.OS === 'ios' && Platform.isPad;

// Định nghĩa chiều ngắn và chiều dài
const [shortDimension, longDimension] = width < height ? [width, height] : [height, width];

// Kích thước chuẩn tham chiếu (ví dụ từ iPhone X hoặc 13)
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 800;

// Scale theo width hoặc height tùy theo thiết bị
export const scale = size =>
  (isTablet
    ? longDimension / guidelineBaseHeight
    : shortDimension / guidelineBaseWidth) * size;

// Scale vừa phải (dễ kiểm soát hơn)
export const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;