import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Filter, Search, CheckCircle2, Circle, AlertTriangle } from 'lucide-react'
import { useApp } from '../../store/AppContext.jsx'
import TaskCard from './TaskCard.jsx'
import AddTaskModal from './AddTaskModal.jsx'
import { isToday, parseISO } from 'date-fns'

const FILTERS = [
  { key: 'today', label: 'Today' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Done' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'all', label: 'All' },
]

export default function TaskBoard() {
  const { tasks, dailyStats } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [filter, setFilter] = useState('today')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    let list = tasks
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(t => t.title.toLowerCase().includes(q) || t.notes?.toLowerCase().includes(q))
    }
    const now = new Date()
    switch (filter) {
      case 'today':   return list.filter(t => isToday(parseISO(t.createdAt)))
      case 'pending': return list.filter(t => !t.completed)
      case 'completed': return list.filter(t => t.completed)
      case 'overdue': return list.filter(t => !t.completed && t.dueTime && new Date(t.dueTime) < now)
      default: return list
    }
  }, [tasks, filter, search])

  const pending = filtered.filter(t => !t.completed)
  const completed = filtered.filter(t => t.completed)

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: 20, overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Tasks</h2>
          {dailyStats && (
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 0' }}>
              {dailyStats.completed}/{dailyStats.total} done today · {dailyStats.completionRate}% rate
            </p>
          )}
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn btn-primary"
          style={{ padding: '9px 16px', fontSize: 14 }}
        >
          <Plus size={16} /> New Task
        </button>
      </div>

      {/* Daily progress bar */}
      {dailyStats && dailyStats.total > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 99, overflow: 'hidden' }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${dailyStats.completionRate}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, var(--purple-500), var(--cyan-400))',
                borderRadius: 99,
              }}
            />
          </div>
        </div>
      )}

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 12 }}>
        <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search tasks..."
          style={{
            width: '100%', background: 'var(--input-bg)',
            border: '1px solid var(--card-border)', borderRadius: 10,
            padding: '9px 14px 9px 36px',
            color: 'var(--text-primary)', fontFamily: 'inherit', fontSize: 14, outline: 'none',
          }}
        />
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, overflowX: 'auto', paddingBottom: 2 }}>
        {FILTERS.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              padding: '6px 14px', borderRadius: 99, fontSize: 13, fontFamily: 'inherit',
              whiteSpace: 'nowrap', cursor: 'pointer',
              background: filter === f.key ? 'rgba(124,58,237,0.25)' : 'var(--card-bg)',
              border: `1px solid ${filter === f.key ? 'rgba(124,58,237,0.6)' : 'var(--card-border)'}`,
              color: filter === f.key ? 'var(--purple-300)' : 'var(--text-muted)',
              transition: 'all 0.2s',
            }}
          >
            {f.label}
            {f.key === 'overdue' && tasks.filter(t => !t.completed && t.dueTime && new Date(t.dueTime) < new Date()).length > 0 && (
              <span style={{ marginLeft: 6, background: '#ef4444', borderRadius: 99, padding: '1px 6px', fontSize: 10, color: '#fff' }}>
                {tasks.filter(t => !t.completed && t.dueTime && new Date(t.dueTime) < new Date()).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
            <CheckCircle2 size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
            <p style={{ fontSize: 15, fontWeight: 500 }}>No tasks here</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>
              {filter === 'today' ? 'Add your first task for today!' : 'Nothing matching this filter.'}
            </p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {pending.length > 0 && (
              <div key="pending-section">
                {pending.map(task => <TaskCard key={task.id} task={task} />)}
              </div>
            )}
            {completed.length > 0 && (
              <div key="completed-section">
                {pending.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '16px 0 10px', color: 'var(--text-muted)', fontSize: 12 }}>
                    <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
                    <span>Completed ({completed.length})</span>
                    <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
                  </div>
                )}
                {completed.map(task => <TaskCard key={task.id} task={task} />)}
              </div>
            )}
          </AnimatePresence>
        )}
      </div>

      {/* Add Task Modal */}
      {showModal && <AddTaskModal onClose={() => setShowModal(false)} />}
    </div>
  )
}