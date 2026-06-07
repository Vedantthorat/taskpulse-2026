import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../../store/AppContext.jsx'
import { Zap } from 'lucide-react'

const EMOJIS = ['✨', '⚡', '🎯', '🔥', '💫', '🌟']

function Confetti({ x, y, emoji, delay }) {
  return (
    <motion.div
      initial={{ x, y, opacity: 1, scale: 0 }}
      animate={{
        x: x + (Math.random() - 0.5) * 200,
        y: y - 100 - Math.random() * 100,
        opacity: 0,
        scale: 1.5,
        rotate: (Math.random() - 0.5) * 360,
      }}
      transition={{ duration: 1.2, delay, ease: 'easeOut' }}
      style={{ position: 'fixed', fontSize: 20, pointerEvents: 'none', zIndex: 2000 }}
    >
      {emoji}
    </motion.div>
  )
}

export default function PointsExplosion() {
  const { lastCompletedTask } = useApp()
  const task = lastCompletedTask

  if (!task) return null

  const centerX = window.innerWidth / 2
  const centerY = window.innerHeight / 2

  return (
    <AnimatePresence>
      {task && (
        <>
          {/* Confetti particles */}
          {Array.from({ length: 12 }, (_, i) => (
            <Confetti
              key={i}
              x={centerX + (Math.random() - 0.5) * 100}
              y={centerY}
              emoji={EMOJIS[i % EMOJIS.length]}
              delay={i * 0.04}
            />
          ))}

          {/* Points popup */}
          <motion.div
            key={task.id}
            initial={{ opacity: 0, scale: 0.5, y: 0 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.2, 1, 0.8], y: [0, -80, -120, -160] }}
            transition={{ duration: 2, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              left: '50%', top: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 2000,
              pointerEvents: 'none',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
            }}
          >
            <div style={{
              background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
              borderRadius: 20, padding: '16px 28px',
              display: 'flex', alignItems: 'center', gap: 10,
              boxShadow: '0 0 60px rgba(124,58,237,0.6)',
            }}>
              <Zap size={24} color="#fcd34d" fill="#fcd34d" />
              <div>
                <div style={{ fontSize: 32, fontWeight: 800, color: '#fff', lineHeight: 1 }}>
                  +{task.pointsEarned}
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>
                  {task.breakdown?.timeLabel}
                </div>
              </div>
            </div>
            <div style={{
              fontSize: 13, color: '#c4b5fd', fontWeight: 500,
              background: 'rgba(0,0,0,0.6)', padding: '4px 12px', borderRadius: 99,
            }}>
              "{task.title}"
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}