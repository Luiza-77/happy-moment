import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  const token = (await cookies()).get('session')?.value
  if (!token) return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })

  const wish = await prisma.wish.findUnique({
    where: { id },
    include: { page: true },
  })
  if (!wish) return NextResponse.json({ error: 'Пожелание не найдено' }, { status: 404 })
  if (wish.page.userId !== token) {
    return NextResponse.json({ error: 'Нет доступа' }, { status: 403 })
  }

  const { status } = await request.json()
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return NextResponse.json({ error: 'Неверный статус' }, { status: 400 })
  }

  const updated = await prisma.wish.update({ where: { id }, data: { status } })
  return NextResponse.json(updated)
}