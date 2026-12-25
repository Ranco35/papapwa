import { useCallback, useEffect, useState } from 'react'

export const isTexts = (v: unknown) => Array.isArray(v) && v.every((t) => typeof t === 'string')

/** Estado guardado en el teléfono. Parte con el valor inicial y luego lee lo guardado. */
export function useStored<T>(key: string, initial: T, isValid: (value: unknown) => boolean) {
  const [value, setValue] = useState<T>(initial)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
      if (saved !== null && isValid(saved)) setValue(saved)
    } catch {
      // Sin almacenamiento o dato dañado: se usa el valor inicial.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const save = useCallback(
    (next: T) => {
      setValue(next)
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        // Modo privado o sin espacio: vale solo para esta sesión.
      }
    },
    [key]
  )

  return [value, save] as const
}

/** Mantiene la pantalla encendida mientras el componente esté montado. */
export function useWakeLock() {
  useEffect(() => {
    if (!('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | undefined
    let done = false
    const request = async () => {
      if (document.hidden) return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (done) next.release()
        else lock = next
      } catch {
        // Batería baja u otra restricción: la app sigue funcionando igual.
      }
    }
    request()
    document.addEventListener('visibilitychange', request)
    return () => {
      done = true
      document.removeEventListener('visibilitychange', request)
      lock?.release()
    }
  }, [])
}
