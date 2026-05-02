import prisma from '../../../lib/db'
import bcrypt from 'bcryptjs'

export async function POST(request) {
  const { email, password, name } = await request.json().catch(() => ({}))

  if (!email || !password) {
    return new Response(JSON.stringify({ error: 'Missing email or password' }), { status: 400 })
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  try {
    await prisma.$transaction(async (tx) => {
      const base = 500000000

      const lastUserWithUid = await tx.user.findFirst({
        where: { uid: { not: null } },
        orderBy: { uid: 'desc' },
        select: { uid: true }
      })

      const lastUidNum = Number.parseInt(lastUserWithUid?.uid ?? '', 10)
      const nextUidNum = (Number.isFinite(lastUidNum) ? lastUidNum : (base - 1)) + 1
      const nextUid = String(nextUidNum)

      await tx.user.create({
        data: { email, password: hashedPassword, name, uid: nextUid }
      })
    })
    return new Response(JSON.stringify({ message: 'User created' }), { status: 201 })
  } catch (error) {
    const prismaCode = typeof error?.code === 'string' ? error.code : ''
    const target = Array.isArray(error?.meta?.target) ? error.meta.target : []

    if (prismaCode === 'P2002') {
      if (target.includes('email')) {
        return new Response(JSON.stringify({ error: 'User already exists' }), { status: 400 })
      }
      if (target.includes('uid')) {
        return new Response(JSON.stringify({ error: 'Please try again' }), { status: 409 })
      }
      return new Response(JSON.stringify({ error: 'User already exists' }), { status: 400 })
    }

    return new Response(JSON.stringify({ error: 'Registration failed' }), { status: 500 })
  }
}
