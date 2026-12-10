import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center p-8">
      <div className="text-center">
        <div className="text-8xl mb-6">🎈</div>
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <p className="text-xl text-gray-600 mb-8">
          Страница не найдена или была снята с публикации
        </p>
        <Link href="/" className="bg-pink-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-pink-700 transition">
          На главную
        </Link>
      </div>
    </main>
  )
}