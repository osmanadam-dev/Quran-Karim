import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { StreakProvider } from './context/StreakContext';
import { LanguageProvider } from './context/LanguageContext';
import { ReadingHistoryProvider } from './context/ReadingHistoryContext';
import { KhatamProvider } from './context/KhatamContext';
import { registerServiceWorker } from './utils/offlineManager';
import './index.css';

// Register Service Worker for offline Quran text, translations, and audio caching
registerServiceWorker();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <StreakProvider>
          <ReadingHistoryProvider>
            <KhatamProvider>
              <App />
            </KhatamProvider>
          </ReadingHistoryProvider>
        </StreakProvider>
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>,
);


