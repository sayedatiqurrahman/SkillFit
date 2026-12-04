import { env } from '../config/env.js'

export function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` })
}

export function errorHandler(err, req, res, next) {
  let status = err.status || 500
  let message = err.message || 'Server error'
  let details = err.details

  if (err.code === 'P2002') {
    status = 409
    const target = Array.isArray(err.meta?.target) ? err.meta.target[0] : 'field'
    message = `${target} already exists`
  } else if (err.code === 'P2025') {
    status = 404
    message = 'Record not found'
  } else if (err.code === 'P2003') {
    status = 400
    message = 'Related record does not exist'
  } else if (err.name === 'ValidationError') {
    status = 400
    message = 'Validation failed'
    details = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]))
  } else if (err.name === 'CastError') {
    status = 400
    message = `Invalid ${err.path}`
  } else if (err.code === 11000) {
    status = 409
    const field = Object.keys(err.keyPattern || {})[0] || 'field'
    message = `${field} already exists`
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401
    message = 'Invalid or expired token'
  }

  if (status >= 500) console.error(err)
  res.status(status).json({
    error: message,
    ...(details && { details }),
    ...(env.nodeEnv !== 'production' && status >= 500 && { stack: err.stack }),
  })
}