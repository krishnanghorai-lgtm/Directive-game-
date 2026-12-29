import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { OverridesProvider } from './contexts/OverridesContext.tsx';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <OverridesProvider>
      <App />
    </OverridesProvider>
  </ErrorBoundary>
);
