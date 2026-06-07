import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../../store/AppContext.jsx'

export default function PointsExplosion() {
  const { pointsAnimations } = useApp()

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 999, pointerEvents: 'none',
      overflow: 'hidden',
    }}>
      <AnimatePresence>
        {pointsAnimations.map(anim => (
          <motion.div
            key={anim.id}
            initial={{ opacity: 1, y: 0, scale: 0.5, x: '50%' }}
            animate={{ opacity: 0, y: -120, scale: 1.2, x: '50%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, ease: 'easeOut' }}
            style={{
              position: 'absolute', bottom: '30%', left: 0, right: 0,
              textAlign: 'center', fontSize: 28, fontWeight: 800,
              color: '#a78bfa', textShadow: '0 0 30px rgba(124,58,237,0.6)',
              fontFamily: 'Space Grotesk, sans-serif',
            }}
          >
            +{anim.points} ⚡
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
