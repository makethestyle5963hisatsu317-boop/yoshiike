import fs from 'fs'
import path from 'path'
import { randomUUID } from 'crypto'

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads')

function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true })
  }
}

export function saveUploadedFile(buffer: Buffer, originalName: string): string {
  ensureUploadsDir()
  const ext = path.extname(originalName).toLowerCase() || '.jpg'
  const filename = `${randomUUID()}${ext}`
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer)
  return filename
}

export function deleteUploadedFile(filename: string): void {
  const filePath = path.join(UPLOADS_DIR, filename)
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath)
  }
}

export function getUploadedFileBuffer(filename: string): Buffer | null {
  const filePath = path.join(UPLOADS_DIR, filename)
  if (!fs.existsSync(filePath)) return null
  return fs.readFileSync(filePath)
}
