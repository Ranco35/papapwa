import { useCallback, useEffect, useRef, useState } from 'react'

interface RecognitionEvent {
  results: SpeechRecognitionResultList
}

interface Recognition {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onresult: ((event: RecognitionEvent) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
}

export interface Transcript {
  finals: string[]
  interim: string
}

const FATAL_ERRORS: Record<string, string> = {
  'not-allowed': 'El micrófono está bloqueado. Permítelo en los ajustes del navegador y toca Escuchar o Dictar de nuevo.',
  'service-not-allowed':
    'Este navegador no permite reconocer voz aquí. En iPhone, ábrela en Safari con Siri y Dictado activados.',
  'audio-capture': 'No se encontró un micrófono.',
  'language-not-supported': 'Este navegador no reconoce voz en español.',
}

const UNSUPPORTED = 'Este navegador no reconoce voz. Ábrela en Chrome (Android) o Safari (iPhone).'
const OFFLINE = 'Sin conexión: el reconocimiento de voz necesita internet. Reintentando…'

const squash = (text: string) => text.trim().replace(/\s+/g, ' ')

/**
 * Chrome en Android repite cada resultado final con el texto acumulado
 * ("hola", "hola cómo", "hola cómo estás"). Ahí se conserva solo el más largo.
 */
export function readResults(results: SpeechRecognitionResultList, cumulative: boolean): Transcript {
  const finals: string[] = []
  let interim = ''
  for (let i = 0; i < results.length; i++) {
    const text = squash(results[i][0].transcript)
    if (!text) continue
    if (!results[i].isFinal) {
      interim = squash(`${interim} ${text}`)
      continue
    }
    const previous = finals[finals.length - 1]
    if (cumulative && previous && `${text} `.toLowerCase().startsWith(`${previous} `.toLowerCase())) {
      finals[finals.length - 1] = text
    } else {
      finals.push(text)
    }
  }
  return { finals, interim }
}

/**
 * Escucha continua. El navegador corta el reconocimiento cada cierto rato;
 * aquí se reanuda solo hasta que se llame a stop().
 *
 * onUpdate: lo oído en el tramo actual (reemplaza al anterior).
 * onCommit: el tramo terminó y sus líneas ya no cambian.
 * fix: corrección que se aplica a cada línea (nombres propios).
 */
export function useSpeech(handlers: {
  onUpdate: (t: Transcript) => void
  onCommit: (lines: string[]) => void
  fix: (text: string) => string
}) {
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')
  const handlersRef = useRef(handlers)
  handlersRef.current = handlers
  const wanted = useRef(false)
  const current = useRef<Recognition | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const failures = useRef(0)

  const open = useCallback(() => {
    if (!wanted.current || current.current || document.hidden) return
    const w = window as any
    const recognition: Recognition = new (w.SpeechRecognition || w.webkitSpeechRecognition)()
    const cumulative = /Android/i.test(navigator.userAgent)
    let latest: Transcript = { finals: [], interim: '' }

    recognition.lang = 'es-CL'
    recognition.continuous = true
    recognition.interimResults = true

    recognition.onresult = (event) => {
      if (current.current !== recognition) return
      failures.current = 0
      setError('')
      const { finals, interim } = readResults(event.results, cumulative)
      const { fix } = handlersRef.current
      latest = { finals: finals.map(fix), interim: fix(interim) }
      handlersRef.current.onUpdate(latest)
    }

    recognition.onerror = ({ error: code }) => {
      if (current.current !== recognition) return
      if (FATAL_ERRORS[code]) {
        wanted.current = false
        setError(FATAL_ERRORS[code])
      } else if (code === 'network') {
        failures.current++
        setError(OFFLINE)
      }
    }

    recognition.onend = () => {
      if (current.current !== recognition) return
      current.current = null
      const lines = latest.interim ? [...latest.finals, latest.interim] : latest.finals
      if (lines.length) handlersRef.current.onCommit(lines)
      if (wanted.current) {
        timer.current = setTimeout(open, Math.min(250 * 2 ** failures.current, 4000))
      } else {
        setListening(false)
      }
    }

    current.current = recognition
    try {
      recognition.start()
    } catch {
      current.current = null
      failures.current++
      timer.current = setTimeout(open, Math.min(250 * 2 ** failures.current, 4000))
    }
  }, [])

  const start = useCallback(() => {
    const w = window as any
    if (!w.SpeechRecognition && !w.webkitSpeechRecognition) {
      setError(UNSUPPORTED)
      return
    }
    clearTimeout(timer.current)
    failures.current = 0
    wanted.current = true
    setError('')
    setListening(true)
    open()
  }, [open])

  const stop = useCallback(() => {
    wanted.current = false
    clearTimeout(timer.current)
    if (current.current) current.current.stop()
    else setListening(false)
  }, [])

  /** Corta de inmediato y descarta lo que quede por llegar. */
  const cancel = useCallback(() => {
    wanted.current = false
    clearTimeout(timer.current)
    const recognition = current.current
    current.current = null
    recognition?.abort()
    setListening(false)
    setError('')
  }, [])

  useEffect(() => {
    const onVisible = () => {
      if (!document.hidden) open()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      cancel()
    }
  }, [open, cancel])

  return { listening, error, start, stop, cancel }
}
