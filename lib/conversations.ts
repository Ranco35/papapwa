export interface Conversation {
  /** Hora de inicio en milisegundos; también la identifica. */
  id: number
  lines: string[]
}

const KEY = 'papa.conversaciones'
const DAY = 24 * 60 * 60 * 1000
export const KEEP_DAYS = 7
const MAX_SAVED = 30

function write(list: Conversation[]) {
  // Si no hay espacio, suelta las más antiguas hasta que quepa.
  for (let count = list.length; count >= 0; count--) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list.slice(0, count)))
      return
    } catch {
      // Prueba con una menos.
    }
  }
}

/** Conversaciones guardadas en este teléfono, de la más nueva a la más antigua. */
export function listConversations(): Conversation[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter((c) => Array.isArray(c?.lines) && c.id > Date.now() - KEEP_DAYS * DAY)
  } catch {
    return []
  }
}

export function saveConversation(conversation: Conversation) {
  if (!conversation.lines.length) return
  const others = listConversations().filter((c) => c.id !== conversation.id)
  write([conversation, ...others].sort((a, b) => b.id - a.id).slice(0, MAX_SAVED))
}

export function deleteConversation(id: number) {
  write(listConversations().filter((c) => c.id !== id))
}

export function formatDate(id: number) {
  return new Intl.DateTimeFormat('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(id)
}
