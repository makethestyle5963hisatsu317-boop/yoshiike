import { getDb } from '@/lib/db'
import type { TonerLevel } from '@/lib/types'

export function getTonerLevelsByClient(clientId: number): TonerLevel[] {
  const db = getDb()
  return db
    .prepare(`SELECT * FROM toner_levels WHERE client_id = ? ORDER BY scanned_at DESC`)
    .all(clientId) as TonerLevel[]
}

export function createTonerLevel(
  clientId: number,
  data: Omit<TonerLevel, 'id' | 'client_id' | 'scanned_at'>
): TonerLevel {
  const db = getDb()
  const result = db
    .prepare(
      `INSERT INTO toner_levels (client_id, machine_name, black_pct, magenta_pct, cyan_pct, yellow_pct, photo_filename, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      clientId,
      data.machine_name ?? null,
      data.black_pct ?? null,
      data.magenta_pct ?? null,
      data.cyan_pct ?? null,
      data.yellow_pct ?? null,
      data.photo_filename ?? null,
      data.notes ?? null
    )
  return db
    .prepare(`SELECT * FROM toner_levels WHERE id = ?`)
    .get(result.lastInsertRowid) as TonerLevel
}

export function deleteTonerLevel(id: number): void {
  const db = getDb()
  db.prepare(`DELETE FROM toner_levels WHERE id = ?`).run(id)
}
