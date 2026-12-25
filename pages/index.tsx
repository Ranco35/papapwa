import { FormEvent, useRef, useState } from 'react'
import BigMessage from '../components/BigMessage'
import Captions from '../components/Captions'
import FitText from '../components/FitText'
import Icon from '../components/Icon'
import { StageControls, THEMES, Theme } from '../components/Stage'
import { useStored } from '../lib/hooks'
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
const isPhrases = (v: unknown) => Array.isArray(v) && v.every((p) => typeof p === 'string')
const join = (...parts: string[]) => parts.filter(Boolean).join(' ')

export default function Home() {
  const [text, setText] = useState('')
  const [view, setView] = useState<'home' | 'message' | 'captions'>('home')
  const [editing, setEditing] = useState(false)
  const [newPhrase, setNewPhrase] = useState('')
  const [flipped, setFlipped] = useState(false)
  const [theme, setTheme] = useStored<Theme>('papa.contraste', 'claro', isTheme)
  const [phrases, setPhrases] = useStored<string[]>('papa.frases', DEFAULT_PHRASES, isPhrases)
  const dictated = useRef('')

  const dictation = useSpeech({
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

  const show = (next: 'message' | 'captions') => {
    dictation.cancel()
    setView(next)
  }

  const showPhrase = (phrase: string) => {
    write(phrase)
    show('message')
  }

  const addPhrase = (event: FormEvent) => {
    event.preventDefault()
    const phrase = newPhrase.trim()
    if (phrase && !phrases.includes(phrase)) setPhrases([...phrases, phrase])
    setNewPhrase('')
  }

  const controls: StageControls = {
    theme,
    flipped,
    onTheme: setTheme,
    onFlip: () => setFlipped(!flipped),
    onClose: () => setView('home'),
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Mensajes para Papá</h1>
      </header>

      <main className={styles.main}>
        <section className={styles.show} aria-label="Mensaje">
          <button
            type="button"
            className={styles.preview}
            data-theme={theme}
            onClick={() => show('message')}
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
              <button
                type="button"
                className={styles.dictate}
                data-on={dictation.listening}
                onClick={toggleDictation}
              >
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

          <div className={styles.phrasesHead}>
            <h2>Frases rápidas</h2>
            <button type="button" className={styles.quiet} onClick={() => setEditing(!editing)}>
              {editing ? 'Listo' : 'Editar'}
            </button>
          </div>

          <ul className={styles.phrases}>
            {phrases.map((phrase) => (
              <li key={phrase}>
                {editing ? (
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={`Quitar «${phrase}»`}
                    onClick={() => setPhrases(phrases.filter((p) => p !== phrase))}
                  >
                    <span>{phrase}</span>
                    <Icon name="close" />
                  </button>
                ) : (
                  <button type="button" onClick={() => showPhrase(phrase)}>
                    {phrase}
                  </button>
                )}
              </li>
            ))}
          </ul>

          {editing && (
            <form className={styles.add} onSubmit={addPhrase}>
              <input
                value={newPhrase}
                onChange={(event) => setNewPhrase(event.target.value)}
                placeholder="Nueva frase"
                aria-label="Nueva frase"
                maxLength={120}
              />
              <button type="submit" disabled={!newPhrase.trim()}>
                Agregar
              </button>
            </form>
          )}
          {!phrases.length && (
            <button type="button" className={styles.quiet} onClick={() => setPhrases(DEFAULT_PHRASES)}>
              Recuperar las frases originales
            </button>
          )}
        </section>
      </main>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} Eduardo Proboste Furet | <a href="mailto:eduardo@termasllifen.cl">Contacto</a>
      </footer>

      {view === 'message' && <BigMessage message={message} {...controls} />}
      {view === 'captions' && <Captions {...controls} />}
    </div>
  )
}
