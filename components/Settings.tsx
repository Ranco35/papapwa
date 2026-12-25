import { FormEvent, useState } from 'react'
import Icon from './Icon'
import Sheet from './Sheet'
import { NameRule, soundKey } from '../lib/names'
import styles from '../styles/Sheet.module.css'

interface Props {
  names: NameRule[]
  onNames: (names: NameRule[]) => void
  openInCaptions: boolean
  onOpenInCaptions: (value: boolean) => void
  onClose: () => void
}

export default function Settings({ names, onNames, openInCaptions, onOpenInCaptions, onClose }: Props) {
  const [name, setName] = useState('')
  const [heard, setHeard] = useState('')

  const add = (event: FormEvent) => {
    event.preventDefault()
    const rule = { name: name.trim(), heard: heard.trim() }
    if (!soundKey(rule.name)) return
    const same = (r: NameRule) => r.name === rule.name && soundKey(r.heard) === soundKey(rule.heard)
    if (!names.some(same)) onNames([...names, rule])
    setName('')
    setHeard('')
  }

  return (
    <Sheet title="Ajustes" onClose={onClose}>
      <label className={styles.toggle}>
        <input type="checkbox" checked={openInCaptions} onChange={(event) => onOpenInCaptions(event.target.checked)} />
        <span>
          <strong>Abrir directo en subtítulos</strong>
          Útil en el teléfono de papá: la app parte escuchando.
        </span>
      </label>

      <section className={styles.names}>
        <h2>Nombres y lugares</h2>
        <p className={styles.help}>
          La app los escribirá bien en los subtítulos y el dictado. Si el teléfono entiende otra cosa, anótala también.
        </p>
        <form className={styles.nameForm} onSubmit={add}>
          <label>
            Se escribe
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Llifén" maxLength={40} />
          </label>
          <label>
            El teléfono entiende (opcional)
            <input value={heard} onChange={(event) => setHeard(event.target.value)} placeholder="chile fan" maxLength={40} />
          </label>
          <button type="submit" className={styles.primary} disabled={!name.trim()}>
            Agregar nombre
          </button>
        </form>
        <ul className={styles.nameList}>
          {names.map((rule, index) => (
            <li key={`${rule.name}|${rule.heard}`}>
              <span>
                <strong>{rule.name}</strong>
                {rule.heard && ` en vez de «${rule.heard}»`}
              </span>
              <button
                type="button"
                aria-label={`Quitar ${rule.name}`}
                onClick={() => onNames(names.filter((_, i) => i !== index))}
              >
                <Icon name="close" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </Sheet>
  )
}
