import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get('userId')

  if (!userId) {
    return NextResponse.json({ error: 'Не указан userId' }, { status: 400 })
  }

  const pages = await prisma.page.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
  })

  return NextResponse.json(pages)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { userId, occasion, recipient, title, message } = body

    // При создании проверяем только userId
    if (!userId) {
      return NextResponse.json(
        { error: 'Не указан userId' },
        { status: 400 }
      )
    }

    const slug = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

    const page = await prisma.page.create({
      data: {
        slug,
        occasion: occasion || 'Другое',
        recipient: recipient || '',
        title: title || '',
        message: message || '',
        userId,
      },
    })

    return NextResponse.json(page, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}