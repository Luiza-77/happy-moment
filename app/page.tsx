import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-pink-100">
      {/* Шапка */}
<header className="flex justify-between items-center px-8 py-6">
  <h1 className="text-2xl font-bold text-pink-600">🎉 Happy Moment</h1>
  <div className="flex gap-3">
    <Link href="/login" className="bg-white text-pink-600 px-5 py-2 rounded-lg font-medium hover:bg-pink-50 transition border border-pink-200">
      Войти
    </Link>
    <Link href="/register" className="bg-pink-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-pink-700 transition">
      Регистрация
    </Link>
  </div>
</header>

      {/* Герой */}
      <section className="max-w-4xl mx-auto px-8 py-20 text-center">
        <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Создавайте страницы<br />
          <span className="text-pink-600">поздравлений</span>
        </h2>
        <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
          Соберите пожелания от друзей и близких в одном месте. Красивая страница, модерация пожеланий и праздничный режим с музыкой.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/register" className="bg-pink-600 text-white px-8 py-4 rounded-xl text-lg font-medium hover:bg-pink-700 transition shadow-lg">
            Создать страницу
          </Link>
          <Link href="/login" className="bg-white text-pink-600 px-8 py-4 rounded-xl text-lg font-medium hover:bg-pink-50 transition shadow-lg border border-pink-200">
            Войти в кабинет
          </Link>
        </div>
      </section>

      {/* Возможности */}
      <section className="max-w-5xl mx-auto px-8 py-16">
        <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">Как это работает</h3>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <div className="text-4xl mb-4">✍️</div>
            <h4 className="text-xl font-bold text-gray-900 mb-3">Создайте страницу</h4>
            <p className="text-gray-600">Выберите повод, напишите поздравление и загрузите обложку</p>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <div className="text-4xl mb-4">📨</div>
            <h4 className="text-xl font-bold text-gray-900 mb-3">Соберите пожелания</h4>
            <p className="text-gray-600">Поделитесь ссылкой с гостями. Они оставят пожелания, которые пройдут модерацию</p>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <div className="text-4xl mb-4">🎉</div>
            <h4 className="text-xl font-bold text-gray-900 mb-3">Праздничный режим</h4>
            <p className="text-gray-600">Запустите показ пожеланий с музыкой и конфетти для именинника</p>
          </div>
        </div>
      </section>

      {/* Подвал */}
      <footer className="text-center py-8 text-gray-500 text-sm">
        © 2026 Happy Moment. Сервис поздравлений.
      </footer>
    </main>
  )
}