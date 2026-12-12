'use client'
import { useState, useEffect } from 'react'

export default function WishForm({ pageId }: { pageId: string }) {
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [alreadySent, setAlreadySent] = useState(false)

  // Проверяем при загрузке, отправлял ли уже этот браузер пожелание
  useEffect(() => {
    const key = `wishes_sent_${pageId}`
    if (localStorage.getItem(key) === 'true') {
      setAlreadySent(true)
    }
  }, [pageId])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setMsg(''); setLoading(true)
    try {
      const res = await fetch(`/api/pages/${pageId}/wishes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authorName: name, text }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); setLoading(false); return }

      // Сохраняем флаг в localStorage
      localStorage.setItem(`wishes_sent_${pageId}`, 'true')

      setMsg('Пожелание отправлено на модерацию')
      setName(''); setText('')
      setAlreadySent(true)
    } catch { setError('Ошибка отправки') } finally { setLoading(false) }
  }

  // Если уже отправлял — показываем сообщение вместо формы
  if (alreadySent) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm text-center">
        <div className="text-4xl mb-3">💌</div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Спасибо за ваше пожелание!
        </h3>
        <p className="text-sm text-gray-600">
          Ваше сообщение уже отправлено на модерацию организатору.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="bg-white rounded-xl p-6 shadow-sm space-y-4">
      <h3 className="text-xl font-bold text-gray-900">Оставить пожелание</h3>
      <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100}
        placeholder="Ваше имя"
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
      <textarea value={text} onChange={(e) => setText(e.target.value)} required maxLength={1000} rows={4}
        placeholder="Ваше пожелание..."
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {msg && <p className="text-green-600 text-sm">{msg}</p>}
      <button type="submit" disabled={loading}
        className="bg-pink-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-pink-700 disabled:opacity-50">
        {loading ? 'Отправка...' : 'Отправить'}
      </button>
    </form>
  )
}