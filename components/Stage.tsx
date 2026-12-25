import { ReactNode, useEffect, useRef } from 'react'
import Icon from './Icon'
import styles from '../styles/Stage.module.css'

export const THEMES = ['claro', 'oscuro', 'amarillo'] as const
export type Theme = (typeof THEMES)[number]

export interface StageControls {
  theme: Theme
  flipped: boolean
  onTheme: (theme: Theme) => void
  onFlip: () => void
  onClose: () => void
}

interface Props extends StageControls {
  label: string
  actions: ReactNode
  tools?: ReactNode
  children: ReactNode
}

/** Pantalla completa para que papá lea. "Girar" da vuelta solo el texto: los botones quedan hacia quien habla. */
export default function Stage(props: Props) {
  const { label, theme, flipped, onTheme, onFlip, onClose, actions, tools, children } = props
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const nextTheme = () => onTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length])

  return (
    <dialog ref={ref} className={styles.stage} data-theme={theme} aria-label={label} onClose={onClose}>
      <div className={`${styles.reading} ${flipped ? styles.flipped : ''}`}>{children}</div>
      <div className={styles.bar}>
        <div className={styles.tools}>
          {tools}
          <button type="button" onClick={nextTheme}>
            <Icon name="contrast" />
            Contraste
          </button>
          <button type="button" onClick={onFlip} aria-pressed={flipped}>
            <Icon name="flip" />
            Girar
          </button>
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={() => ref.current?.close()}>
            <Icon name="close" />
            Cerrar
          </button>
          {actions}
        </div>
      </div>
    </dialog>
  )
}
