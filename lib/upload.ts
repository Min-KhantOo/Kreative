import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { randomUUID } from 'crypto'

type UploadType = 'artwork' | 'qr' | 'payment' | 'avatar' | 'admin' | 'delivery'

export async function saveUpload(file: File, type: UploadType): Promise<string> {
  const bytes    = await file.arrayBuffer()
  const buffer   = Buffer.from(bytes)
  const ext      = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const filename = `${randomUUID()}.${ext}`
  const dir      = join(process.cwd(), 'public', 'uploads', type)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, filename), buffer)
  return `/uploads/${type}/${filename}`
}
