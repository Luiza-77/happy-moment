'use client'
import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Wish {
  id: string
  authorName: string
  text: string
  status: string
  createdAt: string
}

export default function ModerationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [wishes, setWishes] = useState<Wish[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    fetch(`/api/pages/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error()
        return r.json()
      })
      .then((d) => setWishes(d.wishes || []))
      .catch(() => router.push('/dashboard'))
      .finally(() => setLoading(false))
  }, [id, router])

  const setStatus = async (wishId: string, status: string) => {
    const res = await fetch(`/api/wishes/${wishId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      setWishes(wishes.map((w) => (w.id === wishId ? { ...w, status } : w)))
    } else {
      alert('Ошибка при изменении статуса')
    }
  }

  const pending = wishes.filter((w) => w.status === 'pending')
  const approved = wishes.filter((w) => w.status === 'approved')
  const rejected = wishes.filter((w) => w.status === 'rejected')

  if (loading) return <div className="p-8">Загрузка...</div>

  const Card = ({ w }: { w: Wish }) => (
    <div className="bg-white rounded-xl p-5 shadow-sm mb-3">
      <p className="text-gray-800 whitespace-pre-wrap mb-2">«{w.text}»</p>
      <p className="text-sm text-gray-500 mb-3">— {w.authorName}</p>
      <div className="flex gap-2">
        {w.status !== 'approved' && (
          <button
            onClick={() => setStatus(w.id, 'approved')}
            className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded hover:bg-green-200"
          >
            Одобрить
          </button>
        )}
        {w.status !== 'rejected' && (
          <button
            onClick={() => setStatus(w.id, 'rejected')}
            className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200"
          >
            Отклонить
          </button>
        )}
        {w.status !== 'pending' && (
          <button
            onClick={() => setStatus(w.id, 'pending')}
            className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded hover:bg-gray-200"
          >
            Вернуть
          </button>
        )}
      </div>
    </div>
  )

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/dashboard" className="text-pink-600 hover:text-pink-700">
            ← Назад в кабинет
          </Link>
        </div>
        <h1 className="text-3xl font-bold mb-6">Модерация пожеланий</h1>

        {pending.length > 0 && (
          <>
            <h2 className="text-xl font-semibold mb-3 text-orange-600">
              На модерации ({pending.length})
            </h2>
            {pending.map((w) => (
              <Card key={w.id} w={w} />
            ))}
          </>
        )}

        {approved.length > 0 && (
          <>
            <h2 className="text-xl font-semibold my-3 text-green-600">
              Одобрено ({approved.length})
            </h2>
            {approved.map((w) => (
              <Card key={w.id} w={w} />
            ))}
          </>
        )}

        {rejected.length > 0 && (
          <>
            <h2 className="text-xl font-semibold my-3 text-red-600">
              Отклонено ({rejected.length})
            </h2>
            {rejected.map((w) => (
              <Card key={w.id} w={w} />
            ))}
          </>
        )}

        {wishes.length === 0 && (
          <p className="text-gray-500">Пожеланий пока нет</p>
        )}
      </div>
    </main>
  )
}