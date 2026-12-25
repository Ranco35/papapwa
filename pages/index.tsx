import { useEffect, useMemo, useRef, useState } from 'react'
import BigMessage from '../components/BigMessage'
import Captions from '../components/Captions'
import Conversations from '../components/Conversations'
import FitText from '../components/FitText'
import Icon from '../components/Icon'
import Phrases from '../components/Phrases'
import Reply from '../components/Reply'
import Settings from '../components/Settings'
import { StageControls, THEMES, Theme } from '../components/Stage'
import { isTexts, useStored } from '../lib/hooks'
import { isNameRules, nameFixer, NameRule } from '../lib/names'
import { useSpeech } from '../lib/speech'
import styles from '../styles/Home.module.css'

const GREETING = '¡Hola Papá! 👋'
const DEFAULT_PHRASES = [
  '¿Cómo estás?',
  'Te quiero mucho ❤️',
  '¿Necesitas algo?',
  'Vamos a comer',
  '¿Todo bien?',
  'Un momento por favor',
]

const isTheme = (v: unknown) => THEMES.includes(v as Theme)
const isBoolean = (v: unknown) => typeof v === 'boolean'
const MAX_RECENT = 6
const OPEN_KEY = 'papa.abrirEnSubtitulos'

type View = 'home' | 'message' | 'captions' | 'reply' | 'conversations' | 'settings'
const join = (...parts: string[]) => parts.filter(Boolean).join(' ')

export default function Home() {
  const [text, setText] = useState('')
  const [view, setView] = useState<View>('home')
  const [flipped, setFlipped] = useState(false)
  const [theme, setTheme] = useStored<Theme>('papa.contraste', 'claro', isTheme)
  const [phrases, setPhrases] = useStored<string[]>('papa.frases', DEFAULT_PHRASES, isTexts)
  const [recent, setRecent] = useStored<string[]>('papa.recientes', [], isTexts)
  const [names, setNames] = useStored<NameRule[]>('papa.nombres', [], isNameRules)
  const [openInCaptions, setOpenInCaptions] = useStored(OPEN_KEY, false, isBoolean)
  const fix = useMemo(() => nameFixer(names), [names])
  const dictated = useRef('')

  // Entrada directa: accesos del ícono (?modo=…) o el ajuste guardado en este teléfono.
  useEffect(() => {
    const mode = new URLSearchParams(location.search).get('modo')
    let always = false
    try {
      always = localStorage.getItem(OPEN_KEY) === 'true'
    } catch {
      // Sin almacenamiento: abre en la portada.
    }
    if (mode === 'responder') setView('reply')
    else if (mode === 'subtitulos' || always) setView('captions')
  }, [])

  const dictation = useSpeech({
    fix,
    onUpdate: ({ finals, interim }) => setText(join(dictated.current, ...finals, interim)),
    onCommit: (lines) => {
      dictated.current = join(dictated.current, ...lines)
      setText(dictated.current)
    },
  })

  const message = text.trim() || GREETING

  const toggleDictation = () => {
    if (dictation.listening) {
      dictation.stop()
    } else {
      dictated.current = text.trim()
      dictation.start()
    }
  }

  const write = (value: string) => {
    if (dictation.listening) dictation.cancel()
    setText(value)
  }

  const show = (next: View) => {
    dictation.cancel()
    setView(next)
  }

  const showMessage = () => {
    const shown = text.trim()
    if (shown && !phrases.includes(shown)) {
      setRecent([shown, ...recent.filter((m) => m !== shown)].slice(0, MAX_RECENT))
    }
    show('message')
  }

  const showPhrase = (phrase: string) => {
    write(phrase)
    show('message')
  }

  const goHome = () => setView('home')

  const controls: StageControls = {
    theme,
    flipped,
    onTheme: setTheme,
    onFlip: () => setFlipped(!flipped),
    onClose: goHome,
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Mensajes para Papá</h1>
          <button type="button" onClick={() => show('settings')}>
            <Icon name="settings" />
            Ajustes
          </button>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.show} aria-label="Mensaje">
          <button
            type="button"
            className={styles.preview}
            data-theme={theme}
            onClick={showMessage}
            aria-label={`Pantalla completa: ${message}`}
          >
            <FitText text={message} className={styles.previewText} />
            <span className={styles.previewHint}>
              <Icon name="expand" />
              Pantalla completa
            </span>
          </button>

          <div className={styles.composer}>
            <textarea
              value={text}
              onChange={(event) => write(event.target.value)}
              rows={2}
              placeholder="Escribe un mensaje…"
              aria-label="Mensaje para papá"
            />
            <div className={styles.composerButtons}>
              <button type="button" className={styles.dictate} data-on={dictation.listening} onClick={toggleDictation}>
                <Icon name={dictation.listening ? 'stop' : 'mic'} />
                {dictation.listening ? 'Terminar' : 'Dictar'}
              </button>
              <button type="button" className={styles.quiet} onClick={() => write('')} disabled={!text}>
                Limpiar
              </button>
            </div>
            <p className={styles.notice} role="status">
              {dictation.error}
            </p>
          </div>
        </section>

        <section className={styles.side}>
          <button type="button" className={styles.captions} onClick={() => show('captions')}>
            <Icon name="captions" />
            <span>
              <strong>Subtítulos en vivo</strong>
              Conversa y papá lee lo que dices
            </span>
          </button>

          <div className={styles.pair}>
            <button type="button" onClick={() => show('reply')}>
              <Icon name="voice" />
              Papá responde
            </button>
            <button type="button" onClick={() => show('conversations')}>
              <Icon name="history" />
              Conversaciones
            </button>
          </div>

          <Phrases
            title="Frases rápidas"
            phrases={phrases}
            originals={DEFAULT_PHRASES}
            onChange={setPhrases}
            onPick={showPhrase}
          />

          {recent.length > 0 && (
            <section className={styles.recent}>
              <div className={styles.recentHead}>
                <h2>Mensajes recientes</h2>
                <button type="button" className={styles.quiet} onClick={() => setRecent([])}>
                  Borrar
                </button>
              </div>
              <ul>
                {recent.map((past) => (
                  <li key={past}>
                    <button type="button" onClick={() => showPhrase(past)}>
                      {past}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </section>
      </main>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} Eduardo Proboste Furet | <a href="mailto:eduardo@termasllifen.cl">Contacto</a>
      </footer>

      {view === 'message' && <BigMessage message={message} {...controls} />}
      {view === 'captions' && <Captions fix={fix} {...controls} />}
      {view === 'reply' && <Reply onClose={goHome} />}
      {view === 'conversations' && <Conversations onClose={goHome} />}
      {view === 'settings' && (
        <Settings
          names={names}
          onNames={setNames}
          openInCaptions={openInCaptions}
          onOpenInCaptions={setOpenInCaptions}
          onClose={goHome}
        />
      )}
    </div>
  )
}
