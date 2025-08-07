import React, { createContext, useContext, useState } from 'react';

const ChatBotContext = createContext();

export const ChatBotProvider = ({ children }) => {
  const [isChatVisible, setIsChatVisible] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: 'Xin chào! Tôi là chatbot hỗ trợ. Tôi có thể giúp gì cho bạn?',
      isBot: true,
      timestamp: new Date().toISOString(),
    },
  ]);

  const openChat = () => {
    setIsChatVisible(true);
    setHasNewMessage(false);
  };

  const closeChat = () => {
    setIsChatVisible(false);
  };

  const addMessage = (message) => {
    setMessages(prev => [...prev, message]);
  };

  const setNewMessageNotification = (hasNew) => {
    if (!isChatVisible) {
      setHasNewMessage(hasNew);
    }
  };

  const clearMessages = () => {
    setMessages([
      {
        id: '1',
        text: 'Xin chào! Tôi là chatbot hỗ trợ. Tôi có thể giúp gì cho bạn?',
        isBot: true,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  return (
    <ChatBotContext.Provider
      value={{
        isChatVisible,
        hasNewMessage,
        messages,
        openChat,
        closeChat,
        addMessage,
        setNewMessageNotification,
        clearMessages,
      }}
    >
      {children}
    </ChatBotContext.Provider>
  );
};

export const useChatBot = () => {
  const context = useContext(ChatBotContext);
  if (!context) {
    throw new Error('useChatBot must be used within a ChatBotProvider');
  }
  return context;
};