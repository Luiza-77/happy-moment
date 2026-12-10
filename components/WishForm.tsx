'use client'
import { useState } from 'react'

export default function WishForm({ pageId }: { pageId: string }) {
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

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
      if (!res.ok) { setError(data.error); return }
      setMsg('Пожелание отправлено на модерацию')
      setName(''); setText('')
    } catch { setError('Ошибка отправки') } finally { setLoading(false) }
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