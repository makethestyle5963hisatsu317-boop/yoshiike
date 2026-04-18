import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const DB_PATH = path.join(process.cwd(), 'data', 'clients.db')
const SCHEMA_PATH = path.join(process.cwd(), 'lib', 'db', 'schema.sql')

let _db: Database.Database | null = null

export function getDb(): Database.Database {
  if (_db) return _db

  const dir = path.dirname(DB_PATH)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }

  _db = new Database(DB_PATH)
  _db.pragma('journal_mode = WAL')
  _db.pragma('foreign_keys = ON')

  const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8')
  _db.exec(schema)

  // Ensure new tables exist (CREATE TABLE IF NOT EXISTS handles this above)

  // Add columns introduced after initial release (safe to run repeatedly)
  const existing = (_db.prepare(`PRAGMA table_info(clients)`).all() as { name: string }[]).map(
    (r) => r.name
  )
  if (!existing.includes('printing_machines')) {
    _db.exec(`ALTER TABLE clients ADD COLUMN printing_machines TEXT`)
  }

  return _db
}
