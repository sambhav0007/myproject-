// frontend/src/main.jsx (or main.tsx)
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx'; // Make sure this path is correct
import './index.css'; // Make sure your main CSS is imported here

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App /> {/* This line is crucial for rendering your App component */}
  </React.StrictMode>,
);