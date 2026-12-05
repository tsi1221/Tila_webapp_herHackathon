import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './app/App'
import { AppDataProvider } from './providers/AppDataProvider'
import { AuthProvider } from './providers/AuthProvider'
import { LanguageProvider } from './providers/LanguageProvider'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><BrowserRouter><LanguageProvider><AuthProvider><AppDataProvider><App /></AppDataProvider></AuthProvider></LanguageProvider></BrowserRouter></React.StrictMode>,
)
