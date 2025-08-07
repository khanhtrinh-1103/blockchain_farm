import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Platform,
  StatusBar,
  Dimensions,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useChatBot } from './ChatBotContext';

const { height } = Dimensions.get('window');

const ChatBotModal = () => {
  const {
    isChatVisible,
    closeChat,
    clearMessages,
  } = useChatBot();

  const handleClearChat = () => {
    // Có thể show Alert.confirm nếu muốn
    clearMessages();
  };

  return (
    <Modal
      visible={isChatVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={closeChat}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <StatusBar barStyle="light-content" backgroundColor="#0084ff" />

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={closeChat} style={styles.backButton}>
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <Text style={styles.headerTitle}>Chatbot Hỗ Trợ</Text>
              <Text style={styles.headerSubtitle}>WebView GPT</Text>
            </View>
            <TouchableOpacity onPress={handleClearChat} style={styles.clearButton}>
              <Text style={styles.clearButtonText}>⋯</Text>
            </TouchableOpacity>
          </View>

          {/* WebView chat */}
          <WebView
            source={{ uri: 'https://chatgpt.com/' }} // hoặc https://chat.openai.com nếu đã login
            style={styles.webview}
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    height: height * 0.8,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#0084ff',
    paddingTop: Platform.OS === 'ios' ? 50 : 12,
  },
  backButton: {
    marginRight: 12,
  },
  backButtonText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  clearButton: {
    padding: 8,
  },
  clearButtonText: {
    fontSize: 20,
    color: '#fff',
  },
  webview: {
    flex: 1,
  },
});

export default ChatBotModal;
