import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {installProductionDiagnostics} from './utils/diagnostics';

installProductionDiagnostics();

const root = createRoot(document.getElementById('root')!);
if (import.meta.env.DEV && window.location.pathname === '/__avatar-gallery') {
  void import('./components/avatars/AvatarGallery').then(({ default: Gallery }) => root.render(<Gallery />));
} else {
  root.render(<App />);
}
