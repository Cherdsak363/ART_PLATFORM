import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import prisma from '../../../../lib/db'
import { authOptions } from '../../auth/[...nextauth]/route'

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.formData()
    const file = data.get('file')

    if (!file || typeof file !== 'object') {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'arts')
    try {
      await mkdir(uploadsDir, { recursive: true })
    } catch {}

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const ext = typeof file.name === 'string' && file.name.includes('.')
      ? file.name.split('.').pop()
      : 'bin'

    const filename = `art-${Date.now()}-${Math.random().toString(16).slice(2)}.${ext}`
    const filepath = join(uploadsDir, filename)
    await writeFile(filepath, buffer)

    return NextResponse.json({ path: `/uploads/arts/${filename}` })
  } catch (error) {
    console.error('Art upload failed', error)
    return NextResponse.json({ error: 'Failed to upload artwork' }, { status: 500 })
  }
}
