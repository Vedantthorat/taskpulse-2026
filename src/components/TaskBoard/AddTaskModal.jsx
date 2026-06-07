import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Clock, Flag, FileText, Tag, Plus } from 'lucide-react'
import { useApp } from '../../store/AppContext.jsx'

const PRIORITIES = ['low', 'medium', 'high', 'critical']
const CATEGORIES = ['coding', 'tech support Q', 'CN', 'OS', 'DBMS', 'OOps', 'Python', 'AI', 'ML', 'DS', 'Communication', 'interview prep']
const CATEGORY_ICONS = { 'coding': '💻', 'tech support Q': '🛠️', 'CN': '🌐', 'OS': '🖥️', 'DBMS': '🗄️', 'OOps': '🔄', 'Python': '🐍', 'AI': '🤖', 'ML': '🧠', 'DS': '📊', 'Communication': '💬', 'interview prep': '🎯' }

export default function AddTaskModal({ onClose, prefill }) {
  const { addTask } = useApp()
  const [form, setForm] = useState({
    title: prefill?.title || '',
    priority: prefill?.priority || 'medium',
    category: 'coding',
    notes: '',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: prefill?.dueTime ? new Date(prefill.dueTime).toTimeString().slice(0, 5) : '',
  })
  const [saving, setSaving] = useState(false)

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const [titleError, setTitleError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const title = form.title.trim()
    if (!title) return
    if (title.length > 200) {
      setTitleError('Title is too long (max 200 characters)')
      return
    }
    setTitleError(null)
    setSaving(true)
    const dueTime = form.dueTime && form.dueDate
      ? new Date(`${form.dueDate}T${form.dueTime}`).toISOString()
      : null
    try {
      await addTask({ ...form, dueTime })
      onClose()
    } catch {
      setSaving(false)
    }
  }

  const backdrop = {
    initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }
  }
  const modal = {
    initial: { opacity: 0, scale: 0.9, y: 20 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.9, y: 20 },
    transition: { type: 'spring', stiffness: 300, damping: 30 }
  }

  const inputStyle = {
    width: '100%',
    background: 'var(--input-bg)',
    border: '1px solid var(--card-border-strong)',
    borderRadius: 10,
    padding: '10px 14px',
    color: 'var(--text-primary)',
    fontFamily: 'Space Grotesk, sans-serif',
    fontSize: 14,
    outline: 'none',
    transition: 'border-color 0.2s',
  }

  const labelStyle = {
    fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)',
    textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6, display: 'block',
  }

  return (
    <AnimatePresence>
      <motion.div
        {...backdrop}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)', zIndex: 100,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        }}
        onClick={onClose}
      >
        <motion.div
          {...modal}
          onClick={e => e.stopPropagation()}
          style={{
            background: 'var(--modal-bg)',
            border: '1px solid rgba(124,58,237,0.4)',
            borderRadius: 20,
            padding: 28,
            width: '100%',
            maxWidth: 480,
            boxShadow: '0 24px 80px rgba(0,0,0,0.6), 0 0 60px rgba(124,58,237,0.15)',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
                New Task
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                Earlier you complete = more points ⚡
              </p>
            </div>
            <button onClick={onClose} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--text-muted)', padding: 6, borderRadius: 8,
              transition: 'color 0.2s',
            }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Title */}
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Task Title *</label>
              <input
                autoFocus
                style={inputStyle}
                value={form.title}
                onChange={e => set('title', e.target.value)}
                placeholder="What needs to be done?"
                onFocus={e => e.target.style.borderColor = 'var(--purple-400)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                required
              />
              {titleError && (
                <div style={{ fontSize: 11, color: '#f87171', marginTop: 4 }}>{titleError}</div>
              )}
            </div>

            {/* Priority */}
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}><Flag size={11} style={{ display: 'inline', marginRight: 4 }} />Priority</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {PRIORITIES.map(p => {
                  const colors = { low: '#06b6d4', medium: '#7c3aed', high: '#f59e0b', critical: '#ef4444' }
                  const selected = form.priority === p
                  return (
                    <button
                      key={p} type="button"
                      onClick={() => set('priority', p)}
                      style={{
                        flex: 1, padding: '8px 4px',
                        background: selected ? `${colors[p]}22` : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${selected ? colors[p] : 'rgba(255,255,255,0.08)'}`,
                        borderRadius: 8, cursor: 'pointer',
                        color: selected ? colors[p] : 'var(--text-muted)',
                        fontSize: 12, fontWeight: selected ? 600 : 400,
                        fontFamily: 'inherit',
                        textTransform: 'capitalize',
                        transition: 'all 0.2s',
                      }}
                    >
                      {p}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Category */}
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}><Tag size={11} style={{ display: 'inline', marginRight: 4 }} />Category</label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {CATEGORIES.map(c => (
                  <button
                    key={c} type="button"
                    onClick={() => set('category', c)}
                    style={{
                      padding: '6px 12px',
                      background: form.category === c ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${form.category === c ? 'rgba(124,58,237,0.6)' : 'rgba(255,255,255,0.08)'}`,
                      borderRadius: 8, cursor: 'pointer',
                      color: form.category === c ? 'var(--purple-300)' : 'var(--text-muted)',
                      fontSize: 12, fontFamily: 'inherit',
                      textTransform: 'capitalize',
                      transition: 'all 0.2s',
                    }}
                  >
                    {CATEGORY_ICONS[c]} {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Due time */}
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}><Clock size={11} style={{ display: 'inline', marginRight: 4 }} />Due Time (optional)</label>
              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  type="date"
                  style={{ ...inputStyle, flex: 1 }}
                  value={form.dueDate}
                  onChange={e => set('dueDate', e.target.value)}
                  onFocus={e => e.target.style.borderColor = 'var(--purple-400)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
                <input
                  type="time"
                  style={{ ...inputStyle, width: 130 }}
                  value={form.dueTime}
                  onChange={e => set('dueTime', e.target.value)}
                  onFocus={e => e.target.style.borderColor = 'var(--purple-400)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>
            </div>

            {/* Notes */}
            <div style={{ marginBottom: 24 }}>
              <label style={labelStyle}><FileText size={11} style={{ display: 'inline', marginRight: 4 }} />Notes</label>
              <textarea
                style={{ ...inputStyle, resize: 'vertical', minHeight: 64, lineHeight: 1.5 }}
                value={form.notes}
                onChange={e => set('notes', e.target.value)}
                placeholder="Optional details..."
                onFocus={e => e.target.style.borderColor = 'var(--purple-400)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
              />
            </div>

            {/* Points preview */}
            <div style={{
              padding: '10px 14px', borderRadius: 10,
              background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)',
              marginBottom: 20, fontSize: 12, color: 'var(--purple-300)',
            }}>
              ⚡ Complete before 8 AM = <strong>250 pts</strong> · Before noon = <strong>200 pts</strong> · Before 3 PM = <strong>150 pts</strong>
            </div>

            <button
              type="submit"
              disabled={saving || !form.title.trim()}
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', fontSize: 15, padding: '12px 20px' }}
            >
              {saving ? 'Adding...' : <><Plus size={18} /> Add Task</>}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}