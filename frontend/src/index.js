/**
 * index.js
 * ────────
 * React entry point.
 * Imports global styles (theme.css) then mounts <App> into #root.
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import './assets/styles/theme.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
