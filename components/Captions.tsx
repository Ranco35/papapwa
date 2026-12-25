import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import Reply from './Reply'
import Stage, { StageControls } from './Stage'
import { saveConversation } from '../lib/conversations'
import { useStored, useWakeLock } from '../lib/hooks'
import { Transcript, useSpeech } from '../lib/speech'
import styles from '../styles/Stage.module.css'

const SIZES = [28, 36, 46, 58, 72, 90]
const MAX_LINES = 1000
const EMPTY: Transcript = { finals: [], interim: '' }

export default function Captions({ fix, ...controls }: StageControls & { fix: (text: string) => string }) {
  const [lines, setLines] = useState<string[]>([])
  const [live, setLive] = useState<Transcript>(EMPTY)
  const [size, setSize] = useStored('papa.subtitulos', 2, (v) => SIZES[v as number] !== undefined)
  const scrollRef = useRef<HTMLDivElement>(null)
  const follow = useRef(true)
  const [replying, setReplying] = useState(false)
  const resume = useRef(false)
  const startedAt = useRef(0)
  const shown = useRef<string[]>([])

  const { listening, error, start, stop, cancel } = useSpeech({
    fix,
    onUpdate: setLive,
    onCommit: (committed) => {
      setLines((previous) => [...previous, ...committed].slice(-MAX_LINES))
      setLive(EMPTY)
    },
  })

  useWakeLock()
  useEffect(() => {
    start()
  }, [start])

  // Sigue lo último que se dijo, salvo que alguien haya subido a releer.
  useEffect(() => {
    const box = scrollRef.current
    if (box && follow.current) box.scrollTop = box.scrollHeight
  }, [lines, live, size])

  const onScroll = () => {
    const box = scrollRef.current
    if (box) follow.current = box.scrollHeight - box.scrollTop - box.clientHeight < 80
  }

  const all = [...lines, ...live.finals, ...(live.interim ? [live.interim] : [])]
  shown.current = all

  const save = () => {
    if (!shown.current.length) return
    startedAt.current ||= Date.now()
    saveConversation({ id: startedAt.current, lines: shown.current })
  }

  // Guarda al terminar cada tramo, al cambiar de app y al cerrar.
  useEffect(save, [lines])
  useEffect(() => {
    document.addEventListener('visibilitychange', save)
    return () => {
      document.removeEventListener('visibilitychange', save)
      save()
    }
  }, [])

  /** Deja la pantalla en blanco y parte otra conversación; la anterior queda guardada. */
  const clear = () => {
    save()
    startedAt.current = 0
    cancel()
    setLines([])
    setLive(EMPTY)
    follow.current = true
    if (listening) start()
  }

  // Mientras papá responde se deja de escuchar, para no subtitular la voz del teléfono.
  const openReply = () => {
    resume.current = listening
    stop()
    setReplying(true)
  }

  const closeReply = () => {
    setReplying(false)
    if (resume.current) start()
  }

  return (
    <>
      <Stage
        {...controls}
        label="Subtítulos en vivo"
        tools={
          <>
            <button type="button" onClick={() => setSize(size - 1)} disabled={size === 0}>
              <span className={styles.letterSmall} aria-hidden="true">
                A
              </span>
              Achicar
            </button>
            <button type="button" onClick={() => setSize(size + 1)} disabled={size === SIZES.length - 1}>
              <span className={styles.letterBig} aria-hidden="true">
                A
              </span>
              Agrandar
            </button>
            <button type="button" onClick={clear} disabled={!all.length}>
              <Icon name="trash" />
              Limpiar
            </button>
          </>
        }
        actions={
          <>
            <button type="button" onClick={openReply}>
              <Icon name="voice" />
              Responder
            </button>
            <button type="button" className={styles.main} onClick={listening ? stop : start}>
              <Icon name={listening ? 'pause' : 'play'} />
              {listening ? 'Pausar' : 'Escuchar'}
            </button>
          </>
        }
      >
        <p className={styles.status} role="status" data-error={Boolean(error)}>
          {error || (listening ? 'Escuchando' : 'En pausa')}
        </p>
        <div
          ref={scrollRef}
          onScroll={onScroll}
          className={styles.captions}
          style={{ fontSize: SIZES[size] }}
          tabIndex={0}
          role="log"
          aria-label="Lo que se ha dicho"
        >
          {all.length ? (
            all.map((line, index) => (
              <p key={index} data-last={index === all.length - 1}>
                {line}
              </p>
            ))
          ) : (
            <p className={styles.hint}>
              {listening ? 'Habla y aquí aparecerá lo que digas.' : 'Aún no hay subtítulos.'}
            </p>
          )}
        </div>
      </Stage>
      {replying && (
        <Reply onClose={closeReply} onSaid={(text) => setLines((previous) => [...previous, `Papá: ${text}`])} />
      )}
    </>
  )
}
