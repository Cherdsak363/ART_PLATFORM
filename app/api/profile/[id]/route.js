import prisma from '../../../../lib/db'
import { NextResponse } from 'next/server'

export async function GET(request, { params }) {
  try {
    const { id } = await params
    console.log('Fetching profile for ID/UID:', id)
    
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { id: id },
          { uid: id }
        ]
      },
      select: {
        id: true,
        uid: true,
        name: true,
        email: true,
        avatarPath: true,
        bannerPath: true,
        socialLinks: true,
        createdAt: true,
        bio: true,
        isArtist: true,
        artistCategory: true,
        artistSkills: true,
        artistExperience: true,
        artistTitle: true,
        artistDescription: true,
        artistMinPrice: true,
        artistRating: true,
        artistPortfolios: true,
        arts: {
          where: {
            AND: [
              { image: { not: '' } },
              { image: { not: '/images/placeholder.png' } },
              { image: { not: '/images/placeholder-art.jpg' } }
            ]
          },
          orderBy: { createdAt: 'desc' }
        },
        _count: {
          select: {
            artistJobs: {
              where: { status: 'COMPLETED' }
            }
          }
        }
      }
    })

    console.log('Prisma result for', id, ':', user ? 'Found' : 'Not Found')
    if (user) console.log('User UID in DB:', user.uid, 'ID in DB:', user.id)

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error('Error fetching public profile:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
