import { useState } from 'react'
import FitText from './FitText'
import Icon from './Icon'
import Stage, { StageControls } from './Stage'
import { useWakeLock } from '../lib/hooks'
import styles from '../styles/Stage.module.css'

export default function BigMessage({ message, ...controls }: StageControls & { message: string }) {
  const [alerts, setAlerts] = useState(0)
  useWakeLock()

  const callAttention = () => {
    navigator.vibrate?.([300, 150, 300])
    setAlerts((n) => n + 1)
  }

  return (
    <Stage
      {...controls}
      label="Mensaje en pantalla completa"
      actions={
        <button type="button" className={styles.main} onClick={callAttention}>
          <Icon name="bell" />
          Llamar su atención
        </button>
      }
    >
      {alerts > 0 && <div key={alerts} className={styles.flash} aria-hidden="true" />}
      <FitText text={message} className={styles.message} />
    </Stage>
  )
}
