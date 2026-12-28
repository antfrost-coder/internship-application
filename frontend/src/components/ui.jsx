/** Small building blocks shared by every page. */
import { useEffect, useId, useRef } from 'react'

export function Page({ title, intro, actions, children }) {
  return (
    <main className="page">
      <header className="page-head">
        <div>
          <h1>{title}</h1>
          {intro && <p className="intro">{intro}</p>}
        </div>
        {actions}
      </header>
      {children}
    </main>
  )
}

export function Field({ label, hint, as: Tag = 'input', children, ...props }) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...props}>
        {children}
      </Tag>
      {hint && (
        <small id={`${id}-hint`} className="hint">
          {hint}
        </small>
      )}
    </div>
  )
}

export const ErrorText = ({ children }) =>
  children ? (
    <p className="error" role="alert">
      {children}
    </p>
  ) : null

export const Badge = ({ tone = 'neutral', children }) => <span className={`badge ${tone}`}>{children}</span>

export const Skills = ({ items }) =>
  items?.length > 0 && (
    <ul className="skills">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  )

/** Loading, error and empty states of a list, then its content. */
export function Loaded({ state, empty, children }) {
  if (state.error) return <ErrorText>{state.error}</ErrorText>
  if (state.loading) return <p className="muted">Loading…</p>
  if (empty && state.data.length === 0) return <p className="empty">{empty}</p>
  return children(state.data)
}

/** Native <dialog>: focus trap and Escape key come from the browser. */
export function Dialog({ title, onClose, children }) {
  const ref = useRef(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={titleId}>
      <div className="dialog-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="quiet" onClick={onClose}>
          Close
        </button>
      </div>
      {children}
    </dialog>
  )
}
