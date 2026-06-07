import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../../store/AppContext.jsx'
import { CheckCircle2, AlertTriangle, Info, Zap, Bell } from 'lucide-react'

const TOAST_STYLES = {
  success: { bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.4)', icon: CheckCircle2, color: '#34d399' },
  error:   { bg: 'rgba(239,68,68,0.15)',  border: 'rgba(239,68,68,0.4)',  icon: AlertTriangle, color: '#f87171' },
  points:  { bg: 'rgba(124,58,237,0.2)',  border: 'rgba(124,58,237,0.6)', icon: Zap, color: '#a78bfa' },
  alarm:   { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.4)', icon: Bell, color: '#fbbf24' },
  info:    { bg: 'rgba(6,182,212,0.15)',  border: 'rgba(6,182,212,0.4)',  icon: Info, color: '#22d3ee' },
}

export default function ToastContainer() {
  const { toasts } = useApp()

  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 1000,
      display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end',
      pointerEvents: 'none',
    }}>
      <AnimatePresence>
        {toasts.map(toast => {
          const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info
          const Icon = style.icon
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 40, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              style={{
                background: style.bg,
                border: `1px solid ${style.border}`,
                borderRadius: 12,
                padding: '12px 16px',
                display: 'flex', alignItems: 'center', gap: 10,
                backdropFilter: 'blur(10px)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                maxWidth: 320,
                pointerEvents: 'all',
              }}
            >
              <Icon size={16} color={style.color} />
              <span style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500 }}>
                {toast.message}
              </span>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}