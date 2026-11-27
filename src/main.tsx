import { createRoot } from 'react-dom/client';
import { LangProvider } from './lib/i18n';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <LangProvider>
    <App />
  </LangProvider>,
);
