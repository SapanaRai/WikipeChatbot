// App.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import RegisterForm from './components/RegisterForm.jsx';
import LoginForm from './components/LoginForm.jsx';
import Chatbot from './components/Chatbot.jsx';

const App = () => {
  return (
    <Routes>
      <Route path="/Chatbot" element={<Chatbot />} />
      <Route path="/register" element={<RegisterForm />} />
      <Route path="/" element={<LoginForm />} />
    </Routes>
  );
};

export default App;
