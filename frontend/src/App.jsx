import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { useTheme } from './hooks/useTheme'
import { HomePage } from './pages/HomePage'

export function App() {
  const { theme, toggleTheme } = useTheme()
  const [mode, setMode] = useState('DEMO')

  return (
    <BrowserRouter>
      <AppShell
        title="System Health"
        mode={mode}
        theme={theme}
        onToggleTheme={toggleTheme}
      >
        <Routes>
          <Route path="/" element={<HomePage onModeChange={setMode} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}

export default App
