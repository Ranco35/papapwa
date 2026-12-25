import { ReactNode, useEffect, useId, useRef } from 'react'
import Icon from './Icon'
import styles from '../styles/Sheet.module.css'

/** Ventana de la app para listas y ajustes. */
export default function Sheet({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog ref={ref} className={styles.sheet} aria-labelledby={titleId} onClose={onClose}>
      <header className={styles.head}>
        <h1 id={titleId}>{title}</h1>
        <button type="button" onClick={() => ref.current?.close()}>
          <Icon name="close" />
          Cerrar
        </button>
      </header>
      <div className={styles.body}>{children}</div>
    </dialog>
  )
}
