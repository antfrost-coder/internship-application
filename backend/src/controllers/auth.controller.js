/**
 * Accounts: epic SCRUM-5. Sign up (SCRUM-13), log in (SCRUM-14), roles (SCRUM-15).
 */
import bcrypt from 'bcryptjs'
import { User, Student, Application, Cv } from '../models/index.js'
import { REGISTER_SCHEMA, LOGIN_SCHEMA, ROLE_SCHEMA } from '../utils/schemas.js'
import { checkedBody, findByIdOr404 } from '../utils/http.js'
import { httpError } from '../utils/errorHandler.js'
import { createToken } from '../utils/token.js'
import { sameId } from '../utils/access.js'
import { ROLES } from '../utils/roles.js'

export const hashPassword = password => bcrypt.hash(password, Number(process.env.BCRYPT_ROUNDS ?? 10))

// Compared when the email is unknown, so both cases take the same time.
let dummyHash

const session = user => ({ token: createToken(user._id), user })

/** POST /api/auth/register: student or recruiter. A student also gets an empty profile. */
export async function register (req, res, next) {
  try {
    const { password: _trimmed, program, ...data } = checkedBody(req.body, REGISTER_SCHEMA)
    if (data.role === ROLES.STUDENT && !program) throw httpError(400, 'Missing required fields: program')
    const email = data.email.toLowerCase()
    if (await User.exists({ email })) throw httpError(409, 'An account with this email already exists')

    // The password is hashed exactly as typed (checkedBody trims strings).
    const passwordHash = await hashPassword(req.body.password)
    let student = null
    if (data.role === ROLES.STUDENT) {
      const { firstName, lastName } = data
      student = await Student.create({ firstName, lastName, email, program })
    }
    try {
      const user = await User.create({ ...data, passwordHash, studentId: student?._id })
      res.status(201).json(session(user))
    } catch (err) {
      await student?.deleteOne()
      throw err
    }
  } catch (err) {
    next(err)
  }
}

/** POST /api/auth/login: same answer for an unknown email and a wrong password. */
export async function login (req, res, next) {
  try {
    const { email } = checkedBody(req.body, LOGIN_SCHEMA)
    dummyHash ??= await hashPassword('not-a-real-password')
    const user = await User.findOne({ email: email.toLowerCase() })
    const valid = await bcrypt.compare(req.body.password, user?.passwordHash ?? dummyHash)
    if (!user || !valid) throw httpError(401, 'Invalid email or password')
    res.status(200).json(session(user))
  } catch (err) {
    next(err)
  }
}

/** GET /api/auth/me */
export const me = (req, res) => res.status(200).json(req.user)

/** GET /api/users (administrator) */
export async function listUsers (_req, res, next) {
  try {
    res.status(200).json(await User.find().sort({ createdAt: 1, _id: 1 }))
  } catch (err) {
    next(err)
  }
}

/**
 * PUT /api/users/:id/role (administrator). The student profile follows the role:
 * created when the user becomes a student, removed when it is no longer needed.
 */
export async function changeRole (req, res, next) {
  try {
    const { role } = checkedBody(req.body, ROLE_SCHEMA)
    const user = await findByIdOr404(User, req.params.id, 'User')
    if (sameId(user._id, req.user._id)) throw httpError(409, 'You cannot change your own role')
    if (role === user.role) return res.status(200).json(user)

    if (user.studentId) {
      if (await Application.exists({ studentId: user.studentId })) {
        throw httpError(409, 'This student has applications: the role cannot be changed')
      }
      await Student.deleteOne({ _id: user.studentId })
      await Cv.deleteOne({ studentId: user.studentId })
      user.studentId = null
    }
    if (role === ROLES.STUDENT) {
      const { firstName, lastName, email } = user
      user.studentId = (await Student.create({ firstName, lastName, email, program: 'To complete' }))._id
    }
    if (role !== ROLES.RECRUITER) user.companyId = null
    user.role = role
    res.status(200).json(await user.save())
  } catch (err) {
    next(err)
  }
}
