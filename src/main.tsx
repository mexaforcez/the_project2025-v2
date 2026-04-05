import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// 1. นำเข้า BrowserRouter จาก react-router-dom
import { BrowserRouter } from 'react-router-dom'
import './styles/index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* 2. ครอบ App ทั้งหมดด้วย BrowserRouter */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

