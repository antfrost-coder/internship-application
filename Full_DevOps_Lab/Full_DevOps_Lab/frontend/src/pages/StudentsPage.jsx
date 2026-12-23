// src/pages/StudentsPage.jsx
import useStudents from '../hooks/useStudents'
import StudentRow from '../components/StudentRow'
import StudentForm from '../components/StudentForm'

export default function StudentsPage() {
  const {
    students,
    loading,
    error,
    reload,
    deleteStudent,
    updateStudentProgram,
  } = useStudents()

  if (loading) return <p>Loading students...</p>

  return (
    <div>
      <h2>Students</h2>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      <StudentForm onCreated={reload} />
      <button onClick={reload}>Refresh</button>
      {students.length === 0 ? (
        <p>No students yet. Add one above!</p>
      ) : (
        <ul>
          {students.map((s) => (
            <StudentRow
              key={s._id}
              student={s}
              onDelete={deleteStudent}
              onUpdateProgram={updateStudentProgram}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
