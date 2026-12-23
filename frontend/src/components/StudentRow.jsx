// src/components/StudentRow.jsx
import { useState } from 'react'
import PropTypes from 'prop-types'

export default function StudentRow({ student, onDelete, onUpdateProgram }) {
  const [editing, setEditing] = useState(false)
  const [newProgram, setNewProgram] = useState(student.program)

  async function handleSave() {
    if (!newProgram.trim()) return
    await onUpdateProgram(student._id, newProgram.trim())
    setEditing(false)
  }

  return (
    <li style={{ marginBottom: '0.5rem' }}>
      <strong>
        {student.firstName} {student.lastName}
      </strong>{' '}
      - {student.program} - <span>{student.email}</span>
      {student.skills?.length > 0 && (
        <span> [{student.skills.join(', ')}]</span>
      )}{' '}
      {editing ? (
        <>
          <input
            value={newProgram}
            onChange={(e) => setNewProgram(e.target.value)}
            placeholder="New program"
          />{' '}
          <button onClick={handleSave}>Save</button>{' '}
          <button onClick={() => setEditing(false)}>Cancel</button>
        </>
      ) : (
        <button onClick={() => setEditing(true)}>Edit program</button>
      )}{' '}
      <button onClick={() => onDelete(student._id)}>Delete</button>
    </li>
  )
}

StudentRow.propTypes = {
  student: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    firstName: PropTypes.string.isRequired,
    lastName: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    program: PropTypes.string.isRequired,
    skills: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
  onDelete: PropTypes.func.isRequired,
  onUpdateProgram: PropTypes.func.isRequired,
}
