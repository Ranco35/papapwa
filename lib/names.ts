export interface NameRule {
  /** Cómo debe quedar escrito. */
  name: string
  /** Cómo lo entiende mal el teléfono (opcional). */
  heard: string
}

export const isNameRules = (v: unknown) =>
  Array.isArray(v) && v.every((r) => typeof r?.name === 'string' && typeof r?.heard === 'string')

const MAX_WORDS = 4

/** Reduce un texto a cómo suena en Chile: "Llifén", "yifen" y "yi fen" dan lo mismo. */
export function soundKey(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/n\u0303/g, 'ñ')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zñ0-9]/g, '')
    .replace(/ch/g, '#')
    .replace(/ph/g, 'f')
    .replace(/h/g, '')
    .replace(/ll/g, 'y')
    .replace(/v/g, 'b')
    .replace(/qu(?=[ei])/g, 'k')
    .replace(/z|c(?=[ei])/g, 's')
    .replace(/[cq]/g, 'k')
    .replace(/g(?=[ei])/g, 'j')
    .replace(/y$/, 'i')
    .replace(/(.)\1+/g, '$1')
}

/** Devuelve una función que corrige los nombres de la lista dentro de un texto. */
export function nameFixer(rules: NameRule[]) {
  const names = new Map<string, string>()
  for (const { name, heard } of rules) {
    for (const source of [heard, name]) {
      const key = soundKey(source)
      if (key.length >= 2) names.set(key, name)
    }
  }
  if (!names.size) return (text: string) => text

  return (text: string) => {
    const words = text.split(' ')
    const out: string[] = []
    for (let i = 0; i < words.length; ) {
      let used = 0
      for (let count = Math.min(MAX_WORDS, words.length - i); count > 0; count--) {
        const chunk = words.slice(i, i + count).join(' ')
        const name = names.get(soundKey(chunk))
        if (!name) continue
        const before = chunk.match(/^[¿¡"(]*/)![0]
        const after = chunk.match(/[.,;:!?")]*$/)![0]
        out.push(before + name + after)
        used = count
        break
      }
      if (!used) out.push(words[i])
      i += used || 1
    }
    return out.join(' ')
  }
}
