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
  const [transcription, setTranscription] = useState<string[]>([])
  const [liveCaptions, setLiveCaptions] = useState(false)
  const [liveTranscription, setLiveTranscription] = useState<string[]>([])
  const [liveFontSize, setLiveFontSize] = useState(22)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const transcriptionRef = useRef<HTMLDivElement>(null)
  const liveRecognitionRef = useRef<SpeechRecognition | null>(null)
  const liveTranscriptionRef = useRef<HTMLDivElement>(null)
  const liveRecognitionActive = useRef(false)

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
        setTranscription([])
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
          
          // Agregar la transcripción final a la lista
          setTranscription(prev => {
            const newTranscription = [...prev, finalTranscript.trim()]
            // Mantener solo las últimas 5 líneas
            return newTranscription.slice(-5)
          })
        } else if (interimTranscript) {
          setMessage(inputValue + interimTranscript)
        }

        // Scroll automático al final de la transcripción
        if (transcriptionRef.current) {
          transcriptionRef.current.scrollTop = transcriptionRef.current.scrollHeight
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

  // Subtítulos en vivo
  const toggleLiveCaptions = () => {
    if (!liveCaptions) {
      // Iniciar subtítulos en vivo
      if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
        liveRecognitionRef.current = new SpeechRecognition()
        const recognition = liveRecognitionRef.current
        recognition.lang = 'es-ES'
        recognition.continuous = true
        recognition.interimResults = true
        setLiveTranscription([])
        liveRecognitionActive.current = true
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
            setLiveTranscription(prev => {
              const newTranscription = [...prev, finalTranscript.trim()]
              return newTranscription.slice(-5)
            })
          } else if (interimTranscript) {
            setLiveTranscription(prev => {
              const newTranscription = [...prev.slice(0, -1), interimTranscript]
              return newTranscription.slice(-5)
            })
          }
          if (liveTranscriptionRef.current) {
            liveTranscriptionRef.current.scrollTop = liveTranscriptionRef.current.scrollHeight
          }
        }
        recognition.onerror = () => {}
        recognition.onend = () => {
          if (liveRecognitionActive.current) {
            // Reiniciar automáticamente si sigue activo
            recognition.start()
          } else {
            setLiveCaptions(false)
          }
        }
        recognition.start()
        setLiveCaptions(true)
      }
    } else {
      // Detener subtítulos en vivo
      liveRecognitionActive.current = false
      liveRecognitionRef.current?.stop()
      setLiveCaptions(false)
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
            {isRecording && (
              <div className={styles.transcriptionContainer} ref={transcriptionRef}>
                {transcription.map((text, index) => (
                  <div key={index} className={styles.transcriptionLine}>
                    {text}
                  </div>
                ))}
              </div>
            )}
            {liveCaptions && (
              <div className={styles.liveTranscriptionContainer} ref={liveTranscriptionRef} style={{ fontSize: `${liveFontSize}px` }}>
                <div className={styles.liveFontSizeControl}>
                  <label htmlFor="liveFontSize">Tamaño de subtítulo:</label>
                  <input
                    type="range"
                    id="liveFontSize"
                    min="14"
                    max="48"
                    value={liveFontSize}
                    onChange={e => setLiveFontSize(Number(e.target.value))}
                  />
                  <span>{liveFontSize}</span>
                </div>
                {liveTranscription.map((text, index) => (
                  <div key={index} className={styles.transcriptionLine}>
                    {text}
                  </div>
                ))}
              </div>
            )}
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
              <button className={styles.btnLive} onClick={toggleLiveCaptions}>
                {liveCaptions ? '⏹️ Detener Subtítulos' : '📝 Subtítulos en vivo'}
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