import { useCallback, useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { api, getToken, setToken } from './api/client'
import { SessionContext } from './hooks/useSession'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import OffersPage from './pages/OffersPage'
import MyApplicationsPage from './pages/MyApplicationsPage'
import ProfilePage from './pages/ProfilePage'
import CompanyPage from './pages/CompanyPage'
import MyOffersPage from './pages/MyOffersPage'
import CandidatesPage from './pages/CandidatesPage'
import MonitoringPage from './pages/MonitoringPage'
import ValidationsPage from './pages/ValidationsPage'
import UsersPage from './pages/UsersPage'
import NotificationsPage from './pages/NotificationsPage'

/**
 * Pages of each role; the first one is the home page. This only shapes the
 * interface: the API checks the role again on every request.
 */
const PAGES = {
  student: { offers: OffersPage, applications: MyApplicationsPage, profile: ProfilePage },
  recruiter: { candidates: CandidatesPage, 'my-offers': MyOffersPage, company: CompanyPage },
  school_staff: { monitoring: MonitoringPage, validations: ValidationsPage, offers: OffersPage },
  admin: { users: UsersPage, monitoring: MonitoringPage, validations: ValidationsPage, offers: OffersPage },
}

export default function App() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(() => Boolean(getToken()))

  const logOut = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [])

  // After a page refresh, the saved token brings the session back.
  useEffect(() => {
    window.addEventListener('session-expired', logOut)
    if (getToken()) {
      api
        .get('/auth/me')
        .then(setUser)
        .catch(() => {})
        .finally(() => setChecking(false))
    }
    return () => window.removeEventListener('session-expired', logOut)
  }, [logOut])

  const session = useMemo(() => ({ user, setUser, logOut }), [user, logOut])

  if (checking) return <p className="muted page">Loading…</p>

  const pages = user ? PAGES[user.role] : null
  // A recruiter without a company starts by creating it.
  const home = user?.role === 'recruiter' && !user.companyId ? 'company' : pages && Object.keys(pages)[0]

  return (
    <SessionContext value={session}>
      <BrowserRouter>
        {user ? (
          <Routes>
            <Route element={<Layout key={user.id} />}>
              {Object.entries(pages).map(([path, PageComponent]) => (
                <Route key={path} path={path} element={<PageComponent />} />
              ))}
              <Route path="notifications" element={<NotificationsPage />} />
            </Route>
            <Route path="*" element={<Navigate to={`/${home}`} replace />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        )}
      </BrowserRouter>
    </SessionContext>
  )
}
