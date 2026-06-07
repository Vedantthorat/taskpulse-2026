import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, Circle, Trash2, Clock, Flag, ChevronDown, ChevronUp, Zap, RotateCcw } from 'lucide-react'
import { useApp } from '../../store/AppContext.jsx'
import { getTimeBonus } from '../../engine/scoring.js'
import { format } from 'date-fns'

const PRIORITY_STYLES = {
  low:      { color: '#06b6d4', bg: 'rgba(6,182,212,0.1)',  label: 'Low' },
  medium:   { color: '#7c3aed', bg: 'rgba(124,58,237,0.1)', label: 'Medium' },
  high:     { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'High' },
  critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  label: 'Critical' },
}

const CATEGORY_ICONS = {
  'coding': '💻', 'tech support Q': '🛠️', 'CN': '🌐', 'OS': '🖥️', 'DBMS': '🗄️', 'OOps': '🔄',
  'Python': '🐍', 'AI': '🤖', 'ML': '🧠', 'DS': '📊', 'Communication': '💬', 'interview prep': '🎯'
}

export default function TaskCard({ task }) {
  const { completeTask, uncompleteTask, removeTask } = useApp()
  const [expanded, setExpanded] = useState(false)
  const [completing, setCompleting] = useState(false)

  const pStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium
  const isOverdue = task.dueTime && !task.completed && new Date(task.dueTime) < new Date()

  const timeBonus = task.completed && task.completedAt
    ? getTimeBonus(task.completedAt)
    : null

  const handleComplete = async () => {
    if (completing) return
    setCompleting(true)
    if (task.completed) {
      await uncompleteTask(task.id)
    } else {
      await completeTask(task.id)
    }
    setCompleting(false)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -20, scale: 0.95 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      style={{
        background: task.completed ? 'var(--card-bg-subtle)' : 'var(--card-bg)',
        border: `1px solid ${task.completed ? 'var(--card-border)' : isOverdue ? 'rgba(239,68,68,0.4)' : 'var(--card-border)'}`,
        borderRadius: 16,
        padding: '14px 16px',
        marginBottom: 8,
        cursor: 'default',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Priority indicator bar */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
        background: task.completed ? 'var(--text-muted)' : pStyle.color,
        borderRadius: '16px 0 0 16px',
        opacity: task.completed ? 0.3 : 1,
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        {/* Checkbox */}
        <button
          onClick={handleComplete}
          title={task.completed ? 'Mark as incomplete' : 'Complete task'}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: 0, flexShrink: 0, marginTop: 2,
            color: task.completed ? '#10b981' : '#5a5a7a',
            transition: 'transform 0.2s, color 0.2s',
            position: 'relative',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.2)' }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}
        >
          {completing ? (
            <div style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid #7c3aed', borderTopColor: 'transparent', animation: 'spin 0.6s linear infinite' }} />
          ) : task.completed ? (
            <div style={{ position: 'relative' }}>
              <CheckCircle2 size={20} />
              <RotateCcw size={10} style={{ position: 'absolute', bottom: -4, right: -4, color: '#5a5a7a', background: '#0a0a0f', borderRadius: 99, padding: 1 }} />
            </div>
          ) : (
            <Circle size={20} />
          )}
        </button>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{
              fontSize: 15,
              fontWeight: 500,
              color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)',
              textDecoration: task.completed ? 'line-through' : 'none',
              transition: 'all 0.3s',
            }}>
              {CATEGORY_ICONS[task.category] || '📌'} {task.title}
            </span>

            {/* Priority badge */}
            <span style={{
              fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 99,
              background: pStyle.bg, color: pStyle.color, textTransform: 'uppercase', letterSpacing: '0.05em',
              opacity: task.completed ? 0.5 : 1,
            }}>
              {pStyle.label}
            </span>

            {/* Time bonus badge */}
            {task.completed && timeBonus && (
              <span style={{
                fontSize: 10, padding: '2px 8px', borderRadius: 99,
                background: 'rgba(16,185,129,0.1)', color: '#10b981',
                display: 'flex', alignItems: 'center', gap: 3,
              }}>
                <Zap size={10} /> {timeBonus.label}
              </span>
            )}

            {/* Overdue badge */}
            {isOverdue && (
              <span style={{
                fontSize: 10, padding: '2px 8px', borderRadius: 99,
                background: 'rgba(239,68,68,0.15)', color: '#f87171',
              }}>
                Overdue
              </span>
            )}
          </div>

          {/* Meta row */}
          <div style={{ display: 'flex', gap: 12, marginTop: 6, flexWrap: 'wrap' }}>
            {task.dueTime && (
              <span style={{ fontSize: 12, color: isOverdue ? '#f87171' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Clock size={11} />
                {format(new Date(task.dueTime), 'h:mm a')}
              </span>
            )}
            {task.completed && task.completedAt && (
              <span style={{ fontSize: 12, color: '#10b981', display: 'flex', alignItems: 'center', gap: 4 }}>
                <CheckCircle2 size={11} />
                Done at {format(new Date(task.completedAt), 'h:mm a')}
              </span>
            )}
            {task.notes && (
              <button onClick={() => setExpanded(e => !e)} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3, padding: 0,
              }}>
                {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                Notes
              </button>
            )}
          </div>

          {/* Notes expansion */}
          <AnimatePresence>
            {expanded && task.notes && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{
                  marginTop: 8, padding: '8px 12px',
                  background: 'rgba(255,255,255,0.03)', borderRadius: 8,
                  fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5,
                }}>
                  {task.notes}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Delete button */}
        <button
          onClick={() => removeTask(task.id)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: 4,
            color: 'var(--text-muted)', borderRadius: 6, flexShrink: 0,
            transition: 'color 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </motion.div>
  )
}