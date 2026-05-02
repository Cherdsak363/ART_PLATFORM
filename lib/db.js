import { PrismaClient } from '@prisma/client'

const globalForPrisma = global

const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export const isPrismaDbUnavailable = (error) => {
  const message = typeof error?.message === 'string' ? error.message : ''
  const name = typeof error?.name === 'string' ? error.name : ''

  if (name === 'PrismaClientInitializationError') return true
  if (message.includes("Can't reach database server")) return true
  if (message.includes('ECONNREFUSED')) return true

  return false
}

export default prisma
