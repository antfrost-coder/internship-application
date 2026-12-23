import { api } from '../api/client'
import useAction from '../hooks/useAction'
import useData from '../hooks/useData'
import { useSession } from '../hooks/useSession'
import { ErrorText, Loaded, Page } from '../components/ui'
import { ROLE_LABELS, formatDate } from '../labels'

/** Accounts and roles, for the administrator (SCRUM-15). */
export default function UsersPage() {
  const { user: me } = useSession()
  const users = useData('/users')
  const { run, busy, error } = useAction()

  return (
    <Page title="Users" intro="A new role applies immediately, even if the person is logged in.">
      <ErrorText>{error}</ErrorText>
      <Loaded state={users}>
        {(list) => (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Since</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {list.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>
                        {u.firstName} {u.lastName}
                      </strong>
                    </td>
                    <td>{u.email}</td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td>
                      <select
                        aria-label={`Role of ${u.firstName} ${u.lastName}`}
                        value={u.role}
                        disabled={busy || u.id === me.id}
                        onChange={(e) => {
                          const role = e.target.value
                          run(() => api.put(`/users/${u.id}/role`, { role }).then(users.reload))
                        }}
                      >
                        {Object.entries(ROLE_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Loaded>
    </Page>
  )
}
