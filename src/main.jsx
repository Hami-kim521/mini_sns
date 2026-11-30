import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { LangProvider } from './lib/i18n.jsx'
import { AuthProvider } from './lib/auth.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* GitHub Pages 는 새로고침 시 하위 경로를 처리하지 못하므로 HashRouter 를 사용합니다. */}
    <HashRouter>
      <LangProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </LangProvider>
    </HashRouter>
  </StrictMode>,
)
