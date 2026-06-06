import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Results from './pages/Results'

function App() {
  const [analysisResult, setAnalysisResult] = useState(null)

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Dashboard onAnalysisComplete={setAnalysisResult} />}
        />
        <Route
          path="/results"
          element={
            analysisResult
              ? <Results result={analysisResult} onBack={() => setAnalysisResult(null)} />
              : <Navigate to="/" replace />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
