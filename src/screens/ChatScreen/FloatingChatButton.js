import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from 'react-native-vector-icons';
import ChatScreen from './ChatScreen';

const FloatingChatButton = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);

  const toggleChat = () => {
    setIsChatOpen(!isChatOpen);
  };

  return (
    <>
      <TouchableOpacity style={styles.button} onPress={toggleChat}>
        <Feather name="message-circle" size={30} color="#fff" />
      </TouchableOpacity>
      {isChatOpen && <ChatScreen isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />}
    </>
  );
};

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#007AFF',
    borderRadius: 30,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
});

export default FloatingChatButton;
