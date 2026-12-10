import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  const page = await prisma.page.findUnique({ where: { id } })
  
  if (!page || !page.isPublished) {
    return NextResponse.json({ error: 'Страница недоступна' }, { status: 404 })
  }

  const { authorName, text } = await request.json()
  
  if (!authorName?.trim() || !text?.trim()) {
    return NextResponse.json({ error: 'Имя и текст обязательны' }, { status: 400 })
  }
  
  if (text.length > 1000) {
    return NextResponse.json({ error: 'Текст слишком длинный' }, { status: 400 })
  }

  const wish = await prisma.wish.create({
    data: {
      authorName: authorName.trim(),
      text: text.trim(),
      status: 'pending',
      pageId: id,
    },
  })
  
  return NextResponse.json(wish, { status: 201 })
}