import { useEffect, useState } from 'react'
import Icon from './Icon'
import Sheet from './Sheet'
import { Conversation, deleteConversation, formatDate, KEEP_DAYS, listConversations } from '../lib/conversations'
import styles from '../styles/Sheet.module.css'

export default function Conversations({ onClose }: { onClose: () => void }) {
  const [list, setList] = useState<Conversation[]>()
  const [confirming, setConfirming] = useState(0)
  const [notice, setNotice] = useState('')

  useEffect(() => setList(listConversations()), [])

  const share = async ({ id, lines }: Conversation) => {
    const text = `Conversación del ${formatDate(id)}\n\n${lines.join('\n')}`
    try {
      if (navigator.share) {
        await navigator.share({ text })
      } else {
        await navigator.clipboard.writeText(text)
        setNotice('Conversación copiada. Ya puedes pegarla donde quieras.')
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setNotice('No se pudo compartir la conversación.')
    }
  }

  const remove = (id: number) => {
    if (confirming !== id) {
      setConfirming(id)
      return
    }
    deleteConversation(id)
    setList(listConversations())
    setConfirming(0)
  }

  return (
    <Sheet title="Conversaciones" onClose={onClose}>
      <p className={styles.help}>Se guardan solo en este teléfono y se borran solas a los {KEEP_DAYS} días.</p>
      <p className={styles.saying} role="status">
        {notice}
      </p>
      {list?.length === 0 && (
        <p className={styles.empty}>Aún no hay conversaciones. Aparecerán aquí al usar los subtítulos en vivo.</p>
      )}
      <ul className={styles.list}>
        {list?.map((conversation) => (
          <li key={conversation.id}>
            <details>
              <summary>
                <strong>{formatDate(conversation.id)}</strong>
                <span className={styles.excerpt}>{conversation.lines[0]}</span>
              </summary>
              <div className={styles.transcript}>
                {conversation.lines.map((line, index) => (
                  <p key={index}>{line}</p>
                ))}
              </div>
              <div className={styles.row}>
                <button type="button" className={styles.secondary} onClick={() => share(conversation)}>
                  <Icon name="share" />
                  Compartir
                </button>
                <button type="button" className={styles.danger} onClick={() => remove(conversation.id)}>
                  <Icon name="trash" />
                  {confirming === conversation.id ? 'Toca para confirmar' : 'Borrar'}
                </button>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}
