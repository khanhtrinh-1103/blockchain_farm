import React from 'react';
import { TextInput, Text, View, StyleSheet } from 'react-native';
import { Colors, FontSizes } from '../../constants/themes';

const CustomInput = ({ style, errorMessage, ...props }) => {
  return (
    <View>
      <TextInput
        style={[
          styles.input,
          style,
          props.value === '' && props.required && { borderWidth: 1, borderColor: '#e91e63' }, // Viền đỏ khi để trống
        ]}
        placeholderTextColor={Colors.gray}
        {...props}
      />
      {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    marginBottom: 8,
    fontSize: FontSizes.regular,
    color: Colors.black,
  },
  errorText: {
    color: '#e91e63',
    fontSize: FontSizes.small,
    marginTop: 0,
    marginLeft: 16,
  },
});

export default CustomInput;