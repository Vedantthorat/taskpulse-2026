import { Suspense, lazy, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AppProvider, useApp } from './store/AppContext.jsx'
import { CheckSquare, BarChart2, Trophy, Cpu, Sun, Moon, LogOut, User as UserIcon } from 'lucide-react'
import VoiceButton from './components/Voice/VoiceButton.jsx'
import ToastContainer from './components/Notifications/ToastContainer.jsx'
import PointsExplosion from './components/Notifications/PointsExplosion.jsx'
import QuoteBanner from './components/QuoteBanner.jsx'
import AuthModal from './components/AuthModal.jsx'
import './styles/globals.css'

const Scene3D = lazy(() => import('./3d/Scene3D.jsx'))
const TaskBoard = lazy(() => import('./components/TaskBoard/TaskBoard.jsx'))
const Dashboard = lazy(() => import('./components/Dashboard/Dashboard.jsx'))
const Leaderboard = lazy(() => import('./components/Leaderboard/Leaderboard.jsx'))

const TABS = [
  { id: 'tasks',      label: 'Tasks',     icon: CheckSquare },
  { id: 'dashboard',  label: 'Stats',     icon: BarChart2 },
  { id: 'progress',   label: 'Progress',  icon: Trophy },
  { id: '3d',         label: '3D View',   icon: Cpu },
]

function NavTab({ tab, active, onClick }) {
  const Icon = tab.icon
  return (
    <button
      onClick={() => onClick(tab.id)}
      style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
        padding: '10px 4px', background: 'none', border: 'none', cursor: 'pointer',
        color: active ? 'var(--purple-400)' : 'var(--text-muted)',
        fontFamily: 'inherit', fontSize: 11, fontWeight: active ? 600 : 400,
        transition: 'color 0.2s', position: 'relative',
      }}
    >
      <Icon size={20} />
      <span>{tab.label}</span>
      {active && (
        <motion.div
          layoutId="active-tab"
          style={{
            position: 'absolute', top: 0, left: '20%', right: '20%', height: 2,
            background: 'var(--purple-400)', borderRadius: 99,
          }}
        />
      )}
    </button>
  )
}

function Header() {
  const { totalPoints, rank, streak, theme, toggleTheme, user, logout } = useApp()

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '10px 20px', borderBottom: '1px solid var(--divider)',
      flexShrink: 0, gap: 12,
    }}>
      {/* Logo + user */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 9,
          background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 15, flexShrink: 0,
        }}>
          ⚡
        </div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.2 }}>TaskPulse</div>
          {user && (
            <div style={{ fontSize: 10, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
              <UserIcon size={9} /> {user.name}
            </div>
          )}
        </div>
      </div>

      {/* Center stats */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--purple-400)' }}>
            {totalPoints.toLocaleString()}
          </div>
          <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>pts</div>
        </div>
        <div style={{ width: 1, height: 24, background: 'var(--divider)' }} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b' }}>
            {streak} 🔥
          </div>
          <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>streak</div>
        </div>
        <div style={{ width: 1, height: 24, background: 'var(--divider)' }} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: rank?.color || 'var(--text-primary)' }}>
            {rank?.name || 'Bronze'}
          </div>
          <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>rank</div>
        </div>
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          style={{
            width: 34, height: 34, borderRadius: 9,
            background: 'var(--card-bg)', border: '1px solid var(--card-border)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-secondary)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--hover-bg)'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--card-bg)'}
        >
          <motion.div
            key={theme}
            initial={{ rotate: -90, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </motion.div>
        </button>
        <VoiceButton />
        <button
          onClick={logout}
          title="Log out"
          style={{
            width: 34, height: 34, borderRadius: 9,
            background: 'var(--card-bg)', border: '1px solid var(--card-border)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-muted)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--hover-bg)'; e.currentTarget.style.color = '#f87171' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'var(--card-bg)'; e.currentTarget.style.color = 'var(--text-muted)' }}
        >
          <LogOut size={15} />
        </button>
      </div>
    </div>
  )
}

function AppContent() {
  const { activeTab, setActiveTab, tasks, totalPoints, completeTask, loading } = useApp()

  if (loading) {
    return (
      <div style={{
        height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: 16,
      }}>
        <div style={{
          width: 50, height: 50,
          borderRadius: '50%',
          border: '3px solid rgba(124,58,237,0.2)',
          borderTopColor: 'var(--purple-500)',
          animation: 'spin 0.8s linear infinite',
        }} />
        <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading TaskPulse...</div>
      </div>
    )
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Header />
      <QuoteBanner />

      {/* Main content */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            style={{ height: '100%' }}
          >
            <Suspense fallback={
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading...</div>
              </div>
            }>
              {activeTab === 'tasks'     && <TaskBoard />}
              {activeTab === 'dashboard' && <Dashboard />}
              {activeTab === 'progress'  && <Leaderboard />}
              {activeTab === '3d'        && (
                <div style={{ height: '100%', position: 'relative' }}>
                  {/* 3D tip overlay */}
                  <div style={{
                    position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)',
                    zIndex: 10, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.1)', borderRadius: 99,
                    padding: '8px 16px', fontSize: 12, color: 'var(--text-secondary)',
                    whiteSpace: 'nowrap',
                  }}>
                    🖱️ Drag to rotate · Scroll to zoom · Click orbs to complete tasks
                  </div>

                  {/* Legend */}
                  <div style={{
                    position: 'absolute', bottom: 16, left: 16, zIndex: 10,
                    background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12,
                    padding: '12px 16px', fontSize: 11, color: 'var(--text-muted)',
                  }}>
                    <div style={{ fontWeight: 600, marginBottom: 8, color: 'var(--text-secondary)' }}>Task Orbs</div>
                    {[
                      { color: '#06b6d4', label: 'Low priority' },
                      { color: '#7c3aed', label: 'Medium priority' },
                      { color: '#f59e0b', label: 'High priority' },
                      { color: '#ef4444', label: 'Critical priority' },
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color }} />
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>

                  <Scene3D tasks={tasks} totalPoints={totalPoints} onCompleteTask={completeTask} />
                </div>
              )}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom nav */}
      <div style={{
        display: 'flex', borderTop: '1px solid var(--divider)',
        background: 'var(--nav-bg)', backdropFilter: 'blur(20px)',
        flexShrink: 0,
      }}>
        {TABS.map(tab => (
          <NavTab key={tab.id} tab={tab} active={activeTab === tab.id} onClick={setActiveTab} />
        ))}
      </div>
    </div>
  )
}

function ThemedApp() {
  const { theme, isAuthenticated } = useApp()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  if (!isAuthenticated) return <AuthModal />

  return (
    <>
      <AppContent />
      <ToastContainer />
      <PointsExplosion />
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input[type="date"], input[type="time"] {
          color-scheme: ${theme === 'dark' ? 'dark' : 'light'};
        }
      `}</style>
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <ThemedApp />
    </AppProvider>
  )
}