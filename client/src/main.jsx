import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import ViotinProvider from './viotin/ViotinProvider.jsx';
import './index.scss';

const base = import.meta.env.BASE_URL || '/';
document.documentElement.style.setProperty(
    '--wiz-blue',
    `url("${base}wiz_blue.PNG")`,
);

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <ViotinProvider>
            <App />
        </ViotinProvider>
    </React.StrictMode>,
);
