'use client'
import { useState, useEffect, useRef, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [occasion, setOccasion] = useState('Другое')
  const [recipient, setRecipient] = useState('')
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [coverUrl, setCoverUrl] = useState<string | null>(null)
  const [isPublished, setIsPublished] = useState(false)

  useEffect(() => {
    fetch(`/api/pages/${id}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then((d) => {
        setOccasion(d.occasion); setRecipient(d.recipient); setTitle(d.title)
        setMessage(d.message); setCoverUrl(d.coverUrl); setIsPublished(d.isPublished)
      })
      .catch(() => router.push('/dashboard'))
      .finally(() => setLoading(false))
  }, [id, router])

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadError('')
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) { setUploadError('Допустимые форматы: JPG, PNG, WebP'); return }
    if (file.size > 5 * 1024 * 1024) { setUploadError('Максимум 5 МБ'); return }
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) { setUploadError(data.error); return }
      setCoverUrl(data.url)
    } catch { setUploadError('Ошибка загрузки') }
  }

  const save = async (publish: boolean) => {
    setError(''); setSaving(true)
    try {
      const res = await fetch(`/api/pages/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ occasion, recipient, title, message, coverUrl, isPublished: publish }),
      })
      if (!res.ok) { const d = await res.json(); setError(d.error); return }
      router.push('/dashboard')
    } catch { setError('Ошибка сохранения') } finally { setSaving(false) }
  }

  if (loading) return <div className="p-8">Загрузка...</div>

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link href="/dashboard" className="text-pink-600 hover:text-pink-700">← Назад в кабинет</Link>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-8">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Редактор страницы</h1>
            {isPublished && <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">Опубликовано</span>}
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Повод</label>
              <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none">
                <option>Свадьба</option><option>День рождения</option><option>Юбилей</option><option>Выпускной</option><option>Другое</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Кому адресовано *</label>
              <input value={recipient} onChange={(e) => setRecipient(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Заголовок *</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Текст поздравления *</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={6} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Обложка</label>
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} className="hidden" />
              <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-pink-500 transition">
                {coverUrl ? <img src={coverUrl} alt="Обложка" className="max-h-64 mx-auto rounded-lg" /> : (
                  <div><p className="text-gray-500">Нажмите, чтобы загрузить обложку</p><p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP. Макс. 5 МБ</p></div>
                )}
              </button>
              {uploadError && <p className="text-red-600 text-sm mt-2">{uploadError}</p>}
              {coverUrl && (
                <div className="mt-2 flex gap-4">
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="text-sm text-blue-600 hover:text-blue-800">Заменить</button>
                  <button type="button" onClick={() => setCoverUrl(null)} className="text-sm text-red-600 hover:text-red-800">Удалить</button>
                </div>
              )}
            </div>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
            <div className="flex gap-3 pt-4">
              <button type="button" onClick={() => save(false)} disabled={saving} className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-medium hover:bg-gray-300 disabled:opacity-50">
                {saving ? 'Сохранение...' : 'Сохранить черновик'}
              </button>
              <button type="button" onClick={() => save(true)} disabled={saving} className="flex-1 bg-pink-600 text-white py-3 rounded-lg font-medium hover:bg-pink-700 disabled:opacity-50">
                {saving ? 'Публикация...' : isPublished ? 'Обновить публикацию' : 'Опубликовать'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}