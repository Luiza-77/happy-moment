'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { QRCodeSVG } from 'qrcode.react'

interface Page {
  id: string
  slug: string
  occasion: string
  recipient: string
  title: string
  message?: string
  isPublished: boolean
}

export default function DashboardPage() {
  const router = useRouter()

  const [user, setUser] = useState<{ id: string; email: string } | null>(null)
  const [pages, setPages] = useState<Page[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [copyMessage, setCopyMessage] = useState('')
  const [qrLink, setQrLink] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => {
        if (!r.ok) throw new Error()
        return r.json()
      })
      .then((u) => {
        setUser(u)
        loadPages(u.id)
      })
      .catch(() => {
        router.push('/login')
        setLoading(false)
      })
  }, [router])

  const loadPages = async (userId: string) => {
    try {
      const res = await fetch(`/api/pages?userId=${userId}`)
      if (res.ok) setPages(await res.json())
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  const handleCreate = async () => {
    if (!user) return

    setCreating(true)

    try {
      const res = await fetch('/api/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          occasion: 'Другое',
          recipient: '',
          title: '',
          message: '',
        }),
      })

      const data = await res.json()

      if (res.ok) {
        router.push(`/dashboard/pages/${data.id}/edit`)
      } else {
        alert(data.error || 'Не удалось создать страницу')
        setCreating(false)
      }
    } catch {
      alert('Ошибка при создании страницы')
      setCreating(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить страницу?')) return

    const res = await fetch(`/api/pages/${id}`, {
      method: 'DELETE',
    })

    if (res.ok) {
      setPages((current) => current.filter((p) => p.id !== id))
    } else {
      alert('Не удалось удалить страницу')
    }
  }

  const togglePublish = async (page: Page) => {
    const res = await fetch(`/api/pages/${page.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        isPublished: !page.isPublished,
      }),
    })

    if (res.ok) {
      setPages((current) =>
        current.map((p) =>
          p.id === page.id
            ? { ...p, isPublished: !p.isPublished }
            : p
        )
      )
    } else {
      alert('Не удалось изменить публикацию')
    }
  }

  const copyLink = async (url: string, label: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
      } else {
        const textArea = document.createElement('textarea')
        textArea.value = url
        textArea.style.position = 'fixed'
        textArea.style.opacity = '0'
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()

        const copied = document.execCommand('copy')
        document.body.removeChild(textArea)

        if (!copied) throw new Error('Не удалось скопировать ссылку')
      }

      setCopyMessage(`${label} скопирована!`)
    } catch {
      setCopyMessage(`Не удалось скопировать. Ссылка: ${url}`)
    }

    setTimeout(() => setCopyMessage(''), 4000)
  }

  const downloadPDF = async (pageId: string) => {
    try {
      const res = await fetch(`/api/pages/${pageId}`)
      const data = await res.json()
      if (!res.ok) {
        alert('Ошибка загрузки данных')
        return
      }

      const wishes = (data.wishes || []).filter(
        (w: any) => w.status === 'approved'
      )

      const htmlContent = `
        <div style="font-family: 'Segoe UI', sans-serif; padding: 20px; color: #333;">
          <div style="text-align: center; margin-bottom: 40px; border-bottom: 2px solid #db2777; padding-bottom: 20px;">
            <h1 style="color: #db2777; font-size: 32px; margin: 0;">${
              data.title || 'Поздравления'
            }</h1>
            <p style="font-size: 18px; color: #666; margin-top: 10px;">Для: ${
              data.recipient || '...'
            }</p>
            <p style="font-size: 16px; color: #999;">${data.occasion || ''}</p>
          </div>

          ${
            data.message
              ? `<div style="background: #fdf2f8; padding: 20px; border-radius: 10px; margin-bottom: 30px; font-style: italic;">
              <p style="margin: 0; font-size: 16px; line-height: 1.6;">${data.message}</p>
            </div>`
              : ''
          }

          <h2 style="color: #db2777; border-bottom: 1px solid #fbcfe8; padding-bottom: 10px;">Пожелания гостей (${wishes.length})</h2>

          <div style="display: flex; flex-direction: column; gap: 20px;">
            ${wishes
              .map(
                (w: any) => `
              <div style="border: 1px solid #e5e7eb; border-radius: 10px; padding: 20px; background: #fff; page-break-inside: avoid;">
                <p style="font-size: 16px; line-height: 1.5; margin-bottom: 15px; font-style: italic;">«${w.text}»</p>
                <p style="text-align: right; font-weight: bold; color: #db2777; margin: 0;">${w.authorName}</p>
              </div>
            `
              )
              .join('')}
          </div>

          <div style="text-align: center; margin-top: 50px; color: #999; font-size: 12px;">
            Создано с помощью Happy Moment
          </div>
        </div>
      `

      const html2pdfModule = await import('html2pdf.js')
      const html2pdf = html2pdfModule.default

      const opt = {
        margin: 10,
        filename: `album-${data.slug || 'page'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      }

      await html2pdf().from(htmlContent).set(opt).save()
    } catch (e) {
      console.error(e)
      alert('Ошибка при создании PDF')
    }
  }

  if (!user || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <p className="text-gray-500">Загрузка...</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-pink-100 relative overflow-hidden px-3 py-4 sm:px-6 sm:py-8">
      {/* Декоративные размытые круги на фоне */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-0 right-0 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

      <div className="mx-auto w-full max-w-4xl relative z-10">
        {/* Шапка */}
        <header className="mb-6 flex flex-col gap-3 rounded-2xl bg-white/80 backdrop-blur-sm p-5 shadow-sm sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            🎉 Happy Moment
          </h1>

          <div className="flex flex-col gap-2 border-t border-gray-100 pt-3 sm:flex-row sm:items-center sm:gap-4 sm:border-0 sm:pt-0">
            <span className="break-all text-sm text-gray-600">
              {user.email}
            </span>

            <button
              onClick={handleLogout}
              className="self-start text-sm font-medium text-red-600 hover:text-red-800 sm:self-auto"
            >
              Выйти
            </button>
          </div>
        </header>

        {/* Заголовок и создание */}
        <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Мои страницы
          </h2>

          <button
            onClick={handleCreate}
            disabled={creating}
            className="w-full rounded-lg bg-gradient-to-r from-pink-600 to-purple-600 px-5 py-3 text-sm font-medium text-white shadow-md transition hover:shadow-lg disabled:opacity-50 sm:w-auto sm:py-2.5"
          >
            {creating ? 'Создание...' : '+ Создать страницу'}
          </button>
        </div>

        {/* Уведомление о копировании */}
        {copyMessage && (
          <div className="mb-4 break-words rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700 shadow-sm">
            ✅ {copyMessage}
          </div>
        )}

        {/* Список страниц */}
        {pages.length === 0 ? (
          <div className="rounded-xl bg-white/80 backdrop-blur-sm px-5 py-10 text-center shadow-sm sm:px-8 sm:py-12">
            <div className="mb-3 text-4xl">💌</div>

            <p className="mb-4 text-gray-500">У вас пока нет страниц</p>

            <button
              onClick={handleCreate}
              disabled={creating}
              className="font-medium text-pink-600 hover:text-pink-700"
            >
              Создать первую →
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {pages.map((page) => (
              <article
                key={page.id}
                className="min-w-0 rounded-2xl bg-white/90 backdrop-blur-sm p-5 shadow-sm transition hover:shadow-md sm:p-6"
              >
                {/* Информация о странице */}
                <div className="mb-5 min-w-0">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <h3 className="break-words text-lg font-bold text-gray-900 sm:text-xl">
                      {page.title || 'Без названия'}
                    </h3>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        page.isPublished
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {page.isPublished ? 'Опубликована' : 'Черновик'}
                    </span>
                  </div>

                  <p className="break-words text-sm text-gray-500">
                    {page.occasion} • для {page.recipient || 'не указан'}
                  </p>
                </div>

                {/* Кнопки действий */}
                <div className="space-y-3">
                  {page.isPublished && (
                    <>
                      {/* Блок: Ссылки и доступ */}
                      <div>
                        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
                          Ссылки и доступ
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                          <button
                            onClick={() =>
                              copyLink(
                                `${window.location.origin}/p/${page.slug}/recipient`,
                                'Ссылка для адресата'
                              )
                            }
                            className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-2.5 text-xs font-medium text-white shadow-sm transition hover:shadow-md sm:text-sm"
                            title="С праздничным режимом"
                          >
                            🎁 Ссылка для адресата
                          </button>

                          <button
                            onClick={() =>
                              copyLink(
                                `${window.location.origin}/p/${page.slug}`,
                                'Ссылка для участников'
                              )
                            }
                            className="flex items-center justify-center gap-2 rounded-lg bg-green-100 px-3 py-2.5 text-xs font-medium text-green-700 transition hover:bg-green-200 sm:text-sm"
                            title="Без праздничного режима"
                          >
                            📨 Ссылка для участников
                          </button>

                          <button
                            onClick={() =>
                              setQrLink(
                                `${window.location.origin}/p/${page.slug}`
                              )
                            }
                            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-100 px-3 py-2.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-200 sm:text-sm"
                            title="Показать QR-код"
                          >
                            📱 QR для участников
                          </button>

                          <button
                            onClick={() => downloadPDF(page.id)}
                            className="flex items-center justify-center gap-2 rounded-lg bg-blue-100 px-3 py-2.5 text-xs font-medium text-blue-700 transition hover:bg-blue-200 sm:text-sm"
                            title="Скачать альбом пожеланий"
                          >
                            📄 Скачать альбом пожеланий
                          </button>
                        </div>
                      </div>

                      {/* Разделитель */}
                      <div className="border-t border-gray-100"></div>
                    </>
                  )}

                  {/* Блок: Управление */}
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
                      Управление
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          router.push(`/dashboard/pages/${page.id}/edit`)
                        }
                        className="rounded-lg bg-blue-100 px-3 py-2 text-xs font-medium text-blue-700 transition hover:bg-blue-200 sm:text-sm"
                      >
                        ✏️ Редактировать
                      </button>

                      <button
                        onClick={() =>
                          router.push(`/dashboard/pages/${page.id}/moderation`)
                        }
                        className="rounded-lg bg-purple-100 px-3 py-2 text-xs font-medium text-purple-700 transition hover:bg-purple-200 sm:text-sm"
                      >
                        ✅ Модерация
                      </button>

                      <button
                        onClick={() => togglePublish(page)}
                        className={`rounded-lg px-3 py-2 text-xs font-medium transition sm:text-sm ${
                          page.isPublished
                            ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {page.isPublished ? '📥 Снять' : '📤 Опубликовать'}
                      </button>

                      <button
                        onClick={() => handleDelete(page.id)}
                        className="rounded-lg bg-red-100 px-3 py-2 text-xs font-medium text-red-700 transition hover:bg-red-200 sm:text-sm"
                      >
                        🗑️ Удалить
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Модальное окно с QR-кодом */}
        {qrLink && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setQrLink(null)}
          >
            <div
              className="bg-white rounded-2xl p-6 sm:p-8 shadow-2xl max-w-sm w-full text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                QR-код для участников
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Распечатайте или покажите на экране
              </p>

              <div className="flex justify-center mb-6 p-4 bg-gray-50 rounded-xl">
                <QRCodeSVG
                  value={qrLink}
                  size={200}
                  level="H"
                  includeMargin={false}
                />
              </div>

              <p className="text-xs text-gray-400 break-all mb-6 px-2">
                {qrLink}
              </p>

              <button
                onClick={() => setQrLink(null)}
                className="w-full bg-pink-600 text-white py-2.5 rounded-lg font-medium hover:bg-pink-700 transition"
              >
                Закрыть
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Анимация фоновых кругов */}
      <style jsx global>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 8s infinite ease-in-out;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </main>
  )
}