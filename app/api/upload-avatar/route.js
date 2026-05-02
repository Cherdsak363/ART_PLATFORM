import { writeFile, mkdir } from 'fs/promises'
import { NextRequest, NextResponse } from 'next/server'
import { join } from 'path'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import prisma from '../../../lib/db'

import sharp from 'sharp'

export async function POST(request) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const data = await request.formData()
  const file = data.get('file')
  const cropX = parseInt(data.get('cropX'))
  const cropY = parseInt(data.get('cropY'))
  const cropWidth = parseInt(data.get('cropWidth'))
  const cropHeight = parseInt(data.get('cropHeight'))

  if (!file) {
    return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
  }

  // Khยายขีดจำกัด Server body size limit โดยการจัดการ buffer โดยตรง
  const bytes = await file.arrayBuffer()
  let buffer = Buffer.from(bytes)

  // Logic: ถ้าเป็น GIF และมีการส่งข้อมูล Crop มา ให้ใช้ Sharp ตัดรูป (รักษา Animation)
  if (file.type === 'image/gif' && !isNaN(cropX) && !isNaN(cropY)) {
    try {
      buffer = await sharp(buffer, { animated: true })
        .extract({ left: cropX, top: cropY, width: cropWidth, height: cropHeight })
        .toBuffer()
    } catch (err) {
      console.error('Sharp GIF extraction error:', err)
    }
  }

  // Logic: ถ้าไฟล์ใหญ่เกิน 20MB ให้ทำการบีบอัดและลดคุณภาพลง
  const TWENTY_MB = 20 * 1024 * 1024
  if (buffer.length > TWENTY_MB && file.type !== 'image/gif') {
    try {
      buffer = await sharp(buffer)
        .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }) // ลดขนาดด้านกว้าง/สูง
        .webp({ quality: 70 }) // แปลงเป็น WebP และลดคุณภาพเหลือ 70%
        .toBuffer()
    } catch (err) {
      console.error('Sharp compression error:', err)
    }
  }

  const uploadsDir = join(process.cwd(), 'public', 'uploads')
  try {
    await mkdir(uploadsDir, { recursive: true })
  } catch {}

  const ext = file.name.split('.').pop()
  const filename = `${session.user.id}-${Date.now()}.${ext}`
  const filepath = join(uploadsDir, filename)

  await writeFile(filepath, buffer)

  const avatarPath = `/uploads/${filename}`
  await prisma.user.update({
    where: { id: session.user.id },
    data: { avatarPath }
  })

  return NextResponse.json({ avatarPath })
}
