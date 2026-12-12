import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  const page = await prisma.page.findUnique({
    where: { id },
    include: { wishes: { orderBy: { createdAt: 'desc' } } },
  })

  if (!page) {
    return NextResponse.json({ error: 'Страница не найдена' }, { status: 404 })
  }

  return NextResponse.json(page)
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    const body = await request.json()
    const { occasion, recipient, title, message, coverUrl, isPublished } = body

    const page = await prisma.page.update({
      where: { id },
      data: {
        ...(occasion !== undefined && { occasion }),
        ...(recipient !== undefined && { recipient }),
        ...(title !== undefined && { title }),
        ...(message !== undefined && { message }),
        ...(coverUrl !== undefined && { coverUrl }),
        ...(isPublished !== undefined && { isPublished }),
      },
    })

    return NextResponse.json(page)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  await prisma.wish.deleteMany({ where: { pageId: id } })
  await prisma.page.delete({ where: { id } })
  return NextResponse.json({ success: true })
}