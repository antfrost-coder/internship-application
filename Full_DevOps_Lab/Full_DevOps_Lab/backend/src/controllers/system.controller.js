/**
 * System endpoints kept from the first labs: /, /health, /version, /info, /boom.
 */
import mongoose from 'mongoose'
import { getPackageInfo, getRuntimeInfo } from '../utils/appInfo.js'
import { httpError } from '../utils/errorHandler.js'

const DB_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting']

export const home = (_req, res) => res.json({ ok: true, message: 'Internship Application API' })

/** 200 "OK" while the API runs; also says whether MongoDB is reachable. */
export const health = (_req, res) => {
  res.status(200).json({ status: 'OK', database: DB_STATES[mongoose.connection.readyState] ?? 'unknown' })
}

export const version = (_req, res) => res.status(200).json({ version: getPackageInfo().version })

export const info = (_req, res) => res.status(200).json({ ...getPackageInfo(), ...getRuntimeInfo() })

/** Triggers an error to exercise the global error handler. */
export const boom = (_req, _res, next) => next(httpError(500, 'Boom!'))
