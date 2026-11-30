import { useCallback, useEffect, useRef, useState } from 'react'

// 손가락으로 넘기는 슬라이드 (CSS scroll-snap 사용)
export default function Slider({ slides, autoPlay = 0 }) {
  const track = useRef(null)
  const [index, setIndex] = useState(0)

  const go = useCallback((next) => {
    const el = track.current
    el?.scrollTo({ left: el.clientWidth * next, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!autoPlay || reduced || slides.length < 2) return undefined
    const timer = setTimeout(() => go((index + 1) % slides.length), autoPlay)
    return () => clearTimeout(timer)
  }, [autoPlay, index, slides.length, go])

  return (
    <div className="slider">
      <div className="slider-track" ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {slides.map((slide, i) => <div className="slide" key={i}>{slide}</div>)}
      </div>
      {slides.length > 1 && (
        <div className="dots">
          {slides.map((_, i) => (
            <button key={i} className={i === index ? 'on' : ''} aria-label={`${i + 1} / ${slides.length}`}
              onClick={() => go(i)} />
          ))}
        </div>
      )}
    </div>
  )
}
