import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="bottom-center"
        toastOptions={{
          className: '!rounded-full !border !border-border !bg-card !text-foreground !shadow-lift !text-[14px]',
        }}
      />
    </BrowserRouter>
  </React.StrictMode>,
);
