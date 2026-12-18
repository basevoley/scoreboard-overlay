import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './theme/theme.css';
import './seasonal/christmas/christmas.css';
import SpectatorApp from './SpectatorApp';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(<SpectatorApp />);
