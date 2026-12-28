import { NavLink, Outlet } from 'react-router-dom'
import useData from '../hooks/useData'
import { useSession } from '../hooks/useSession'
import { ROLE_LABELS } from '../labels'

const MENUS = {
  student: [
    ['/offers', 'Offers'],
    ['/applications', 'My applications'],
    ['/profile', 'My profile'],
  ],
  recruiter: [
    ['/candidates', 'Candidates'],
    ['/my-offers', 'My offers'],
    ['/company', 'My company'],
  ],
  school_staff: [
    ['/monitoring', 'Students'],
    ['/validations', 'Validations'],
    ['/offers', 'Offers'],
  ],
  admin: [
    ['/users', 'Users'],
    ['/monitoring', 'Students'],
    ['/validations', 'Validations'],
    ['/offers', 'Offers'],
  ],
}

export default function Layout() {
  const { user, logOut } = useSession()
  const notifications = useData('/notifications')
  const unread = notifications.data?.filter((n) => !n.isRead).length ?? 0

  return (
    <>
      <header className="topbar">
        <span className="brand">
          <img src="/favicon.svg" alt="" width="28" height="28" /> Internship Application
        </span>
        <nav aria-label="Main">
          {MENUS[user.role].map(([to, label]) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
          <NavLink to="/notifications">
            Notifications{unread > 0 && <span className="count" aria-label={`${unread} unread`}>{unread}</span>}
          </NavLink>
        </nav>
        <div className="who">
          <span>
            <strong>
              {user.firstName} {user.lastName}
            </strong>
            <small>{ROLE_LABELS[user.role]}</small>
          </span>
          <button type="button" className="quiet" onClick={logOut}>
            Log out
          </button>
        </div>
      </header>
      <Outlet context={notifications} />
    </>
  )
}
