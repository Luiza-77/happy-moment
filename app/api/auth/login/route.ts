
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    const normalizedEmail = typeof email === 'string'
      ? email.trim().toLowerCase()
      : ''

    if (!normalizedEmail || !password) {
      return NextResponse.json(
        { error: 'Email и пароль обязательны' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Неверный email или пароль' },
        { status: 401 }
      )
    }

    const ok = await bcrypt.compare(password, user.password)

    if (!ok) {
      return NextResponse.json(
        { error: 'Неверный email или пароль' },
        { status: 401 }
      )
    }

    const store = await cookies()

    store.set('session', user.id, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
    })

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
      },
    })
  } catch (e) {
    console.error('Ошибка входа:', e)

    return NextResponse.json(
      { error: 'Ошибка сервера при входе' },
      { status: 500 }
    )
  }
}