import './env.js'
import { PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient()

export async function connectDB() {
  await prisma.$connect()
  await prisma.$queryRaw`SELECT 1`
  console.log('MySQL database connected')
}

export async function disconnectDB() {
  await prisma.$disconnect()
}
