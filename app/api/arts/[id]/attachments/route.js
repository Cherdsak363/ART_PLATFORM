import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import prisma from '../../../../../lib/db'
import { authOptions } from '../../../auth/[...nextauth]/route'
import sharp from 'sharp'

export async function POST(request, context) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const params = await context?.params
    const id = params?.id
    if (!id) {
      return NextResponse.json({ error: 'Missing art id' }, { status: 400 })
    }

    const art = await prisma.art.findUnique({ where: { id }, select: { id: true, artistId: true } })
    if (!art) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    if (art.artistId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const data = await request.formData()
    const rawFiles = data.getAll('files')

    const files = rawFiles.filter((f) => {
      return f && typeof f === 'object' && (f instanceof Blob || typeof f.arrayBuffer === 'function')
    })

    if (!files.length) {
      return NextResponse.json({ error: 'No files uploaded' }, { status: 400 })
    }

    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'arts')
    try {
      await mkdir(uploadsDir, { recursive: true })
    } catch {}

    const maxSize = 25 * 1024 * 1024 // 25MB

    const created = []
    for (const file of files) {
      if (typeof file.size === 'number' && file.size > maxSize) {
        return NextResponse.json({ error: 'File too large' }, { status: 400 })
      }

      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      const ext = typeof file.name === 'string' && file.name.includes('.')
        ? file.name.split('.').pop()
        : 'bin'

      const filename = `art-${id}-${Date.now()}-${Math.random().toString(16).slice(2)}.${ext}`
      const filepath = join(uploadsDir, filename)
      await writeFile(filepath, buffer)

      const rec = await prisma.artAttachment.create({
        data: {
          artId: id,
          path: `/uploads/arts/${filename}`,
          filename: typeof file.name === 'string' ? file.name : filename,
          mimeType: typeof file.type === 'string' ? file.type : 'application/octet-stream',
          size: typeof file.size === 'number' ? Math.trunc(file.size) : buffer.length,
          uploadedById: session.user.id,
        },
      })

      created.push(rec)
    }

    return NextResponse.json({ attachments: created }, { status: 201 })
  } catch (error) {
    console.error('POST /api/arts/[id]/attachments failed', error)
    return NextResponse.json({ error: 'Failed to upload attachments' }, { status: 500 })
  }
}
