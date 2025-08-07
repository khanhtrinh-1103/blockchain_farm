import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { Colors, FontSizes, FontWeights } from '../../constants/themes'; // Kiểm tra đường dẫn
// --- Button có nền + text ---
const ButtonMain = ({ 
  title, 
  onPress,
  icon, 
  iconPosition = 'left', 
  style, 
  textStyle, 
  disabled, 
  children 
}) => {
  return (
    <TouchableOpacity 
      style={[styles.mainButton, style, disabled && styles.disabled]} 
      onPress={onPress} 
      disabled={disabled}
    >
      <View style={styles.mainContent}>
        {icon && iconPosition === 'left' && <View style={styles.iconWrapper}>{icon}</View>}
        {children ? (
          children
        ) : (
          <Text style={[styles.mainButtonText, textStyle]}>{title}</Text>
        )}
        {icon && iconPosition === 'right' && <View style={styles.iconWrapper}>{icon}</View>}
      </View>
    </TouchableOpacity>
  );
};

// --- Button chỉ có text ---
const ButtonText = ({ title, onPress, style, textStyle }) => {
  return (
    <TouchableOpacity style={style} onPress={onPress}>
      <Text style={[styles.textButton, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

// --- Button icon hình tròn ---
const ButtonIcon = ({
  onPress,
  icon,
  size = 60,
  backgroundColor = Colors.background,
  style,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.iconButton,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
        },
        style,
      ]}
      onPress={onPress}
    >
      <View style={styles.iconContainer}>{icon}</View>
    </TouchableOpacity>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  mainButton: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 2,
  },
  mainButtonText: {
    color: Colors.white,
    fontWeight: FontWeights.bold,
    fontSize: FontSizes.regular,
  },
  disabled: {
    opacity: 0.5,
  },
  textButton: {
    color: '#fff',
    fontWeight: FontWeights.bold,
    fontSize: FontSizes.regular,
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    marginHorizontal: 6,
  },
});

// --- Export gộp ---
const Button = {
  main: ButtonMain,
  text: ButtonText,
  icon: ButtonIcon,
};

export default Button;
