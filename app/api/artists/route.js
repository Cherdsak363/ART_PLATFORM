import prisma from '../../../lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const artists = await prisma.user.findMany({
      where: {
        isArtist: true
      },
      select: {
        id: true,
        uid: true,
        name: true,
        avatarPath: true,
        bannerPath: true,
        bio: true,
        isArtist: true,
        artistCategory: true,
        artistSkills: true,
        artistTitle: true,
        artistDescription: true,
        artistMinPrice: true,
        artistRating: true,
        artistPortfolios: true,
        createdAt: true,
        _count: {
          select: { 
            arts: true,
            artistJobs: {
              where: { status: 'COMPLETED' }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(artists)
  } catch (error) {
    console.error('Failed to fetch artists:', error)
    return NextResponse.json({ error: 'Failed to fetch artists' }, { status: 500 })
  }
}
