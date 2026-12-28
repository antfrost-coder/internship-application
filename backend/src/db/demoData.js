/**
 * Extra records loaded by `npm run seed` on top of seedData.js, so the screens
 * look like a platform in use. The tests only use seedData.js.
 */
import { Student, Company, Offer, Application, User } from '../models/index.js'
import { ROLES } from '../utils/roles.js'

const PEOPLE = [
  ['Nora', 'Lambert', 'A4 DIA', ['Python', 'Machine Learning', 'SQL']],
  ['Tom', 'Garcia', 'A4 OCC', ['Docker', 'Linux', 'Go']],
  ['Jade', 'Rousseau', 'A4 CCC', ['Java', 'Cybersecurity']],
  ['Adam', 'Fournier', 'A4 DIA', ['R', 'Statistics']],
  ['Lina', 'Girard', 'A4 OCC', ['React', 'TypeScript', 'Figma']]
]

const COMPANIES = [
  { name: 'GreenGrid', sector: 'Energy', city: 'Nantes', website: 'https://greengrid.example.com', contactName: 'Paul Faure', contactEmail: 'talent@greengrid.example.com' },
  { name: 'SecureLab', sector: 'Cybersecurity', city: 'Rennes', website: 'https://securelab.example.com', contactName: 'Emma Colin', contactEmail: 'jobs@securelab.example.com' },
  { name: 'PixelForge', sector: 'Web & Mobile', city: 'Paris', website: 'https://pixelforge.example.com', contactName: 'Lucas Blanc', contactEmail: 'hello@pixelforge.example.com' }
]

const OFFERS = [
  ['GreenGrid', 'Energy Data Scientist Intern', 'Data', 'Nantes', 24, ['Python', 'Statistics', 'SQL'], 'Forecast electricity demand from smart meter data.'],
  ['GreenGrid', 'IoT Software Intern', 'Embedded', 'Nantes', 22, ['C++', 'Linux'], 'Develop the firmware of connected energy sensors.'],
  ['SecureLab', 'Security Analyst Intern', 'Cybersecurity', 'Rennes', 24, ['Cybersecurity', 'Linux', 'Python'], 'Monitor alerts and help the incident response team.'],
  ['PixelForge', 'Frontend Developer Intern', 'Web', 'Paris', 20, ['React', 'JavaScript'], 'Build accessible interfaces with the product team.'],
  ['PixelForge', 'Full-stack Developer Intern', 'Web', 'Paris', 24, ['JavaScript', 'React', 'MongoDB'], 'Work on a Node.js API and its React client.'],
  ['DataNova', 'NLP Research Intern', 'AI', 'Paris', 26, ['Python', 'Machine Learning'], 'Evaluate language models on customer support data.']
]

export async function addDemoData ({ companies, offers, users }) {
  const { passwordHash } = users.admin
  const students = await Student.create(PEOPLE.map(([firstName, lastName, program, skills]) => ({
    firstName, lastName, program, skills, email: `${firstName}.${lastName}@edu.devinci.fr`
  })))
  const extra = await Company.create(COMPANIES)
  const byName = Object.fromEntries([...extra, companies.dataNova, companies.cloudWorks].map(c => [c.name, c]))
  await User.create([
    ...students.map(s => ({ firstName: s.firstName, lastName: s.lastName, email: s.email, role: ROLES.STUDENT, studentId: s._id, passwordHash })),
    { firstName: 'Lucas', lastName: 'Blanc', email: 'lucas@pixelforge.example.com', role: ROLES.RECRUITER, companyId: byName.PixelForge._id, passwordHash }
  ])
  const created = await Offer.create(OFFERS.map(([company, title, field, location, durationWeeks, requiredSkills, description], i) => ({
    companyId: byName[company]._id, title, field, location, durationWeeks, requiredSkills, description, publishedAt: new Date(Date.UTC(2026, 10, 3 + i * 3))
  })))
  const [nora, tom, jade, , lina] = students
  const [, , security, frontend, fullstack, nlp] = created
  await Application.create([
    { studentId: nora._id, offerId: nlp._id, status: 'interview', message: 'NLP is my favourite course.', appliedAt: new Date('2026-11-24') },
    { studentId: nora._id, offerId: offers.dataAnalyst._id, status: 'under_review', message: 'I enjoy turning data into decisions.', appliedAt: new Date('2026-11-26') },
    { studentId: tom._id, offerId: offers.devOps._id, status: 'under_review', message: 'I run my own home lab.', appliedAt: new Date('2026-11-12') },
    { studentId: jade._id, offerId: security._id, status: 'rejected', message: 'Looking for a first experience in security.', appliedAt: new Date('2026-11-15'), decidedAt: new Date('2026-11-28') },
    { studentId: lina._id, offerId: frontend._id, status: 'accepted', message: 'I love design systems.', appliedAt: new Date('2026-11-18'), decidedAt: new Date('2026-12-01') },
    { studentId: lina._id, offerId: fullstack._id, status: 'pending', message: 'Also interested in this team.', appliedAt: new Date('2026-11-20') }
  ])
}
