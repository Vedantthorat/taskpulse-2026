import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, X } from 'lucide-react'
import { useApp } from '../../store/AppContext.jsx'
import { createSpeechRecognition, parseVoiceCommand, findTaskByQuery, VOICE_INTENTS } from './voice.js'

export default function VoiceButton() {
  const { tasks, totalPoints, streak, addTask, completeTask, addToast } = useApp()
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [result, setResult] = useState(null)
  const recognitionRef = useRef(null)

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    recognitionRef.current = null
    setListening(false)
  }, [])

  const startListening = useCallback(() => {
    if (listening) { stopListening(); return }

    setTranscript('')
    setResult(null)

    const rec = createSpeechRecognition(
      (text, isFinal) => {
        setTranscript(text)
        if (isFinal) {
          handleVoiceCommand(text)
        }
      },
      (err) => {
        addToast({ type: 'error', message: `Voice error: ${err}` })
        setListening(false)
      },
      () => setListening(false)
    )

    if (!rec) {
      addToast({ type: 'error', message: 'Voice not supported in this browser' })
      return
    }

    recognitionRef.current = rec
    rec.start()
    setListening(true)
  }, [listening, tasks, totalPoints, streak])

  const handleVoiceCommand = async (text) => {
    const { intent, data } = parseVoiceCommand(text)

    let message = ''
    switch (intent) {
      case VOICE_INTENTS.ADD_TASK:
        if (data.title) {
          await addTask({ title: data.title, priority: data.priority, dueTime: data.dueTime })
          message = `✅ Task added: "${data.title}"`
        }
        break

      case VOICE_INTENTS.COMPLETE_TASK:
        const found = findTaskByQuery(tasks.filter(t => !t.completed), data.query)
        if (found) {
          await completeTask(found.id)
          message = `🎉 Completed: "${found.title}"`
        } else {
          message = `❓ Couldn't find task: "${data.query}"`
        }
        break

      case VOICE_INTENTS.SHOW_SCORE:
        message = `⚡ Your score: ${totalPoints.toLocaleString()} points`
        break

      case VOICE_INTENTS.SHOW_STREAK:
        message = `🔥 Current streak: ${streak} day${streak !== 1 ? 's' : ''}`
        break

      case VOICE_INTENTS.LIST_TASKS:
        const pending = tasks.filter(t => !t.completed)
        message = pending.length > 0
          ? `📋 You have ${pending.length} pending tasks`
          : '🎉 All tasks completed!'
        break

      case VOICE_INTENTS.UNKNOWN:
        message = `🤔 Didn't understand: "${text}"`
        break

      default:
        message = `❓ Command recognized but not handled`
    }

    setResult({ text: message, intent })
    addToast({ type: intent === VOICE_INTENTS.UNKNOWN ? 'error' : 'success', message })
    setTimeout(() => setResult(null), 4000)
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Transcript popup */}
      <AnimatePresence>
        {(transcript || result) && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            style={{
              position: 'absolute', bottom: '110%', right: 0,
              background: 'var(--tooltip-bg)', border: '1px solid var(--card-border-strong)',
              borderRadius: 12, padding: '10px 14px',
              fontSize: 13, color: 'var(--text-primary)',
              whiteSpace: 'nowrap', maxWidth: 280,
              boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
            }}
          >
            {result ? result.text : (
              <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                {transcript || 'Listening...'}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mic button */}
      <motion.button
        onClick={startListening}
        whileTap={{ scale: 0.92 }}
        style={{
          width: 44, height: 44, borderRadius: 12,
          background: listening ? 'rgba(239,68,68,0.2)' : 'var(--card-bg)',
          border: `1px solid ${listening ? 'rgba(239,68,68,0.6)' : 'var(--card-border)'}`,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative', overflow: 'visible',
          transition: 'all 0.2s',
        }}
      >
        {/* Pulse rings when listening */}
        {listening && (
          <>
            {[1, 2].map(i => (
              <motion.div
                key={i}
                style={{
                  position: 'absolute', inset: -4 * i,
                  borderRadius: '50%', border: '1px solid rgba(239,68,68,0.4)',
                  pointerEvents: 'none',
                }}
                animate={{ scale: [1, 1.5 + i * 0.2], opacity: [0.6, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
              />
            ))}
          </>
        )}

        {listening ? (
          <MicOff size={18} color="#f87171" />
        ) : (
          <Mic size={18} color="var(--text-secondary)" />
        )}
      </motion.button>

      {/* Voice command hints */}
      {listening && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            position: 'absolute', bottom: '110%', right: 0,
            width: 260, background: 'var(--bg-surface)',
            border: '1px solid var(--card-border)',
            borderRadius: 12, padding: 12,
            fontSize: 11, color: 'var(--text-muted)',
          }}
        >
          <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>Voice Commands:</div>
          {[
            '"Add task buy groceries at 6pm"',
            '"Complete task standup"',
            '"What\'s my score?"',
            '"Show my streak"',
          ].map(hint => (
            <div key={hint} style={{ padding: '3px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', color: 'var(--purple-300)' }}>
              {hint}
            </div>
          ))}
        </motion.div>
      )}
    </div>
  )
}