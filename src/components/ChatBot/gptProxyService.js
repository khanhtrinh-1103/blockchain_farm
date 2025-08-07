import axios from 'axios';

export const fetchGPTReply = async (message) => {
  try {
    const res = await axios.post(
      'https://api.chatanywhere.tech/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'Bạn là trợ lý thông minh, nói tiếng Việt, ngắn gọn.' },
          { role: 'user', content: message },
        ],
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: 'Bearer free',
        },
      }
    );

    const reply = res.data?.choices?.[0]?.message?.content?.trim();
    return reply || 'Xin lỗi, tôi chưa hiểu câu hỏi.';
  } catch (err) {
    console.error('Lỗi GPT proxy:', err.message);
    return 'Bot hiện đang bị lỗi hoặc quá tải.';
  }
};
