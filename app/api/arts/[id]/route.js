import prisma from '../../../../lib/db'
import { NextResponse } from 'next/server'

export async function GET(request, context) {
  try {
    const params = await context?.params
    const id = params?.id
    
    if (!id) {
      return NextResponse.json({ error: 'Missing art id' }, { status: 400 })
    }

    const art = await prisma.art.findUnique({
      where: { id },
      include: {
        artist: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarPath: true,
          }
        },
        attachments: {
          orderBy: {
            createdAt: 'asc'
          }
        }
      }
    })

    if (!art) {
      return NextResponse.json({ error: 'Art not found' }, { status: 404 })
    }

    return NextResponse.json(art)
  } catch (error) {
    console.error('GET /api/arts/[id] failed:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
