import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import WishForm from '@/components/WishForm'

export default async function PublicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = await prisma.page.findUnique({
    where: { slug },
    include: { wishes: { where: { status: 'approved' }, orderBy: { createdAt: 'asc' } } },
  })
  if (!page || !page.isPublished) notFound()

  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-50">
      {page.coverUrl && (
        <div className="w-full bg-gray-100">
          <img 
            src={page.coverUrl} 
            alt="Обложка" 
            className="w-full h-auto max-h-[50vh] md:max-h-[500px] object-contain" 
          />
        </div>
      )}
      
      <div className="max-w-3xl mx-auto px-4 py-6 md:py-8 w-full">
        <div className="bg-white rounded-2xl shadow p-5 md:p-8 mb-6 md:mb-8 w-full">
          <p className="text-sm md:text-base text-pink-600 font-medium mb-2">
            {page.occasion}
          </p>
          
          <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-2 md:mb-4 break-words">
            {page.title}
          </h1>
          
          <p className="text-base md:text-lg text-gray-500 mb-4 md:mb-6 break-words">
            Для: {page.recipient}
          </p>
          
          <p className="text-base md:text-lg text-gray-700 whitespace-pre-wrap leading-relaxed break-words">
            {page.message}
          </p>
        </div>
        
        <WishForm pageId={page.id} />
        
        <p className="text-center text-gray-500 text-sm mt-6 px-2">
          Все пожелания появятся в праздничном режиме 🎉
        </p>
      </div>
    </main>
  )
}