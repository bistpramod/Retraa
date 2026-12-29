import jwt from 'jsonwebtoken'
import db from '../database/db.js'
import { jwtSecret } from '../config.js'
import { check } from './validate.js'

export function requireUser(req, res, next) {
  const token = req.headers.cookie?.match(/(?:^|;\s*)retraa=([^;]+)/)?.[1]
  let payload
  try {
    payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] })
  } catch {
    return res.status(401).json({ message: 'Please log in to continue.' })
  }
  // Check the current role and account state on every protected request.
  req.user = db
    .prepare('SELECT id, full_name, username, email, role, active FROM users WHERE id=?')
    .get(payload.sub)
  check(req.user?.active, 'This account is suspended or no longer exists.', 401)
  next()
}

export function requireAdmin(req, res, next) {
  check(req.user.role === 'admin', 'Only admins can do this.', 403)
  next()
}
