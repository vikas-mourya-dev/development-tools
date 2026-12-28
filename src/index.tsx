import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/outfit';
import '@fontsource-variable/syne';
import '@fontsource-variable/jetbrains-mono';
import './styles/tokens.css';
import './styles/components.css';
import './styles/home.css';
import './styles/previews.css';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(<React.StrictMode><App /></React.StrictMode>);
