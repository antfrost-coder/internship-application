/**
 * The journey of an application, from "Submitted" to the approval by the school.
 * `application.status` gives the first steps, `internship.status` the last one.
 */
const STEPS = ['Submitted', 'Under review', 'Interview', 'Accepted', 'School approval']
const POSITION = { pending: 0, under_review: 1, interview: 2, accepted: 3 }

export default function Journey({ application, internship }) {
  if (application.status === 'rejected') {
    return <p className="journey-stopped">The company did not select this application.</p>
  }
  const reached = internship?.status === 'approved' ? 4 : POSITION[application.status]
  return (
    <ol className="journey" aria-label="Progress of the application">
      {STEPS.map((step, i) => (
        <li key={step} className={i <= reached ? 'done' : ''} aria-current={i === reached ? 'step' : undefined}>
          {step}
        </li>
      ))}
    </ol>
  )
}
