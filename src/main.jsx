import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/bungee/latin-400.css';
import '@fontsource-variable/chivo';
import './styles/site.css';
import { App } from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
