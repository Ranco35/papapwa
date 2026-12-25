import { useEffect, useLayoutEffect, useRef } from 'react'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
const MIN = 26
const MAX = 260

/** Muestra el texto lo más grande que quepa en su caja, sin cortar palabras. */
export default function FitText({ text, className }: { text: string; className?: string }) {
  const boxRef = useRef<HTMLSpanElement>(null)
  const textRef = useRef<HTMLSpanElement>(null)

  useIsoLayoutEffect(() => {
    const box = boxRef.current
    const inner = textRef.current
    if (!box || !inner) return

    const fit = () => {
      if (!box.clientHeight) return
      let low = MIN
      let high = MAX
      inner.style.overflowWrap = 'normal'
      while (low < high) {
        const size = Math.ceil((low + high) / 2)
        inner.style.fontSize = `${size}px`
        if (inner.offsetHeight <= box.clientHeight && inner.scrollWidth <= box.clientWidth) low = size
        else high = size - 1
      }
      inner.style.fontSize = `${low}px`
      inner.style.overflowWrap = ''
    }

    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    document.fonts?.ready.then(fit)
    return () => observer.disconnect()
  }, [text])

  return (
    <span ref={boxRef} className={className}>
      <span ref={textRef}>{text}</span>
    </span>
  )
}
