/**
 * Matching between a student and an offer (BRD 1.1): share of the required
 * skills that the student has, from 0 to 100. Null when the offer lists no skill.
 */
export function matchScore (studentSkills = [], requiredSkills = []) {
  if (requiredSkills.length === 0) return null
  const known = new Set(studentSkills.map(s => s.toLowerCase()))
  const found = requiredSkills.filter(s => known.has(s.toLowerCase()))
  return Math.round(100 * found.length / requiredSkills.length)
}
