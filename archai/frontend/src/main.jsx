import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: { fontFamily: "'DM Sans', sans-serif", fontSize: '13px', background: '#1A1714', color: '#FAF8F5' },
          success: { iconTheme: { primary: '#4A7C59', secondary: '#FAF8F5' } },
          error: { iconTheme: { primary: '#C0614A', secondary: '#FAF8F5' } }
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
