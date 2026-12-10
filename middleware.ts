import { NextRequest, NextResponse } from 'next/server'

export function middleware(req: NextRequest) {
  // Пожелания от гостей — публичный эндпоинт, не блокируем
  if (req.nextUrl.pathname.match(/^\/api\/pages\/[^/]+\/wishes$/)) {
    return NextResponse.next()
  }

  const token = req.cookies.get('session')?.value
  
  if (!token) {
    if (req.nextUrl.pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
    }
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/pages/:path*', '/api/upload', '/api/auth/me', '/api/auth/logout'],
}