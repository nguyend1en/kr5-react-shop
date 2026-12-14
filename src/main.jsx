import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext.jsx';
import { AccountProvider } from './context/AccountContext.jsx';
import { ShopProvider } from './context/ShopContext.jsx';
import App from './App.jsx';
// дизайн из КР №3–4 без изменений + дополнения для SPA
import './styles/style.css';
import './styles/responsive.css';
import './styles/spa.css';

// basename = '/' при разработке и '/kr5-react-shop/' на GitHub Pages (см. vite.config.js)
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ToastProvider>
        <AccountProvider>
          <ShopProvider>
            <App />
          </ShopProvider>
        </AccountProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
);
