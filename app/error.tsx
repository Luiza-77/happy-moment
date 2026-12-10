'use client'
import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center p-8">
      <div className="text-center">
        <div className="text-8xl mb-6">⚠️</div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Что-то пошло не так</h1>
        <p className="text-gray-600 mb-8">Произошла ошибка. Попробуйте ещё раз.</p>
        <div className="flex justify-center gap-4">
          <button onClick={reset} className="bg-pink-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-pink-700 transition">
            Попробовать снова
          </button>
          <Link href="/" className="bg-white text-pink-600 px-6 py-3 rounded-lg font-medium hover:bg-pink-50 transition border border-pink-200">
            На главную
          </Link>
        </div>
      </div>
    </main>
  )
}