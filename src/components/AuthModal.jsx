import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../store/AppContext.jsx'
import { LogIn, UserPlus, Mail, Lock, User, Eye, EyeOff, Sparkles } from 'lucide-react'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AuthModal() {
  const { login, register, authLoading, authError } = useApp()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [localError, setLocalError] = useState(null)

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email.trim() || !form.password.trim()) return
    if (mode === 'register' && !form.name.trim()) return
    setLocalError(null)
    const email = form.email.trim()
    if (!EMAIL_RE.test(email)) {
      setLocalError('Please enter a valid email address')
      return
    }
    if (form.password.length < 4) {
      setLocalError('Password must be at least 4 characters')
      return
    }
    if (mode === 'register' && form.name.trim().length < 1) {
      setLocalError('Please enter your name')
      return
    }
    if (mode === 'login') {
      await login(email, form.password)
    } else {
      await register(form.name.trim(), email, form.password)
    }
  }

  const inputStyle = {
    width: '100%',
    background: 'var(--input-bg)',
    border: '1px solid var(--card-border-strong)',
    borderRadius: 10,
    padding: '11px 14px 11px 36px',
    color: 'var(--text-primary)',
    fontFamily: 'Space Grotesk, sans-serif',
    fontSize: 14,
    outline: 'none',
    transition: 'border-color 0.2s',
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-base)',
        overflow: 'hidden',
      }}
    >
      {/* Animated background orbs */}
      <div style={{
        position: 'absolute', width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124,58,237,0.15), transparent)',
        top: '-10%', left: '-10%',
        animation: 'float 6s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', width: 300, height: 300, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(6,182,212,0.12), transparent)',
        bottom: '-5%', right: '-5%',
        animation: 'float 8s ease-in-out infinite reverse',
      }} />
      <div style={{
        position: 'absolute', width: 200, height: 200, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(245,158,11,0.08), transparent)',
        top: '40%', right: '15%',
        animation: 'float 7s ease-in-out infinite 2s',
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'relative', zIndex: 1,
          width: '100%', maxWidth: 400, margin: 20,
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
            style={{
              width: 56, height: 56, borderRadius: 16,
              background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 26, margin: '0 auto 14px',
              boxShadow: '0 8px 32px rgba(124,58,237,0.4)',
            }}
          >
            ⚡
          </motion.div>
          <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.03em', margin: 0 }}>
            TaskPulse
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            {mode === 'login' ? 'Welcome back! Log in to continue.' : 'Start your productivity journey.'}
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--modal-bg)',
          border: '1px solid var(--card-border)',
          borderRadius: 20,
          padding: 28,
          boxShadow: 'var(--shadow-card)',
        }}>
          {/* Mode tabs */}
          <div style={{ display: 'flex', marginBottom: 24, background: 'var(--card-bg)', borderRadius: 12, padding: 3 }}>
            {['login', 'register'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setForm(f => ({ ...f, password: '' })) }}
                style={{
                  flex: 1, padding: '9px 16px', borderRadius: 10,
                  background: mode === m ? 'var(--card-border)' : 'transparent',
                  border: 'none', cursor: 'pointer',
                  color: mode === m ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontFamily: 'inherit', fontSize: 13, fontWeight: 600,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  transition: 'all 0.25s',
                }}
              >
                {m === 'login' ? <LogIn size={14} /> : <UserPlus size={14} />}
                {m}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
              >
                {mode === 'register' && (
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                      <User size={11} style={{ display: 'inline', marginRight: 4 }} />Name
                    </label>
                    <div style={{ position: 'relative' }}>
                      <User size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input
                        style={inputStyle}
                        value={form.name}
                        onChange={e => set('name', e.target.value)}
                        placeholder="Your name"
                        onFocus={e => e.target.style.borderColor = 'var(--purple-400)'}
                        onBlur={e => e.target.style.borderColor = 'var(--card-border-strong)'}
                        required={mode === 'register'}
                      />
                    </div>
                  </div>
                )}

                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                    <Mail size={11} style={{ display: 'inline', marginRight: 4 }} />Email
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="email"
                      style={inputStyle}
                      value={form.email}
                      onChange={e => set('email', e.target.value)}
                      placeholder="you@example.com"
                      onFocus={e => e.target.style.borderColor = 'var(--purple-400)'}
                      onBlur={e => e.target.style.borderColor = 'var(--card-border-strong)'}
                      required
                    />
                  </div>
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                    <Lock size={11} style={{ display: 'inline', marginRight: 4 }} />Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', zIndex: 1 }} />
                    <input
                      type={showPw ? 'text' : 'password'}
                      style={{ ...inputStyle, paddingRight: 40 }}
                      value={form.password}
                      onChange={e => set('password', e.target.value)}
                      placeholder="••••••••"
                      onFocus={e => e.target.style.borderColor = 'var(--purple-400)'}
                      onBlur={e => e.target.style.borderColor = 'var(--card-border-strong)'}
                      required
                      minLength={4}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(s => !s)}
                      style={{
                        position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: 'var(--text-muted)', padding: 4, zIndex: 1,
                      }}
                    >
                      {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {(localError || authError) && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  padding: '8px 12px', borderRadius: 8, marginBottom: 14,
                  background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)',
                  fontSize: 12, color: '#f87171',
                }}
              >
                {localError || authError}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="btn btn-primary"
              style={{
                width: '100%', justifyContent: 'center', fontSize: 15, padding: '12px 20px',
              }}
            >
              {authLoading ? (
                <div style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', animation: 'spin 0.6s linear infinite' }} />
              ) : mode === 'login' ? (
                <><LogIn size={18} /> Log In</>
              ) : (
                <><Sparkles size={18} /> Create Account</>
              )}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', marginTop: 16 }}>
          Your data stays on your device. No servers involved.
        </p>
      </motion.div>
    </motion.div>
  )
}
