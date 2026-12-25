import { FormEvent, useState } from 'react'
import Icon from './Icon'
import Phrases from './Phrases'
import Sheet from './Sheet'
import { isTexts, useStored } from '../lib/hooks'
import { useVoice } from '../lib/voice'
import styles from '../styles/Sheet.module.css'

const REPLIES = [
  'Sí',
  'No',
  'Gracias',
  'Repítelo, por favor',
  'Más lento, por favor',
  'Tengo hambre',
  'Quiero descansar',
  'Me siento mal',
]

/** Papá toca o escribe y el teléfono lo dice en voz alta. */
export default function Reply({ onClose, onSaid }: { onClose: () => void; onSaid?: (text: string) => void }) {
  const [text, setText] = useState('')
  const [replies, setReplies] = useStored('papa.respuestas', REPLIES, isTexts)
  const { speaking, error, say } = useVoice()

  const answer = (reply: string) => {
    say(reply)
    onSaid?.(reply)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (text.trim()) answer(text.trim())
  }

  return (
    <Sheet title="Papá responde" onClose={onClose}>
      <form className={styles.speak} onSubmit={submit}>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={2}
          placeholder="Escribe lo que quieres decir…"
          aria-label="Lo que quieres decir"
        />
        <button type="submit" className={styles.primary} disabled={!text.trim()}>
          <Icon name="voice" />
          Decir en voz alta
        </button>
      </form>
      <p className={error ? styles.error : styles.saying} role="status">
        {error || (speaking && `Diciendo: ${speaking}`)}
      </p>
      <Phrases
        title="O toca una respuesta"
        phrases={replies}
        originals={REPLIES}
        onChange={setReplies}
        onPick={answer}
        large
      />
    </Sheet>
  )
}
