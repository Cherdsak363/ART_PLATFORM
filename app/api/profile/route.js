import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import prisma, { isPrismaDbUnavailable } from '../../../lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
    }

    const sessionId = session?.user?.id != null ? String(session.user.id) : ''
    const sessionUid = session?.user?.uid != null ? String(session.user.uid) : ''
    const sessionEmail = session?.user?.email != null ? String(session.user.email) : ''
    const uniqueKeys = Array.from(new Set([sessionId, sessionUid].filter(Boolean)))

    console.log('[api/profile] session.user.id =', sessionId)
    console.log('[api/profile] session.user.uid =', sessionUid)
    console.log('[api/profile] session.user.email =', sessionEmail)
    console.log('[api/profile] lookup keys =', uniqueKeys)

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          ...uniqueKeys.flatMap((key) => [{ id: key }, { uid: key }]),
          ...(sessionEmail ? [{ email: sessionEmail }] : [])
        ]
      },
      select: { 
        id: true, 
        uid: true, 
        email: true, 
        name: true, 
        firstName: true, 
        lastName: true, 
        phone: true, 
        address: true, 
        avatarPath: true, 
        avatarPosition: true, 
        bannerPath: true, 
        bannerPosition: true, 
        socialLinks: true, 
        status: true, 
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
        artistPortfolios: true
      }
    })

    if (user && user.socialLinks) {
      try {
        user.socialLinks = JSON.parse(user.socialLinks)
      } catch (e) {
        user.socialLinks = []
      }
    }

    console.log('[api/profile] found user =', user ? { id: user.id, uid: user.uid, email: user.email } : null)

    if (!user) {
      const userCount = await prisma.user.count().catch(() => null)
      console.log('[api/profile] user.count() =', userCount)

      const dbInfo = await prisma
        .$queryRawUnsafe(
          "SELECT DATABASE() as db, @@hostname as host, @@port as port, CURRENT_USER() as currentUser"
        )
        .catch(() => null)
      console.log('[api/profile] dbInfo =', dbInfo)

      const databaseUrl = typeof process.env.DATABASE_URL === 'string' ? process.env.DATABASE_URL : ''
      const safeDbUrl = databaseUrl ? databaseUrl.replace(/:\/\/[^@]*@/, '://***:***@') : ''
      console.log('[api/profile] DATABASE_URL =', safeDbUrl)

      const sample = await prisma.user.findMany({
        select: { id: true, uid: true, email: true },
        take: 3
      }).catch(() => [])
      console.log('[api/profile] sample users =', sample)
      return new Response(JSON.stringify({ error: 'User not found' }), { status: 404 })
    }

    return new Response(JSON.stringify({ user }), { status: 200 })
  } catch (error) {
    if (isPrismaDbUnavailable(error)) {
      return new Response(JSON.stringify({ error: 'Database unavailable' }), { status: 503 })
    }

    return new Response(JSON.stringify({ error: 'Failed to fetch profile' }), { status: 500 })
  }
}

export async function PUT(request) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
  }

  const sessionId = session?.user?.id != null ? String(session.user.id) : ''
  const sessionUid = session?.user?.uid != null ? String(session.user.uid) : ''
  const sessionEmail = session?.user?.email != null ? String(session.user.email) : ''
  const uniqueKeys = Array.from(new Set([sessionId, sessionUid].filter(Boolean)))

  console.log('[api/profile PUT] session.user.id =', sessionId)
  console.log('[api/profile PUT] session.user.uid =', sessionUid)
  console.log('[api/profile PUT] session.user.email =', sessionEmail)
  console.log('[api/profile PUT] lookup keys =', uniqueKeys)

  const { name, firstName, lastName, password, phone, address, avatarPath, avatarPosition, bannerPath, bannerPosition, socialLinks, status, bio, isArtist, artistCategory, artistSkills, artistExperience, artistTitle, artistDescription, artistMinPrice, artistRating, artistPortfolio, artistCertifications, artistLanguages } = await request.json()

  if (status !== undefined && !['ONLINE', 'AWAY', 'BUSY'].includes(status)) {
    return new Response(JSON.stringify({ error: 'Invalid status' }), { status: 400 })
  }

  if (name !== undefined && typeof name !== 'string') {
    return new Response(JSON.stringify({ error: 'Invalid name' }), { status: 400 })
  }

  if (firstName !== undefined && typeof firstName !== 'string') {
    return new Response(JSON.stringify({ error: 'Invalid firstName' }), { status: 400 })
  }

  if (lastName !== undefined && typeof lastName !== 'string') {
    return new Response(JSON.stringify({ error: 'Invalid lastName' }), { status: 400 })
  }

  if (phone !== undefined && typeof phone !== 'string') {
    return new Response(JSON.stringify({ error: 'Invalid phone' }), { status: 400 })
  }

  if (address !== undefined && typeof address !== 'string') {
    return new Response(JSON.stringify({ error: 'Invalid address' }), { status: 400 })
  }

  if (avatarPath !== undefined && typeof avatarPath !== 'string') {
    return new Response(JSON.stringify({ error: 'Invalid avatarPath' }), { status: 400 })
  }

  if (bannerPath !== undefined && typeof bannerPath !== 'string') {
    return new Response(JSON.stringify({ error: 'Invalid bannerPath' }), { status: 400 })
  }

  if (avatarPosition !== undefined && typeof avatarPosition !== 'string') {
    return new Response(JSON.stringify({ error: 'Invalid avatarPosition' }), { status: 400 })
  }

  if (bannerPosition !== undefined && typeof bannerPosition !== 'string') {
    return new Response(JSON.stringify({ error: 'Invalid bannerPosition' }), { status: 400 })
  }

  if (password !== undefined && typeof password !== 'string') {
    return new Response(JSON.stringify({ error: 'Invalid password' }), { status: 400 })
  }

  let sanitizedSocialLinks
  if (socialLinks === null || socialLinks === undefined) {
    sanitizedSocialLinks = undefined
  } else if (!Array.isArray(socialLinks)) {
    // ถ้าไม่ใช่ Array (เช่นเป็น String) ให้ลอง Parse ดู
    try {
      const parsed = typeof socialLinks === 'string' ? JSON.parse(socialLinks) : []
      sanitizedSocialLinks = Array.isArray(parsed) ? parsed : []
    } catch (e) {
      sanitizedSocialLinks = []
    }
  } else {
    sanitizedSocialLinks = socialLinks
      .map((item) => {
        const type = typeof item?.type === 'string' ? item.type.trim() : 'link'
        const url = typeof item?.url === 'string' ? item.url.trim() : ''
        return { type, url }
      })
      .filter((item) => item.url) // เก็บไว้เฉพาะที่มี URL จริงๆ
  }

  if (password && password.length < 6) {
    return new Response(JSON.stringify({ error: 'Password too short' }), { status: 400 })
  }

  const data = {}
  if (name !== undefined) data.name = name
  if (firstName !== undefined) data.firstName = firstName
  if (lastName !== undefined) data.lastName = lastName
  if (phone !== undefined) data.phone = phone
  if (address !== undefined) data.address = address
  if (avatarPath !== undefined) data.avatarPath = avatarPath
  if (avatarPosition !== undefined) data.avatarPosition = avatarPosition
  if (bannerPath !== undefined) data.bannerPath = bannerPath
  if (bannerPosition !== undefined) data.bannerPosition = bannerPosition
  if (status !== undefined) data.status = status
  if (sanitizedSocialLinks !== undefined) data.socialLinks = sanitizedSocialLinks
  if (bio !== undefined) data.bio = bio
  if (isArtist !== undefined) data.isArtist = isArtist
  if (artistCategory !== undefined) data.artistCategory = artistCategory
  if (artistSkills !== undefined) data.artistSkills = artistSkills
  if (artistExperience !== undefined) data.artistExperience = artistExperience
  if (artistTitle !== undefined) data.artistTitle = artistTitle
  if (artistDescription !== undefined) data.artistDescription = artistDescription
  if (artistMinPrice !== undefined) data.artistMinPrice = artistMinPrice === '' ? null : parseFloat(artistMinPrice)
  if (artistRating !== undefined) data.artistRating = artistRating === '' ? 5.0 : parseFloat(artistRating)

  if (password) {
    const bcrypt = (await import('bcryptjs')).default
    data.password = bcrypt.hashSync(password, 10)
  }

  // 🔥 แก้ไขบัค: แปลง Social Links เป็น String ก่อนบันทึกลง MySQL
  if (sanitizedSocialLinks !== undefined) {
    data.socialLinks = JSON.stringify(sanitizedSocialLinks)
  }

  let updatedUser
  try {
    const userRecord = await prisma.user.findFirst({
      where: {
        OR: [
          ...uniqueKeys.flatMap((key) => [{ id: key }, { uid: key }]),
          ...(sessionEmail ? [{ email: sessionEmail }] : [])
        ]
      },
      select: { id: true }
    })

    if (!userRecord) {
      return new Response(JSON.stringify({ error: 'User session invalid or user deleted' }), { status: 404 })
    }

    const targetId = userRecord.id

    try {
      updatedUser = await prisma.user.update({
        where: { id: targetId },
        data,
        select: { 
          id: true, 
          uid: true, 
          email: true, 
          name: true, 
          firstName: true, 
          lastName: true, 
          phone: true, 
          address: true, 
          avatarPath: true, 
          avatarPosition: true, 
          bannerPath: true, 
          bannerPosition: true, 
          socialLinks: true, 
          status: true, 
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
          artistPortfolios: true
        }
      })
      
      // 🔥 แปลงกลับเป็น JSON ก่อนส่งคืน Frontend
      if (updatedUser.socialLinks) {
        try {
          updatedUser.socialLinks = JSON.parse(updatedUser.socialLinks)
        } catch (e) {
          updatedUser.socialLinks = []
        }
      }
    } catch (e) {
      if (data.socialLinks !== undefined) {
        const fallbackData = { ...data }
        delete fallbackData.socialLinks
        updatedUser = await prisma.user.update({
          where: { id: targetId },
          data: fallbackData,
          select: { 
            id: true, 
            uid: true, 
            email: true, 
            name: true, 
            firstName: true, 
            lastName: true, 
            phone: true, 
            address: true, 
            avatarPath: true, 
            avatarPosition: true, 
            bannerPath: true, 
            bannerPosition: true, 
            socialLinks: true, 
            status: true, 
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
            artistPortfolios: true
          }
        })
      } else {
        throw e
      }
    }
  } catch (e) {
    console.error('Profile update error:', e)
    if (isPrismaDbUnavailable(e)) {
      return new Response(JSON.stringify({ error: 'Database unavailable' }), { status: 503 })
    }
    return new Response(JSON.stringify({ error: 'Failed to update profile' }), { status: 500 })
  }

  return new Response(JSON.stringify({ user: updatedUser }), { status: 200 })
}
