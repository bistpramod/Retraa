import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { randomBytes } from 'node:crypto'
import db from '../database/db.js'
import { production, jwtSecret } from '../config.js'
import { field, check } from '../middleware/validate.js'

const cookie = { httpOnly: true, sameSite: 'strict', secure: production, path: '/' }

function signIn(res, id, status = 200) {
  const token = jwt.sign({}, jwtSecret, { subject: String(id), expiresIn: '12h' })
  const user = db.prepare('SELECT id, full_name, username, email, role FROM users WHERE id=?').get(id)
  res
    .cookie('retraa', token, { ...cookie, maxAge: 12 * 3600000 })
    .status(status)
    .json(user)
}

function emailAddress(value) {
  const email = field(value, 'Email', 5, 254).toLowerCase()
  check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email), 'Enter a valid email address.')
  return email
}

export async function register(req, res) {
  const name = field(req.body.full_name, 'Full name', 2, 80)
  const email = emailAddress(req.body.email)
  const { password, confirm_password } = req.body
  check(
    typeof password === 'string' && password.trim().length >= 8 && Buffer.byteLength(password) <= 72,
    'Use at least 8 characters and at most 72 bytes for your password.'
  )
  check(password === confirm_password, 'Passwords do not match.')
  const hash = await bcrypt.hash(password, 11)
  const handle =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 18) || 'player'
  const username = handle + '_' + randomBytes(3).toString('hex')
  const result = db
    .prepare('INSERT OR IGNORE INTO users(full_name,username,email,password_hash) VALUES(?,?,?,?)')
    .run(name, username, email, hash)
  check(result.changes, 'That email is already registered.', 409)
  signIn(res, result.lastInsertRowid, 201)
}

export async function login(req, res) {
  const email = emailAddress(req.body.email)
  const { password } = req.body
  const user = db.prepare('SELECT * FROM users WHERE email=?').get(email)
  check(
    user &&
      typeof password === 'string' &&
      Buffer.byteLength(password) <= 72 &&
      (await bcrypt.compare(password, user.password_hash)),
    'Incorrect email or password.',
    401
  )
  check(user.active, 'This account is suspended.', 403)
  signIn(res, user.id)
}

export function logout(req, res) {
  res.clearCookie('retraa', cookie).sendStatus(204)
}
