import { useState, useEffect, useRef } from 'react'
import Head from 'next/head'
import styles from '../styles/Home.module.css'

// Definir la interfaz para SpeechRecognition
interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onstart: () => void;
  onend: () => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

export default function Home() {
  const [message, setMessage] = useState('¡Hola Papá! 👋')
  const [inputValue, setInputValue] = useState('')
  const [textSize, setTextSize] = useState(48)
  const [isRecording, setIsRecording] = useState(false)
  const [voiceStatus, setVoiceStatus] = useState('')
  const [voiceError, setVoiceError] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const presetMessages = [
    '¿Cómo estás?',
    'Te quiero mucho ❤️',
    '¿Necesitas algo?',
    'Vamos a comer',
    '¿Todo bien?',
    'Un momento por favor'
  ]

  useEffect(() => {
    setupSpeechRecognition()
  }, [])

  const setupSpeechRecognition = () => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      
      const recognition = recognitionRef.current
      recognition.lang = 'es-ES'
      recognition.continuous = true
      recognition.interimResults = true

      recognition.onstart = () => {
        setIsRecording(true)
        setVoiceStatus('Escuchando... Habla ahora')
        setVoiceError(false)
      }

      recognition.onend = () => {
        setIsRecording(false)
        setVoiceStatus('')
        setVoiceError(false)
      }

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = ''
        let interimTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' '
          } else {
            interimTranscript += transcript
          }
        }

        if (finalTranscript) {
          const newValue = inputValue + finalTranscript
          setInputValue(newValue)
          setMessage(newValue)
        } else if (interimTranscript) {
          setMessage(inputValue + interimTranscript)
        }
      }

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        let errorMessage = 'Error: '
        
        switch(event.error) {
          case 'no-speech':
            errorMessage += 'No se detectó voz'
            break
          case 'network':
            errorMessage += 'Error de conexión'
            break
          case 'not-allowed':
            errorMessage += 'Micrófono no permitido'
            break
          default:
            errorMessage += event.error
        }
        
        setVoiceStatus(errorMessage)
        setVoiceError(true)
        setIsRecording(false)

        setTimeout(() => {
          setVoiceStatus('')
          setVoiceError(false)
        }, 3000)
      }

      return true
    }
    return false
  }

  const toggleVoiceRecognition = () => {
    if (!recognitionRef.current) {
      if (!setupSpeechRecognition()) {
        setVoiceStatus('Tu navegador no soporta reconocimiento de voz')
        setVoiceError(true)
        setTimeout(() => {
          setVoiceStatus('')
          setVoiceError(false)
        }, 3000)
        return
      }
    }

    if (isRecording) {
      recognitionRef.current?.stop()
    } else {
      try {
        recognitionRef.current?.start()
      } catch (e) {
        setVoiceStatus('Error al iniciar el micrófono')
        setVoiceError(true)
        setTimeout(() => {
          setVoiceStatus('')
          setVoiceError(false)
        }, 3000)
      }
    }
  }

  const showMessage = () => {
    const trimmedMessage = inputValue.trim()
    if (trimmedMessage) {
      setMessage(trimmedMessage)
    }
  }

  const clearMessage = () => {
    setInputValue('')
    setMessage('¡Hola Papá! 👋')
    if (isRecording) {
      recognitionRef.current?.stop()
    }
  }

  const setPresetMessage = (presetMsg: string) => {
    setInputValue(presetMsg)
    setMessage(presetMsg)
  }

  const speakMessage = () => {
    // Vibración del dispositivo si está disponible
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([200, 100, 200])
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      showMessage()
    }
  }

  return (
    <>
      <Head>
        <title>Mensajes para Papá</title>
        <meta name="description" content="Aplicación para comunicarse con papá usando mensajes grandes" />
      </Head>

      <div className={styles.container}>
        <div className={styles.header}>
          <h1>💬 Mensajes para Papá</h1>
        </div>

        <div className={styles.mainContent}>
          <div className={styles.messageDisplay}>
            {isRecording && (
              <div className={styles.recordingIndicator}>
                <div className={styles.recordingDot}></div>
                <span>Escuchando...</span>
              </div>
            )}
            <div 
              className={styles.messageText}
              style={{ fontSize: `${textSize}px` }}
            >
              {message}
            </div>
          </div>

          <div className={styles.controls}>
            {voiceStatus && (
              <div className={`${styles.voiceStatus} ${voiceError ? styles.error : ''}`}>
                {voiceStatus}
              </div>
            )}

            <div className={styles.inputGroup}>
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Escribe aquí tu mensaje..."
                className={styles.messageInput}
                autoFocus
              />
            </div>

            <div className={styles.buttonGroup}>
              <button className={styles.btnPrimary} onClick={showMessage}>
                📝 Mostrar Mensaje
              </button>
              <button 
                className={`${styles.btnVoice} ${isRecording ? styles.recording : ''}`}
                onClick={toggleVoiceRecognition}
              >
                {isRecording ? '⏹️ Detener' : '🎤 Hablar'}
              </button>
              <button className={styles.btnSecondary} onClick={speakMessage}>
                🔊 Vibrar
              </button>
              <button className={styles.btnDanger} onClick={clearMessage}>
                🗑️ Limpiar
              </button>
            </div>

            <div className={styles.sizeControl}>
              <label htmlFor="textSize">Tamaño del texto:</label>
              <input
                type="range"
                id="textSize"
                min="20"
                max="100"
                value={textSize}
                onChange={(e) => setTextSize(parseInt(e.target.value))}
              />
              <span className={styles.sizeValue}>{textSize}</span>
            </div>

            <div className={styles.presetMessages}>
              <h3>Mensajes rápidos:</h3>
              <div className={styles.presetGrid}>
                {presetMessages.map((preset, index) => (
                  <button
                    key={index}
                    className={styles.presetBtn}
                    onClick={() => setPresetMessage(preset)}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          © {new Date().getFullYear()} Eduardo Proboste Furet | <a href="mailto:eduardo@termasllifen.cl">Contacto</a>
        </div>
      </div>
    </>
  )
} 