import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { SessionBar } from './components/session-bar'
import { BusinessPage } from './pages/business-page'
import { NotFoundPage } from './pages/not-found-page'
import { SearchPage } from './pages/search-page'

export function App() {
  return (
    <BrowserRouter>
      <SessionBar />
      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route path="/businesses/:id" element={<BusinessPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
