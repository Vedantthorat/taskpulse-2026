// ── Voice Controller ──
// Parses speech into task actions using Web Speech API

export const VOICE_INTENTS = {
  ADD_TASK: 'ADD_TASK',
  COMPLETE_TASK: 'COMPLETE_TASK',
  DELETE_TASK: 'DELETE_TASK',
  SHOW_SCORE: 'SHOW_SCORE',
  SHOW_STREAK: 'SHOW_STREAK',
  SET_ALARM: 'SET_ALARM',
  LIST_TASKS: 'LIST_TASKS',
  UNKNOWN: 'UNKNOWN',
}

/**
 * Parse a transcript into a structured intent + data
 */
export function parseVoiceCommand(transcript) {
  const text = transcript.toLowerCase().trim()

  // ADD TASK: "add task buy groceries", "new task stand up at 9am", "create task..."
  if (/^(add|new|create|set)\s+(task|todo|reminder)/.test(text)) {
    const match = text.match(/(?:add|new|create|set)\s+(?:task|todo|reminder)\s*:?\s*(.+)/i)
    if (match) {
      const raw = match[1]
      const timeMatch = raw.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i)
      let title = raw.replace(/\bat\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?/i, '').trim()
      let dueTime = null

      if (timeMatch) {
        let hours = parseInt(timeMatch[1])
        const mins = parseInt(timeMatch[2] || '0')
        const period = timeMatch[3]?.toLowerCase()
        if (period === 'pm' && hours < 12) hours += 12
        if (period === 'am' && hours === 12) hours = 0
        const d = new Date()
        d.setHours(hours, mins, 0, 0)
        dueTime = d.toISOString()
      }

      // Detect priority from keywords
      let priority = 'medium'
      if (/\b(urgent|critical|asap|important)\b/.test(title)) priority = 'critical'
      else if (/\b(high|priority)\b/.test(title)) priority = 'high'
      else if (/\b(low|minor|later)\b/.test(title)) priority = 'low'
      title = title.replace(/\b(urgent|critical|asap|important|high|low|minor|later|priority)\b/gi, '').trim()

      return { intent: VOICE_INTENTS.ADD_TASK, data: { title, dueTime, priority } }
    }
  }

  // COMPLETE TASK: "complete task groceries", "done with standup", "mark standup as done"
  if (/\b(complete|done|finish|check off|mark.+done)\b/.test(text)) {
    const match = text.match(/(?:complete|done with|finish|mark)\s+(?:task\s+)?(.+?)(?:\s+as\s+done)?$/i)
    const query = match?.[1]?.trim() || null
    return { intent: VOICE_INTENTS.COMPLETE_TASK, data: { query } }
  }

  // SCORE: "what's my score", "show points", "how many points"
  if (/\b(score|points|total|how many points)\b/.test(text)) {
    return { intent: VOICE_INTENTS.SHOW_SCORE, data: {} }
  }

  // STREAK: "what's my streak", "show streak", "how many days"
  if (/\b(streak|consecutive|days in a row)\b/.test(text)) {
    return { intent: VOICE_INTENTS.SHOW_STREAK, data: {} }
  }

  // LIST: "show my tasks", "list tasks", "what do I have today"
  if (/\b(list|show|what).+(task|todo|today)\b/.test(text)) {
    return { intent: VOICE_INTENTS.LIST_TASKS, data: {} }
  }

  // SET ALARM: "set alarm for standup at 9am"
  if (/\b(alarm|remind|reminder)\b/.test(text)) {
    const timeMatch = text.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i)
    const titleMatch = text.match(/(?:alarm|remind|reminder)\s+(?:for\s+)?(.+?)(?:\s+at|$)/i)
    return {
      intent: VOICE_INTENTS.SET_ALARM,
      data: {
        title: titleMatch?.[1] || 'Reminder',
        timeMatch: timeMatch?.[0] || null
      }
    }
  }

  return { intent: VOICE_INTENTS.UNKNOWN, data: { raw: transcript } }
}

/**
 * Find task by fuzzy title match
 */
export function findTaskByQuery(tasks, query) {
  if (!query) return null
  const q = query.toLowerCase()
  return tasks.find(t =>
    t.title.toLowerCase().includes(q) ||
    q.includes(t.title.toLowerCase().substring(0, 5))
  ) || null
}

/**
 * Create a SpeechRecognition instance
 */
export function createSpeechRecognition(onResult, onError, onEnd) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SpeechRecognition) {
    onError?.('Speech recognition not supported in this browser')
    return null
  }

  const recognition = new SpeechRecognition()
  recognition.continuous = false
  recognition.interimResults = true
  recognition.lang = 'en-US'
  recognition.maxAlternatives = 1

  recognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map(r => r[0].transcript)
      .join('')
    const isFinal = event.results[event.results.length - 1].isFinal
    onResult?.(transcript, isFinal)
  }

  recognition.onerror = (event) => onError?.(event.error)
  recognition.onend = () => onEnd?.()

  return recognition
}