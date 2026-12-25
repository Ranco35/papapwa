import { FormEvent, useState } from 'react'
import Icon from './Icon'
import styles from '../styles/Phrases.module.css'

interface Props {
  title: string
  phrases: string[]
  originals: string[]
  onChange: (phrases: string[]) => void
  onPick: (phrase: string) => void
  large?: boolean
}

/** Botones de frases que se pueden agregar y quitar. */
export default function Phrases({ title, phrases, originals, onChange, onPick, large }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')

  const add = (event: FormEvent) => {
    event.preventDefault()
    const phrase = draft.trim()
    if (phrase && !phrases.includes(phrase)) onChange([...phrases, phrase])
    setDraft('')
  }

  return (
    <section className={styles.section} data-large={large}>
      <div className={styles.head}>
        <h2>{title}</h2>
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
                onClick={() => onChange(phrases.filter((p) => p !== phrase))}
              >
                <span>{phrase}</span>
                <Icon name="close" />
              </button>
            ) : (
              <button type="button" onClick={() => onPick(phrase)}>
                {phrase}
              </button>
            )}
          </li>
        ))}
      </ul>

      {editing && (
        <form className={styles.add} onSubmit={add}>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Nueva frase"
            aria-label="Nueva frase"
            maxLength={120}
          />
          <button type="submit" disabled={!draft.trim()}>
            Agregar
          </button>
        </form>
      )}
      {!phrases.length && (
        <button type="button" className={styles.quiet} onClick={() => onChange(originals)}>
          Recuperar las frases originales
        </button>
      )}
    </section>
  )
}
