import { getDb } from '@/lib/db'
import type { Client, ClientFormData } from '@/lib/types'

export function listClients(query?: string): Client[] {
  const db = getDb()
  if (query) {
    return db
      .prepare(
        `SELECT * FROM clients
         WHERE company_name LIKE ? OR contact_name LIKE ?
         ORDER BY updated_at DESC`
      )
      .all(`%${query}%`, `%${query}%`) as Client[]
  }
  return db
    .prepare(`SELECT * FROM clients ORDER BY updated_at DESC`)
    .all() as Client[]
}

export function getClient(id: number): Client | undefined {
  const db = getDb()
  return db.prepare(`SELECT * FROM clients WHERE id = ?`).get(id) as
    | Client
    | undefined
}

export function createClient(data: ClientFormData): Client {
  const db = getDb()
  const result = db
    .prepare(
      `INSERT INTO clients
        (company_name, contact_name, title, phone, email, address,
         print_purpose, preferred_paper, common_specs, budget_range,
         notes, started_at)
       VALUES
        (@company_name, @contact_name, @title, @phone, @email, @address,
         @print_purpose, @preferred_paper, @common_specs, @budget_range,
         @notes, @started_at)`
    )
    .run(data)
  return getClient(result.lastInsertRowid as number)!
}

export function updateClient(id: number, data: Partial<ClientFormData>): Client | undefined {
  const db = getDb()
  const fields = Object.keys(data)
    .map((k) => `${k} = @${k}`)
    .join(', ')
  db.prepare(
    `UPDATE clients SET ${fields}, updated_at = datetime('now') WHERE id = @id`
  ).run({ ...data, id })
  return getClient(id)
}

export function deleteClient(id: number): void {
  const db = getDb()
  db.prepare(`DELETE FROM clients WHERE id = ?`).run(id)
}
