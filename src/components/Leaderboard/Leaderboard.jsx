import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../../store/AppContext.jsx'
import { getRank, RANK_TIERS, getTimeBonus } from '../../engine/scoring.js'
import { format } from 'date-fns'
import { Trophy, Zap, Clock, TrendingUp, Award, Download } from 'lucide-react'
import { exportAllData } from '../../store/db.js'

export default function Leaderboard() {
  const { points, totalPoints, rank, tasks, streak } = useApp()

  // Recent completions with points
  const recentActivity = useMemo(() => {
    return [...points]
      .sort((a, b) => new Date(b.earnedAt) - new Date(a.earnedAt))
      .slice(0, 20)
  }, [points])

  // Best day
  const bestDay = useMemo(() => {
    const byDay = {}
    points.forEach(p => {
      const day = new Date(p.earnedAt).toDateString()
      byDay[day] = (byDay[day] || 0) + p.points
    })
    const sorted = Object.entries(byDay).sort((a, b) => b[1] - a[1])
    return sorted[0] ? { date: sorted[0][0], points: sorted[0][1] } : null
  }, [points])

  const handleExport = async () => {
    const data = await exportAllData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `taskpulse-export-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const totalCompleted = tasks.filter(t => t.completed).length
  const avgPointsPerTask = totalCompleted > 0 ? Math.round(totalPoints / totalCompleted) : 0

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Progress</h2>
        <button onClick={handleExport} className="btn" style={{ padding: '7px 14px', fontSize: 12 }}>
          <Download size={14} /> Export
        </button>
      </div>

      {/* Current rank display */}
      {rank && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{
            borderRadius: 20, padding: '24px',
            background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(6,182,212,0.1))',
            border: '1px solid rgba(124,58,237,0.4)',
            marginBottom: 20, textAlign: 'center',
            position: 'relative', overflow: 'hidden',
          }}
        >
          <div style={{
            fontSize: 40, fontWeight: 900,
            background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            {rank.name.toUpperCase()}
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', marginTop: 4 }}>
            {totalPoints.toLocaleString()} pts
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
            🔥 {streak} day streak · {totalCompleted} tasks completed
          </div>

          {/* Progress bar */}
          {rank.next && (
            <div style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                <span>{rank.name}</span>
                <span>{rank.next.min - totalPoints} pts to {rank.next.name}</span>
              </div>
              <div style={{ height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 99, overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${rank.progress}%` }}
                  transition={{ duration: 1.5, ease: 'easeOut' }}
                  style={{ height: '100%', background: `linear-gradient(90deg, #7c3aed, #06b6d4)`, borderRadius: 99 }}
                />
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Quick stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 20 }}>
        {[
          { label: 'Avg pts/task', value: avgPointsPerTask, icon: TrendingUp, color: '#7c3aed' },
          { label: 'Best day', value: bestDay?.points || 0, icon: Trophy, color: '#f59e0b' },
          { label: 'Tasks done', value: totalCompleted, icon: Award, color: '#10b981' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            style={{
            background: 'var(--card-bg)',
            border: '1px solid var(--card-border)',
            borderRadius: 14, padding: '14px 12px', textAlign: 'center',
            }}
          >
            <s.icon size={18} color={s.color} style={{ marginBottom: 6 }} />
            <div style={{ fontSize: 20, fontWeight: 700 }}>{s.value.toLocaleString()}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Rank tiers unlock */}
      <div style={{
        background: 'var(--card-bg)', border: '1px solid var(--card-border)',
        borderRadius: 16, padding: 20, marginBottom: 20,
      }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Rank Journey
        </h3>
        {RANK_TIERS.map((tier, i) => {
          const achieved = totalPoints >= tier.min
          const isCurrent = rank?.name === tier.name
          return (
            <div key={tier.name} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '10px 0',
              borderBottom: i < RANK_TIERS.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
              opacity: achieved ? 1 : 0.4,
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: achieved ? `${tier.color}22` : 'rgba(255,255,255,0.04)',
                border: `1px solid ${isCurrent ? tier.color : 'transparent'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16,
              }}>
                {i === 0 ? '🥉' : i === 1 ? '🥈' : i === 2 ? '🥇' : i === 3 ? '💎' : i === 4 ? '💠' : '⭐'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: isCurrent ? 700 : 500, fontSize: 14, color: isCurrent ? tier.color : 'var(--text-primary)' }}>
                  {tier.name} {isCurrent && '← You are here'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {tier.min.toLocaleString()} pts
                </div>
              </div>
              {achieved && <div style={{ fontSize: 18 }}>✅</div>}
            </div>
          )
        })}
      </div>

      {/* Recent activity */}
      <div style={{
        background: 'var(--card-bg)', border: '1px solid var(--card-border)',
        borderRadius: 16, padding: 20,
      }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Recent Activity
        </h3>
        {recentActivity.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>
            No points earned yet — complete tasks to get started!
          </div>
        ) : (
          recentActivity.map((entry, i) => {
            const bonus = entry.breakdown ? getTimeBonus(entry.earnedAt) : null
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 0',
                  borderBottom: i < recentActivity.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                }}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: 'rgba(124,58,237,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Zap size={14} color="#a78bfa" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {entry.taskTitle}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, display: 'flex', gap: 8 }}>
                    <span><Clock size={10} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 3 }} />
                      {format(new Date(entry.earnedAt), 'MMM d, h:mm a')}
                    </span>
                    {bonus && <span style={{ color: bonus.color }}>{bonus.label}</span>}
                  </div>
                </div>
                <div style={{ fontWeight: 700, color: '#a78bfa', fontSize: 15 }}>
                  +{entry.points}
                </div>
              </motion.div>
            )
          })
        )}
      </div>
    </div>
  )
}