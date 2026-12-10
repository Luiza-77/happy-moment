'use client'

import { useState, useEffect, useRef } from 'react'

type Wish = {
  authorName: string
  text: string
}

export default function FestivalMode({
  wishes,
  hideFloatingButton = false,
}: {
  wishes: Wish[]
  hideFloatingButton?: boolean
}) {
  const [active, setActive] = useState(false)
  const [idx, setIdx] = useState(0)
  const [muted, setMuted] = useState(false)
  const [audioError, setAudioError] = useState('')
  const [replay, setReplay] = useState(0)

  const audioRef = useRef<HTMLAudioElement>(null)
  const confettiRef = useRef<any>(null)
  const letterContentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    import('canvas-confetti')
      .then((mod) => {
        confettiRef.current = mod.default
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!active) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [active])

  const burst = () => {
    confettiRef.current?.({
      particleCount: 90,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#f9a8d4', '#c4b5fd', '#fde68a', '#ffffff'],
    })
  }

  const go = (dir: 1 | -1) => {
    if (!wishes.length) return

    setIdx((i) => (i + dir + wishes.length) % wishes.length)
    setReplay((r) => r + 1)
    burst()

    if (letterContentRef.current) {
      letterContentRef.current.scrollTop = 0
    }
  }

  const enterFestival = () => {
    setIdx(0)
    setReplay((r) => r + 1)
    setMuted(false)
    setAudioError('')
    setActive(true)
    burst()
  }

  // Запуск музыки ПОСЛЕ рендера, когда <audio> уже в DOM
  useEffect(() => {
    if (!active) {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }
      return
    }

    // Музыка запускается сразу при открытии режима
    const audio = audioRef.current
    if (audio && !muted) {
      audio.volume = 0.45
      audio.muted = false
      audio.currentTime = 0
      audio.play().catch((err) => {
        console.error('Ошибка воспроизведения:', err)
        setAudioError('Нажми на иконку 🔊, чтобы включить звук')
      })
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(false)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }

    document.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('keydown', onKey)
    }
  }, [active, wishes.length])

  // Обработчик клика по кнопке на странице получателя
  useEffect(() => {
    if (typeof window === 'undefined') return
    const button = document.querySelector('[data-festival-button="true"]')
    if (button) {
      const handler = () => enterFestival()
      button.addEventListener('click', handler)
      return () => button.removeEventListener('click', handler)
    }
  }, [])

  const toggleMute = () => {
    const next = !muted
    setMuted(next)

    if (audioRef.current) {
      audioRef.current.muted = next
      // Если включаем звук — запускаем воспроизведение
      if (!next) {
        audioRef.current.play().catch(() => {})
      }
    }
  }

  if (!wishes.length) return null

  const currentWish = wishes[idx]
  const wishLength = currentWish.text.length

  const wishFontSize = Math.max(
    12,
    Math.min(24, 24 - Math.max(0, wishLength - 100) / 65)
  )

  if (!active) {
    if (hideFloatingButton) return null

    return (
      <button
        data-festival-button="true"
        onClick={enterFestival}
        className="fixed bottom-6 right-6 z-40 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-4 font-bold text-white shadow-xl transition hover:scale-105"
      >
        💌 Открыть праздничную почту
      </button>
    )
  }

  return (
    <div className="festival fixed inset-0 z-50 flex h-[100dvh] flex-col items-center overflow-hidden px-4">

      <audio
        ref={audioRef}
        src="/music.mp3"
        loop
        onError={() =>
          setAudioError(
            'Не удалось загрузить музыку. Проверь public/music.mp3'
          )
        }
      />

      <div className="glow glow-one" />
      <div className="glow glow-two" />

      <div className="floating-hearts" aria-hidden="true">
        💗 ✦ ♡ ✨ 💌 ♡ ✦ 💗
      </div>

      <div className="absolute left-4 right-4 top-4 z-30 flex items-center justify-between md:top-5">
        <button
          onClick={toggleMute}
          className="rounded-full border border-white/30 bg-white/15 px-3 py-2 text-xs text-white backdrop-blur-md transition hover:bg-white/25 md:px-4 md:py-2 md:text-sm"
        >
          {muted ? '🔇 Звук выкл' : '🔊 Звук вкл'}
        </button>

        <button
          onClick={() => setActive(false)}
          className="rounded-full border border-white/30 bg-white/15 px-3 py-2 text-xs text-white backdrop-blur-md transition hover:bg-white/25 md:px-4 md:py-2 md:text-sm"
        >
          ✕ Выйти (Esc)
        </button>
      </div>

      {audioError && (
        <div className="absolute top-16 z-40 rounded-xl bg-red-600/90 px-4 py-2 text-center text-xs text-white md:top-20 md:text-sm">
          {audioError}
        </div>
      )}

      <div className="relative z-10 mt-14 w-full shrink-0 text-center md:mt-28">
        <p className="mb-1 text-[10px] uppercase tracking-[0.35em] text-pink-200 md:mb-2 md:text-sm">
          A little magic for you
        </p>
        <h1 className="font-serif text-2xl font-bold text-white drop-shadow-lg md:text-5xl">
          Почта тёплых пожеланий
        </h1>
        <p className="mt-1 text-[10px] text-pink-100/80 md:mt-3 md:text-base">
          Для тебя приготовили письма, наполненные любовью ♡
        </p>
      </div>

      <div
        key={replay}
        className="letter-scene relative z-10 w-full max-w-4xl flex-1 min-h-0"
      >
        <div className="letter-layout">

          <button
            onClick={() => go(-1)}
            aria-label="Предыдущее письмо"
            className="side-arrow"
          >
            ←
          </button>

          <div className="envelope">

            <div className="envelope-back" />

            <div className="letter-paper">
              <div className="paper-content" ref={letterContentRef}>

                <div className="mb-2 text-center text-2xl text-pink-400 md:mb-3 md:text-3xl">
                  ♡
                </div>

                <p className="mb-2 text-center font-serif text-xs italic text-pink-500 md:mb-4 md:text-sm">
                  С любовью для тебя...
                </p>

                <p
                  className="wish-text text-center font-serif leading-relaxed text-gray-700"
                  style={{ fontSize: `${wishFontSize}px` }}
                >
                  «{currentWish.text}»
                </p>

                <div className="mt-3 border-t border-pink-200 pt-3 text-center md:mt-5 md:pt-4">
                  <p className="font-serif text-xs italic text-gray-500 md:text-sm">
                    С теплом,
                  </p>

                  <p className="mt-1 text-base font-bold text-pink-600 md:text-xl">
                    {currentWish.authorName}
                  </p>
                </div>

                <div className="mt-2 text-center text-lg text-pink-300 md:mt-4 md:text-xl">
                  ✦ ♡ ✦
                </div>

              </div>
            </div>

            <div className="envelope-front" />
            <div className="envelope-flap" />
            <div className="wax-seal">♥</div>

          </div>

          <button
            onClick={() => go(1)}
            aria-label="Следующее письмо"
            className="side-arrow"
          >
            →
          </button>

        </div>

        <p className="mt-3 text-center text-[10px] text-pink-100/80 md:mt-5 md:text-sm">
          Письмо {idx + 1} из {wishes.length}
        </p>
      </div>

      <style jsx global>{`
        .festival {
          background:
            radial-gradient(ellipse at 20% 20%, #8b5cf6 0%, transparent 40%),
            radial-gradient(ellipse at 80% 80%, #db2777 0%, transparent 40%),
            linear-gradient(135deg, #2e1065, #701a75, #831843);
        }

        .glow {
          position: absolute;
          width: 280px;
          height: 280px;
          border-radius: 50%;
          filter: blur(90px);
          opacity: .35;
          pointer-events: none;
          animation: glowMove 8s ease-in-out infinite alternate;
        }

        .glow-one {
          top: 5%;
          left: 5%;
          background: #f9a8d4;
        }

        .glow-two {
          right: 5%;
          bottom: 5%;
          background: #a78bfa;
          animation-delay: 2s;
        }

        .floating-hearts {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: space-around;
          color: white;
          font-size: 22px;
          opacity: .35;
          pointer-events: none;
          animation: floatHearts 6s ease-in-out infinite alternate;
        }

        .letter-scene {
          perspective: 1200px;
          padding-top: 170px;
          flex-shrink: 0;
        }

        .letter-layout {
          display: grid;
          grid-template-columns: 58px minmax(0, 500px) 58px;
          align-items: center;
          justify-content: center;
          gap: 20px;
        }

        .side-arrow {
          width: 54px;
          height: 54px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(255,255,255,.35);
          border-radius: 50%;
          background: rgba(255,255,255,.15);
          color: white;
          font-size: 32px;
          box-shadow: 0 8px 20px rgba(0,0,0,.12);
          backdrop-filter: blur(10px);
          transition: transform .25s, background .25s;
          cursor: pointer;
        }

        .side-arrow:hover {
          transform: scale(1.12);
          background: rgba(255,255,255,.3);
        }

        .envelope {
          position: relative;
          width: 100%;
          height: 290px;
          margin: 0 auto;
          filter: drop-shadow(0 25px 35px rgba(0,0,0,.25));
          overflow: visible;
        }

        .envelope-back {
          position: absolute;
          inset: 0;
          z-index: 1;
          border-radius: 12px;
          background: #f9d5e5;
        }

        .letter-paper {
          position: absolute;
          z-index: 8;
          left: 4%;
          top: 4%;
          width: 92%;
          height: min(62vh, 540px);
          min-height: 350px;
          padding: 20px;
          border-radius: 5px;
          background: linear-gradient(145deg, #fff, #fffaf7);
          box-shadow: 0 8px 30px rgba(80,30,50,.2);
          opacity: 0;
          transform: translateY(100px) scale(.92);
          animation: letterRise 1.4s cubic-bezier(.2,.8,.2,1) .8s forwards;
        }

        .paper-content {
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 8px 16px;
          overflow-y: auto;
          overflow-x: hidden;
          -webkit-overflow-scrolling: touch;
          opacity: 0;
          animation: textAppear .7s ease 2s forwards;
        }

        .paper-content::-webkit-scrollbar {
          width: 4px;
        }
        .paper-content::-webkit-scrollbar-thumb {
          background: rgba(236, 72, 153, 0.3);
          border-radius: 2px;
        }
        .paper-content::-webkit-scrollbar-track {
          background: transparent;
        }

        .wish-text {
          overflow-wrap: anywhere;
          white-space: pre-wrap;
          line-height: 1.3;
        }

        .envelope-front {
          position: absolute;
          z-index: 4;
          inset: 0;
          border-radius: 12px;
          background: linear-gradient(145deg, #fbcfe8, #f9a8d4);
          clip-path: polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%);
        }

        .envelope-front::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(35deg, #f9a8d4, #fce7f3);
          clip-path: polygon(0 100%, 50% 48%, 100% 100%);
        }

        .envelope-flap {
          position: absolute;
          z-index: 5;
          inset: 0 0 auto;
          height: 65%;
          border-radius: 12px 12px 0 0;
          background: linear-gradient(145deg, #fce7f3, #f9a8d4);
          clip-path: polygon(0 0, 100% 0, 50% 100%);
          transform-origin: top center;
          animation: openFlap .8s ease-in-out .45s forwards;
        }

        .wax-seal {
          position: absolute;
          z-index: 6;
          top: 42%;
          left: 50%;
          display: flex;
          width: 52px;
          height: 52px;
          align-items: center;
          justify-content: center;
          border: 3px solid #fda4af;
          border-radius: 50%;
          background: radial-gradient(circle at 35% 30%, #fb7185, #be123c);
          color: #fff1f2;
          font-size: 25px;
          box-shadow: 0 3px 10px rgba(136,19,55,.3);
          transform: translate(-50%, -50%);
          animation: sealDisappear .4s ease .4s forwards;
        }

        @keyframes openFlap {
          to {
            transform: rotateX(180deg);
            z-index: 2;
          }
        }

        @keyframes letterRise {
          0% {
            transform: translateY(100px) scale(.92);
            opacity: 0;
          }
          100% {
            transform: translateY(-95px) scale(1);
            opacity: 1;
          }
        }

        @keyframes textAppear {
          to { opacity: 1; }
        }

        @keyframes sealDisappear {
          to {
            opacity: 0;
            transform: translate(-50%, -50%) scale(.3);
          }
        }

        @keyframes glowMove {
          to {
            transform: translate(35px, -25px) scale(1.2);
          }
        }

        @keyframes floatHearts {
          to {
            transform: translateY(-15px);
            opacity: .55;
          }
        }

        @media (max-width: 600px) {
          .letter-scene {
            padding-top: 170px;
          }

          .letter-layout {
            grid-template-columns: 38px minmax(0, 1fr) 38px;
            gap: 7px;
          }

          .side-arrow {
            width: 38px;
            height: 38px;
            font-size: 24px;
          }

          .envelope {
            height: 250px;
          }

          .letter-paper {
            left: 3%;
            width: 94%;
            height: min(55vh, 480px);
            min-height: 330px;
            padding: 12px;
          }

          .paper-content {
            padding: 5px 8px;
          }

          @keyframes letterRise {
            0% {
              transform: translateY(80px) scale(.92);
              opacity: 0;
            }
            100% {
              transform: translateY(-30px) scale(1);
              opacity: 1;
            }
          }

          .wish-text {
            font-size: 17px !important;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .glow,
          .floating-hearts {
            animation: none;
          }
        }
      `}</style>
    </div>
  )
}