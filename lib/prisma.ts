import { PrismaClient } from '@prisma/client'

const prismaClientSingleton = () => {
  // Prisma 7 ฉลาดพอที่จะไปดึง DATABASE_URL จาก .env มาเองครับ ปล่อยว่างได้เลย!
  return new PrismaClient()
}

const globalForPrisma = global as unknown as { prisma: PrismaClient }
export const prisma = globalForPrisma.prisma || prismaClientSingleton()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma