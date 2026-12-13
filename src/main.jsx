import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import theme from './data/theme.json';
import App from './App.jsx';
import './index.css';

for (const [key, value] of Object.entries(theme)) {
  document.documentElement.style.setProperty('--store-' + key, value);
}

createRoot(document.getElementById('root')).render(<StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>);
