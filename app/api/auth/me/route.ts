import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const token = (await cookies()).get('session')?.value
  if (!token) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  const user = await prisma.user.findUnique({ where: { id: token } })
  if (!user) return NextResponse.json({ error: 'Пользователь не найден' }, { status: 401 })
  return NextResponse.json({ id: user.id, email: user.email })
}