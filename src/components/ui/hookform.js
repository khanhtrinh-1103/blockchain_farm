import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import CustomInput from './CustomInput';
import { Colors, FontSizes } from '../../constants/themes';

const HookForm = ({ fields, onSubmit, submitButtonText, defaultValues }) => {
  const { control, handleSubmit, formState: { errors, isValid } } = useForm({
    defaultValues,
    mode: 'onChange',
  });

  const validateField = (value, type, required, formData) => {
    console.log('Validating:', { value, type, required, errors }); // Debug
    if (required && !value) return 'Trường này là bắt buộc';
    if (!value) return true;

    switch (type) {
      case 'emailOrPhone':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^\d{10}$/;
        return (emailRegex.test(value) || phoneRegex.test(value)) || 'Email hoặc số điện thoại không hợp lệ';
      case 'phone':
        return /^\d{10}$/.test(value) || 'Số điện thoại phải có đúng 10 số';
      case 'cccd':
        return /^\d{12}$/.test(value) || 'CCCD phải có đúng 12 số';
      case 'yearOfBirth':
        const year = Number(value);
        const currentYear = new Date().getFullYear();
        return (
          /^\d{4}$/.test(value) && year >= 1900 && year <= currentYear
        ) || 'Năm sinh không hợp lệ (1900 - hiện tại)';
      case 'password':
        return value.length >= 6 || 'Mật khẩu phải có ít nhất 6 ký tự';
      case 'confirmPassword':
        return value === formData.password || 'Mật khẩu xác nhận không khớp';
      case 'userName':
        return value.length >= 3 || 'Tên người dùng phải có ít nhất 3 ký tự';
      default:
        return true;
    }
  };

  return (
    <View style={styles.container}>
      {fields.map((field) => (
        <View key={field.name} style={styles.inputContainer}>
          <Controller
            control={control}
            name={field.name}
            rules={{
              required: field.required,
              validate: (value, formData) => validateField(value, field.type, field.required, formData),
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <CustomInput
                style={[styles.input, errors[field.name] && styles.errorInput]}
                placeholder={field.placeholder}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                keyboardType={field.keyboardType || 'default'}
                secureTextEntry={field.secureTextEntry || false}
                maxLength={field.maxLength}
                autoCapitalize={field.autoCapitalize || 'none'}
              />
            )}
          />
          {errors[field.name]?.message && (
            <Text style={styles.errorText}>{errors[field.name].message}</Text>
          )}
        </View>
      ))}
      <TouchableOpacity
        style={[styles.submitButton, !isValid && styles.disabledButton]}
        onPress={handleSubmit(onSubmit)}
        disabled={!isValid}
      >
        <Text style={styles.submitButtonText}>{submitButtonText}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 16,
    backgroundColor: Colors.white,
    fontSize: 16,
    color: '#333',
    width: '100%',
    position: 'relative',
  },
  errorInput: {
    borderColor: '#e91e63',
    borderWidth: 1,
  },
  errorText: {
    color: '#e91e63',
    fontSize: FontSizes.small,
    marginTop: 0,
    marginLeft: 16,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: 40,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    width: '50%',
    alignSelf: 'center',
  },
  disabledButton: {
    backgroundColor: Colors.gray,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});

export default HookForm;