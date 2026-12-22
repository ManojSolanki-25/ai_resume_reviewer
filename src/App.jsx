import { lazy, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import { fetchSnapshots } from './store/resumeSlice'

const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const AnalyzerPage = lazy(() => import('./pages/AnalyzerPage'))
const HistoryPage = lazy(() => import('./pages/HistoryPage'))
const HistoryDetailPage = lazy(() => import('./pages/HistoryDetailPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

export default function App() {
  const dispatch = useDispatch()
  const theme = useSelector((s) => s.ui.theme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    dispatch(fetchSnapshots())
  }, [dispatch])

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="analyzer" element={<AnalyzerPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="history/:id" element={<HistoryDetailPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
