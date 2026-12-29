import Database from 'better-sqlite3'
import { readFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { databasePath, production } from '../config.js'
import { seed } from './seed.js'

mkdirSync(dirname(databasePath), { recursive: true })
const db = new Database(databasePath)
db.pragma('foreign_keys = ON')
db.pragma('journal_mode = WAL')
db.pragma('busy_timeout = 5000')

const categories = [
  'PC Games',
  'PlayStation Games',
  'Xbox Games',
  'Nintendo Games',
  'Gaming Consoles',
  'Gaming Accessories',
  'Retro Games',
  'Gaming Collectibles',
]

db.transaction(() => {
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
  // Persist the seed marker in the same transaction as the demo data.
  if (db.pragma('user_version', { simple: true }) === 0) {
    const insert = db.prepare('INSERT INTO categories (name) VALUES (?)')
    for (const name of categories) insert.run(name)
    if (!production) seed(db)
    db.pragma('user_version = 1')
  }
}).immediate()

export default db
