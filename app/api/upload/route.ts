import { NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import sharp from 'sharp'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    if (!file) return NextResponse.json({ error: 'Файл не передан' }, { status: 400 })

    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) {
      return NextResponse.json({ error: 'Допустимые форматы: JPG, PNG, WebP' }, { status: 400 })
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'Максимальный размер — 5 МБ' }, { status: 400 })
    }

    const dir = path.join(process.cwd(), 'public', 'uploads')
    await mkdir(dir, { recursive: true })

    const bytes = Buffer.from(await file.arrayBuffer())
    // Сжимаем до WebP, ширина не больше 1920 — обложка не тормозит загрузку на телефоне
    const out = await sharp(bytes)
      .resize({ width: 1920, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer()

    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`
    await writeFile(path.join(dir, filename), out)

    return NextResponse.json({ url: `/uploads/${filename}` })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Ошибка загрузки' }, { status: 500 })
  }
}