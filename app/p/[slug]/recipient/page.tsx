import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import FestivalMode from '@/components/FestivalMode'

export default async function RecipientPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = await prisma.page.findUnique({
    where: { slug },
    include: { wishes: { where: { status: 'approved' }, orderBy: { createdAt: 'asc' } } },
  })
  if (!page || !page.isPublished) notFound()

  const wishesCount = page.wishes.length
  const wishesText = wishesCount === 1 ? 'пожелание' : wishesCount < 5 ? 'пожелания' : 'пожеланий'

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-pink-200 relative overflow-hidden">
      {/* Декоративные элементы фона */}
      <div className="absolute top-10 left-10 text-6xl opacity-20 animate-bounce">💌</div>
      <div className="absolute top-20 right-20 text-5xl opacity-20 animate-pulse">✨</div>
      <div className="absolute bottom-20 left-20 text-5xl opacity-20 animate-bounce">🎉</div>
      <div className="absolute bottom-10 right-10 text-6xl opacity-20 animate-pulse">💗</div>
      <div className="absolute top-1/2 left-5 text-4xl opacity-10 animate-pulse">♡</div>
      <div className="absolute top-1/3 right-10 text-4xl opacity-10 animate-bounce">✦</div>

      <div className="max-w-2xl mx-auto px-4 py-12 relative z-10">
        {/* Заголовок */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-purple-900 mb-3">
            {page.title}
          </h1>
          <p className="text-lg text-purple-700">
            Для: <span className="font-semibold text-pink-600">{page.recipient}</span>
          </p>
        </div>

        {/* Письмо */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 relative transform hover:scale-[1.02] transition-transform duration-300">
          {/* Декоративная печать сверху */}
          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
            <div className="w-16 h-16 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center text-white text-2xl shadow-lg border-4 border-red-700">
              ♥
            </div>
          </div>

          {/* Содержимое письма */}
          <div className="mt-8">
            <p className="text-purple-600 font-medium mb-6 text-center text-lg">
              {page.occasion}
            </p>

            <div className="text-gray-700 text-center text-lg leading-relaxed mb-8">
              🎁 Праздничная почта доставлена!<br />
              Скорее открывайте конверт с поздравлениями!
            </div>

            {/* Кнопка открытия праздничного режима */}
            <div className="text-center">
              <button
                data-festival-button="true"
                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-full text-lg font-bold shadow-lg hover:shadow-2xl transform hover:scale-110 transition-all duration-300 cursor-pointer"
              >
                🎉 Открыть праздничную почту
              </button>
              <p className="text-sm text-gray-500 mt-4">
                Нажми, чтобы увидеть все пожелания
              </p>
            </div>
          </div>

          {/* Декоративные углы */}
          <div className="absolute top-4 left-4 text-2xl opacity-30">✦</div>
          <div className="absolute top-4 right-4 text-2xl opacity-30">✦</div>
          <div className="absolute bottom-4 left-4 text-2xl opacity-30">✦</div>
          <div className="absolute bottom-4 right-4 text-2xl opacity-30">✦</div>
        </div>

        {/* Информация о пожеланиях */}
        {wishesCount > 0 && (
          <div className="text-center mt-8">
            <p className="text-purple-700 font-medium text-lg">
              💌 Тебя ждут {wishesCount} {wishesText}!
            </p>
          </div>
        )}
      </div>

      {/* Праздничный режим — плавающая кнопка скрыта */}
      <FestivalMode
        wishes={page.wishes.map((w) => ({ authorName: w.authorName, text: w.text }))}
        hideFloatingButton={true}
      />
    </main>
  )
}