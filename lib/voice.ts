import { useCallback, useEffect, useState } from 'react'

const PREFERRED = ['es-cl', 'es-419', 'es-us', 'es-mx', 'es-ar']
const FAILED = 'No se pudo decir en voz alta. Revisa que el teléfono tenga una voz en español instalada.'

function spanishVoice() {
  const voices = speechSynthesis.getVoices().filter((v) => /^es\b/i.test(v.lang))
  const code = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-')
  for (const lang of PREFERRED) {
    const match = voices.find((v) => code(v) === lang)
    if (match) return match
  }
  return voices[0]
}

/** Dice un texto con la voz del teléfono. */
export function useVoice() {
  const [speaking, setSpeaking] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.getVoices() // Chrome carga las voces recién al pedirlas.
    return () => speechSynthesis.cancel()
  }, [])

  const say = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) {
      setError(FAILED)
      return
    }
    speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    const voice = spanishVoice()
    if (voice) utterance.voice = voice
    utterance.lang = voice?.lang ?? 'es-CL'
    utterance.rate = 0.95
    const finish = () => setSpeaking((current) => (current === text ? '' : current))
    utterance.onend = finish
    utterance.onerror = ({ error: code }) => {
      finish()
      if (code !== 'canceled' && code !== 'interrupted') setError(FAILED)
    }
    setError('')
    setSpeaking(text)
    speechSynthesis.speak(utterance)
  }, [])

  return { speaking, error, say }
}
