import React, { useEffect, useState } from 'react';
import { View, Text, Button, TextInput } from 'react-native';

const WebSocketExample = () => {
  const [socket, setSocket] = useState(null);
  const [message, setMessage] = useState('');
  const [receivedMessage, setReceivedMessage] = useState('');

  useEffect(() => {
    // Kết nối tới WebSocket server
    const ws = new WebSocket('wss://192.168.1.24:3001');

    ws.onopen = () => {
      console.log('WebSocket Connected');
      setSocket(ws);
    };

    ws.onmessage = (e) => {
      console.log('Message received:', e.data);

      try {
        const data = JSON.parse(e.data);

        // Nếu nhận đúng sensor-data thì lưu payload
        if (data.type === 'sensor-data') {
          setReceivedMessage(JSON.stringify(data.payload, null, 2));
        } else {
          setReceivedMessage(e.data); // fallback nếu không phải dạng sensor-data
        }
        console.log(e.data);
        
      } catch (err) {
        // Nếu không phải JSON (ví dụ là chuỗi thường), thì hiển thị nguyên gốc
        console.error('Error parsing message:', err);
        setReceivedMessage(e.data);
      }
    };

    ws.onerror = (e) => {
      console.error('WebSocket Error:', e.message);
    };

    ws.onclose = (e) => {
      console.log('WebSocket Disconnected:', e.code, e.reason);
      setSocket(null);
    };

    // Cleanup khi component unmount
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, []);

  const sendMessage = () => {
    if (socket && message) {
      socket.send(message);
      setMessage('');
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontWeight: 'bold', fontSize: 18 }}>WebSocket Example</Text>
      <Text style={{ marginVertical: 10 }}>Received:</Text>
      <Text
        style={{
          backgroundColor: '#f0f0f0',
          padding: 10,
          minHeight: 80,
          borderRadius: 5,
        }}
      >
        {receivedMessage}
      </Text>
      <TextInput
        value={message}
        onChangeText={setMessage}
        placeholder="Type a message"
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          padding: 10,
          marginVertical: 10,
          borderRadius: 5,
        }}
      />
      <Button title="Send Message" onPress={sendMessage} />
    </View>
  );
};

export default WebSocketExample;
