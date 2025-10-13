import React, {useEffect} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {useForm, Controller, useWatch} from 'react-hook-form';
import CustomInput from './CustomInput';
import {Colors, FontSizes} from '../../constants/themes';

const HookForm = ({fields, defaultValues, onChangeForm, onValidChange}) => {
  const {
    control,
    formState: {errors, isValid},
  } = useForm({
    defaultValues,
    mode: 'onChange', // 🔹 Validate realtime
  });

  const formValues = useWatch({control});

  useEffect(() => {
    if (onChangeForm) onChangeForm(formValues);
  }, [formValues, onChangeForm]);

  useEffect(() => {
    if (onValidChange) onValidChange(isValid);
  }, [isValid, onValidChange]);

  const validateField = (value, type, required, formData) => {
    if (required && !value) return 'Trường này là bắt buộc';
    if (!value) return true;

    switch (type) {
      case 'emailOrPhone':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[0-9]{10,11}$/;
        return (
          emailRegex.test(value) ||
          phoneRegex.test(value) ||
          'Email hoặc số điện thoại không hợp lệ'
        );
      case 'phone':
        return /^\d{10}$/.test(value) || 'Số điện thoại phải có đúng 10 số';
      case 'cccd':
        return /^\d{12}$/.test(value) || 'CCCD phải có đúng 12 số';
      case 'yearOfBirth':
        const year = Number(value);
        const currentYear = new Date().getFullYear();
        return (
          (/^\d{4}$/.test(value) && year >= 1900 && year <= currentYear) ||
          'Năm sinh không hợp lệ (1900 - hiện tại)'
        );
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
      {fields.map(field => (
        <View key={field.name} style={styles.inputContainer}>
          <Controller
            control={control}
            name={field.name}
            rules={{
              required: field.required,
              validate: value =>
                validateField(value, field.type, field.required, formValues),
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <CustomInput
                style={[
                  styles.input,
                  errors[field.name] && styles.errorInput,
                ]}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {width: '100%'},
  inputContainer: {marginBottom: 8},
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
  },
  errorInput: {borderColor: '#e91e63'},
  errorText: {
    color: '#e91e63',
    fontSize: FontSizes.small,
    marginLeft: 16,
  },
});

export default HookForm;
