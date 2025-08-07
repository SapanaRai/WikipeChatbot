import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Chatbot = () => {
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  const [messages, setMessages] = useState([
    { from: 'bot', text: ' Hi! I’m your Wikipedia bot. Ask me anything!' },
  ]);
  const [input, setInput] = useState('');

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = input.trim();
    setMessages((msgs) => [...msgs, { from: 'user', text: userMessage }]);
    setInput('');

    try {
      const res = await axios.post('http://localhost:5000/chat', {
        message: userMessage,
      });
      setMessages((msgs) => [...msgs, { from: 'bot', text: res.data.reply }]);
    } catch (error) {
      setMessages((msgs) => [
        ...msgs,
        { from: 'bot', text: 'Sorry, something went wrong!' },
      ]);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/register'); // Redirect to register page after logout
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white shadow-lg rounded-2xl flex flex-col h-[600px]">
      {/* Header */}
      <div className="bg-blue-600 text-white flex justify-between items-center py-4 px-6 rounded-t-2xl">
        <span>Wikipedia Chatbot Hi {username}</span>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>

      {/* Chat area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${
              msg.from === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`px-4 py-2 rounded-2xl text-sm max-w-[75%] shadow ${
                msg.from === 'user'
                  ? 'bg-blue-500 text-white'
                  : msg.text.includes('Hi! I’m your Wikipedia bot')
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-900'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      {/* Input area */}
      <div className="flex items-center p-4 border-t">
        <input
          type="text"
          placeholder="Ask something..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') sendMessage();
          }}
          className="px-4 py-2 border border-blue-500 rounded-full text-black flex-grow"
        />
        <button
          onClick={sendMessage}
          className="bg-blue-600 rounded-full text-white px-6 py-3 ml-2"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default Chatbot;
