import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/design.css';
import './styles/app.css';
import './styles/themes.css';
import { initTheme } from './ui/theme.js';
import App from './app.jsx';
import { resolveApi } from './api/index.js';

initTheme();

resolveApi().finally(() => {
  createRoot(document.getElementById('root')).render(<App />);
});
