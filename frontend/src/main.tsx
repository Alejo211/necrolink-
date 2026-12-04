import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { TranslationProvider } from './lib/i18n/context'
import { NotificationProvider } from './lib/contexts/NotificationContext'
import { ThemeProvider } from './lib/contexts/ThemeContext'
import './index.css'

const rootElement = document.getElementById('app')
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <ThemeProvider>
        <TranslationProvider>
          <NotificationProvider>
            <App />
          </NotificationProvider>
        </TranslationProvider>
      </ThemeProvider>
    </React.StrictMode>,
  )
} else {
  console.error('Failed to find root element with id "app"')
}
