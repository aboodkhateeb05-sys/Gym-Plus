import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import Toaster from './components/Toaster';
import { AuthProvider } from './store/AuthContext';
import { UiProvider } from './store/UiContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <UiProvider>
        <AuthProvider>
          <App />
          <Toaster />
        </AuthProvider>
    </UiProvider>
  </BrowserRouter>
);
