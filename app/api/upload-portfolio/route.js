import { writeFile, mkdir, unlink } from 'fs/promises'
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

  if (!file) {
    return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
  }

  const bytes = await file.arrayBuffer()
  let buffer = Buffer.from(bytes)

  // Bีบอัดรูปภาพ
  if (file.type !== 'image/gif') {
    try {
      buffer = await sharp(buffer)
        .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer()
    } catch (err) {
      console.error('Sharp compression error:', err)
    }
  }

  const uploadsDir = join(process.cwd(), 'public', 'uploads', 'portfolios')
  try {
    await mkdir(uploadsDir, { recursive: true })
  } catch {}

  const ext = 'webp'
  const filename = `${session.user.id}-${Date.now()}.${ext}`
  const filepath = join(uploadsDir, filename)

  await writeFile(filepath, buffer)

  const path = `/uploads/portfolios/${filename}`
  
  // บันทึกลง Database
  const portfolio = await prisma.artistPortfolio.create({
    data: {
      userId: session.user.id,
      path,
      filename: file.name,
      mimeType: 'image/webp',
      size: buffer.length
    }
  })

  return NextResponse.json({ portfolio })
}

export async function DELETE(request) {
  const session = await getServerSession(authOptions)
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!id) {
    return NextResponse.json({ error: 'ID is required' }, { status: 400 })
  }

  try {
    const portfolio = await prisma.artistPortfolio.findUnique({
      where: { id }
    })

    if (!portfolio || portfolio.userId !== session.user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    // ลบไฟล์จริง
    const filepath = join(process.cwd(), 'public', portfolio.path)
    try {
      await unlink(filepath)
    } catch (err) {
      console.error('File delete error:', err)
    }

    // ลบจาก Database
    await prisma.artistPortfolio.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
