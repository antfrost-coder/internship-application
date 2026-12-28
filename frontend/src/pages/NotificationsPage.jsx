import { useOutletContext } from 'react-router-dom'
import { api } from '../api/client'
import useAction from '../hooks/useAction'
import { ErrorText, Loaded, Page } from '../components/ui'

const formatTime = (value) => new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

/** Notifications (SCRUM-28, SCRUM-29). The list is loaded by Layout, which shows the unread count. */
export default function NotificationsPage() {
  const notifications = useOutletContext()
  const { run, busy, error } = useAction()
  const hasUnread = notifications.data?.some((n) => !n.isRead)

  return (
    <Page
      title="Notifications"
      actions={
        hasUnread && (
          <button type="button" className="quiet" disabled={busy} onClick={() => run(() => api.put('/notifications/read').then(notifications.reload))}>
            Mark all as read
          </button>
        )
      }
    >
      <ErrorText>{error}</ErrorText>
      <Loaded state={notifications} empty="Nothing new. Updates about applications appear here.">
        {(list) => (
          <ul className="rows compact">
            {list.map((n) => (
              <li key={n.id} className={n.isRead ? '' : 'unread'}>
                <p className="row-main">{n.message}</p>
                <time dateTime={n.createdAt}>{formatTime(n.createdAt)}</time>
              </li>
            ))}
          </ul>
        )}
      </Loaded>
    </Page>
  )
}
