import { existsSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { join } from 'node:path'

if (existsSync('.env')) process.loadEnvFile()
export const production = process.env.NODE_ENV === 'production'
export const port = Number(process.env.PORT || 4000)
export const jwtSecret = process.env.JWT_SECRET || (production ? '' : randomBytes(32).toString('hex'))
if (production && Buffer.byteLength(jwtSecret) < 32) {
  throw new Error('Set JWT_SECRET to a private random value of at least 32 bytes.')
}
const storage = process.env.RETRAA_DATA_DIR || import.meta.dirname
export const databasePath = join(storage, 'database', production ? 'production.sqlite' : 'retraa.sqlite')
export const uploadPath = join(storage, production ? 'uploads/production' : 'uploads/demo')
