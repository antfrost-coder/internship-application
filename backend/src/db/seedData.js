/**
 * Demo data of the Internship Application (the same records the in-memory
 * version used in Lab 6). Used by `npm run seed` and by the integration tests.
 */
import { Student, Company, Offer, Application, User, Cv, Notification, Internship } from '../models/index.js'
import { hashPassword } from '../controllers/auth.controller.js'
import { ROLES } from '../utils/roles.js'

export const ALL_MODELS = [Student, Company, Offer, Application, User, Cv, Notification, Internship]

/** Password of every demo account. Fictional people, never use it for a real one. */
export const DEMO_PASSWORD = 'Internship2026!'
let demoHash

/** Empties every collection (indexes are kept). */
export async function clearDatabase () {
  await Promise.all(ALL_MODELS.map(Model => Model.deleteMany({})))
}

/**
 * Fixed ids, so the demo data is the same after every seed (Postman, mongosh,
 * screenshots). Read them as: a00..1 = student 1, c00..1 = company 1,
 * 0ff..1 = offer 1, a99..1 = application 1.
 */
export const SEED_IDS = {
  students: ['a00000000000000000000001', 'a00000000000000000000002', 'a00000000000000000000003'],
  companies: ['c00000000000000000000001', 'c00000000000000000000002'],
  offers: ['0ff000000000000000000001', '0ff000000000000000000002', '0ff000000000000000000003'],
  applications: ['a99000000000000000000001', 'a99000000000000000000002']
}

/**
 * Replaces the content of the database with the demo data and returns the
 * created documents, so callers (tests) can use their generated ids.
 */
export async function seedDatabase () {
  await clearDatabase()

  const [lea, hugo, ines] = await Student.create([
    { _id: SEED_IDS.students[0], firstName: 'Léa', lastName: 'Martin', email: 'lea.martin@edu.devinci.fr', program: 'A4 DIA', skills: ['Python', 'SQL'], cvUrl: 'https://cv.example.com/lea-martin.pdf' },
    { _id: SEED_IDS.students[1], firstName: 'Hugo', lastName: 'Bernard', email: 'hugo.bernard@edu.devinci.fr', program: 'A4 OCC', skills: ['JavaScript', 'React'] },
    { _id: SEED_IDS.students[2], firstName: 'Inès', lastName: 'Petit', email: 'ines.petit@edu.devinci.fr', program: 'A4 CCC', skills: ['Java'] }
  ])

  const [dataNova, cloudWorks] = await Company.create([
    { _id: SEED_IDS.companies[0], name: 'DataNova', sector: 'Data & AI', city: 'Paris', website: 'https://datanova.example.com', contactName: 'Claire Dubois', contactEmail: 'recrutement@datanova.example.com', contactPhone: '+33 1 23 45 67 89' },
    { _id: SEED_IDS.companies[1], name: 'CloudWorks', sector: 'Cloud', city: 'Lyon', contactName: 'Marc Leroy', contactEmail: 'jobs@cloudworks.example.com' }
  ])

  const [dataAnalyst, devOps, machineLearning] = await Offer.create([
    { _id: SEED_IDS.offers[0], companyId: dataNova._id, title: 'Data Analyst Intern', field: 'Data', location: 'Paris', durationWeeks: 24, requiredSkills: ['Python', 'SQL'], description: 'Build dashboards and analyse customer data with Python and SQL.', publishedAt: new Date('2026-10-20') },
    { _id: SEED_IDS.offers[1], companyId: cloudWorks._id, title: 'DevOps Engineer Intern', field: 'Cloud', location: 'Lyon', durationWeeks: 20, requiredSkills: ['Docker', 'Linux', 'JavaScript'], description: 'Automate CI/CD pipelines and cloud deployments.', publishedAt: new Date('2026-10-22') },
    { _id: SEED_IDS.offers[2], companyId: dataNova._id, title: 'Machine Learning Intern', field: 'AI', location: 'Paris', durationWeeks: 24, requiredSkills: ['Python', 'Machine Learning'], description: 'Train and evaluate recommendation models.', status: 'closed', publishedAt: new Date('2026-09-15') }
  ])

  const applications = await Application.create([
    { _id: SEED_IDS.applications[0], studentId: lea._id, offerId: dataAnalyst._id, status: 'accepted', message: 'Passionate about data visualisation.', appliedAt: new Date('2026-10-25T10:00:00Z'), decidedAt: new Date('2026-11-02T09:00:00Z') },
    { _id: SEED_IDS.applications[1], studentId: hugo._id, offerId: devOps._id, appliedAt: new Date('2026-10-28T14:30:00Z') }
  ])

  demoHash ??= await hashPassword(DEMO_PASSWORD)
  const account = (firstName, lastName, email, role, links = {}) => ({ firstName, lastName, email, role, passwordHash: demoHash, ...links })
  const [leaUser, hugoUser, inesUser, claire, marc, staff, admin] = await User.create([
    account('Léa', 'Martin', lea.email, ROLES.STUDENT, { studentId: lea._id }),
    account('Hugo', 'Bernard', hugo.email, ROLES.STUDENT, { studentId: hugo._id }),
    account('Inès', 'Petit', ines.email, ROLES.STUDENT, { studentId: ines._id }),
    account('Claire', 'Dubois', 'claire@datanova.example.com', ROLES.RECRUITER, { companyId: dataNova._id }),
    account('Marc', 'Leroy', 'marc@cloudworks.example.com', ROLES.RECRUITER, { companyId: cloudWorks._id }),
    account('Sophie', 'Moreau', 'school@iap.example.com', ROLES.STAFF),
    account('Alex', 'Admin', 'admin@iap.example.com', ROLES.ADMIN)
  ])

  return {
    users: { lea: leaUser, hugo: hugoUser, ines: inesUser, claire, marc, staff, admin },
    students: { lea, hugo, ines },
    companies: { dataNova, cloudWorks },
    offers: { dataAnalyst, devOps, machineLearning },
    applications
  }
}
