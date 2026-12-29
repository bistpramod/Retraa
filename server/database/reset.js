import { rmSync } from 'node:fs'
import { databasePath, production, uploadPath } from '../config.js'

if (production || process.env.RETRAA_DATA_DIR) {
  throw new Error('Reset is only available for the default local demo.')
}
console.warn('WARNING! Deleting all local demo accounts, orders, listings and uploaded files.')
for (const suffix of ['', '-wal', '-shm']) rmSync(databasePath + suffix, { force: true })
rmSync(uploadPath, { recursive: true, force: true })
const { default: db } = await import('./db.js')
db.close()
console.log('Fresh Retraa demo ready. Start with npm run dev.')
