import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const QUOTES = [
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'Success is the sum of small efforts repeated day in and day out.', author: 'Robert Collier' },
  { text: 'Don\'t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { text: 'The only way to do great work is to love what you do.', author: 'Steve Jobs' },
  { text: 'It does not matter how slowly you go as long as you do not stop.', author: 'Confucius' },
  { text: 'Believe you can and you\'re halfway there.', author: 'Theodore Roosevelt' },
  { text: 'Your limitation—it\'s only your imagination.', author: 'Unknown' },
  { text: 'Push yourself, because no one else is going to do it for you.', author: 'Unknown' },
  { text: 'Great things never come from comfort zones.', author: 'Neil Strauss' },
  { text: 'Dream it. Wish it. Do it.', author: 'Unknown' },
  { text: 'Talent without working hard is nothing.', author: 'Cristiano Ronaldo' },
  { text: 'Success doesn\'t come from what you do occasionally, it comes from what you do consistently.', author: 'Marie Forleo' },
  { text: 'The expert in anything was once a beginner.', author: 'Helen Hayes' },
  { text: 'Small daily improvements over time lead to stunning results.', author: 'Robin Sharma' },
  { text: 'You don\'t have to be extreme, just consistent.', author: 'Unknown' },
]

const QUOTE_IMAGES = [
  'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600&q=80',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&q=80',
  'https://images.unsplash.com/photo-1491841550275-ad7854e35ca6?w=600&q=80',
  'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80',
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&q=80',
  'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=600&q=80',
  'https://images.unsplash.com/photo-1532619187608-ea4f2c823e38?w=600&q=80',
  'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&q=80',
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&q=80',
]

export default function QuoteBanner() {
  const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)])
  const [imgOk, setImgOk] = useState(true)
  const [img] = useState(() => QUOTE_IMAGES[Math.floor(Math.random() * QUOTE_IMAGES.length)])

  const onImgError = useCallback(() => setImgOk(false), [])

  if (!quote) return null

  return (
    <div style={{
      position: 'relative',
      margin: '0 20px 12px',
      borderRadius: 16,
      overflow: 'hidden',
      minHeight: 80,
      flexShrink: 0,
    }}>
      {imgOk && (
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `url(${img})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.4) saturate(0.8)',
        }} onError={onImgError} />
      )}
      <div style={{
        position: 'absolute', inset: 0,
        background: !imgOk
          ? 'linear-gradient(135deg, #1a0a2e, #0a0a1a)'
          : 'linear-gradient(135deg, rgba(124,58,237,0.5), rgba(6,182,212,0.3))',
      }} />
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(135deg, rgba(124,58,237,0.5), rgba(6,182,212,0.3))',
      }} />
      <div style={{
        position: 'relative', zIndex: 1,
        padding: '14px 20px',
        display: 'flex', alignItems: 'center', gap: 14,
      }}>
        <div style={{
          fontSize: 22, flexShrink: 0, opacity: 0.8,
        }}>
          💡
        </div>
        <div>
          <AnimatePresence mode="wait">
            <motion.div
              key={quote.text}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
            >
              <div style={{
                fontSize: 13, fontWeight: 500, lineHeight: 1.5,
                color: 'rgba(255,255,255,0.92)',
              }}>
                "{quote.text}"
              </div>
              <div style={{
                fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 3,
              }}>
                — {quote.author}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
