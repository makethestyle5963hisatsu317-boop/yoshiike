import { getDb } from '@/lib/db'
import type { ClientConsumable, ConsumableFormData } from '@/lib/types'

export function getConsumablesByClient(clientId: number): ClientConsumable[] {
  const db = getDb()
  return db
    .prepare(
      `SELECT * FROM client_consumables WHERE client_id = ?
       ORDER BY category, created_at`
    )
    .all(clientId) as ClientConsumable[]
}

export function createConsumable(clientId: number, data: ConsumableFormData): ClientConsumable {
  const db = getDb()
  const result = db
    .prepare(
      `INSERT INTO client_consumables (client_id, category, maker, model_number, machine_name, notes)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(clientId, data.category, data.maker ?? null, data.model_number, data.machine_name ?? null, data.notes ?? null)
  return db
    .prepare(`SELECT * FROM client_consumables WHERE id = ?`)
    .get(result.lastInsertRowid) as ClientConsumable
}

export function updateConsumable(id: number, data: Partial<ConsumableFormData>): ClientConsumable | undefined {
  const db = getDb()
  const fields = Object.keys(data)
    .map((k) => `${k} = @${k}`)
    .join(', ')
  db.prepare(`UPDATE client_consumables SET ${fields} WHERE id = @id`).run({ ...data, id })
  return db.prepare(`SELECT * FROM client_consumables WHERE id = ?`).get(id) as ClientConsumable
}

export function deleteConsumable(id: number): void {
  const db = getDb()
  db.prepare(`DELETE FROM client_consumables WHERE id = ?`).run(id)
}
