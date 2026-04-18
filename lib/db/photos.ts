import { getDb } from '@/lib/db'
import type { ClientPhoto } from '@/lib/types'

export function getPhotosByClient(clientId: number): ClientPhoto[] {
  const db = getDb()
  return db
    .prepare(`SELECT * FROM client_photos WHERE client_id = ? ORDER BY created_at DESC`)
    .all(clientId) as ClientPhoto[]
}

export function createPhoto(
  clientId: number,
  filename: string,
  photoType: ClientPhoto['photo_type'] = 'general'
): ClientPhoto {
  const db = getDb()
  const result = db
    .prepare(
      `INSERT INTO client_photos (client_id, filename, photo_type)
       VALUES (?, ?, ?)`
    )
    .run(clientId, filename, photoType)
  return db
    .prepare(`SELECT * FROM client_photos WHERE id = ?`)
    .get(result.lastInsertRowid) as ClientPhoto
}

export function deletePhoto(id: number): void {
  const db = getDb()
  db.prepare(`DELETE FROM client_photos WHERE id = ?`).run(id)
}
