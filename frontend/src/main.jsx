import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ReaderAuthProvider } from './context/ReaderAuthContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <ReaderAuthProvider>
          <App />
        </ReaderAuthProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
