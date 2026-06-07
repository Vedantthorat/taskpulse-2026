import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts'
import { useApp } from '../../store/AppContext.jsx'
import { getStreakCalendar } from '../../engine/streak.js'
import { getRank, RANK_TIERS } from '../../engine/scoring.js'
import { format, subDays, startOfDay } from 'date-fns'
import { Flame, Trophy, Target, TrendingUp, Zap, Award } from 'lucide-react'

function StatCard({ icon: Icon, label, value, sub, color = '#7c3aed', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--card-border)',
        borderRadius: 16,
        padding: '18px 20px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 14,
      }}
    >
      <div style={{
        width: 40, height: 40, borderRadius: 12,
        background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={20} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>
          {value}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: color, marginTop: 2 }}>{sub}</div>}
      </div>
    </motion.div>
  )
}

function HeatmapCalendar({ calendar }) {
  const intensityColors = [
    'rgba(255,255,255,0.05)',
    'rgba(124,58,237,0.2)',
    'rgba(124,58,237,0.4)',
    'rgba(124,58,237,0.65)',
    '#7c3aed',
  ]

  return (
    <div>
      <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        30-Day Activity
      </h3>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {calendar.map((day, i) => (
          <div
            key={i}
            title={`${day.dateStr}: ${day.completed}/${day.total} tasks (${Math.round(day.rate * 100)}%)`}
            style={{
              width: 16, height: 16, borderRadius: 3,
              background: intensityColors[day.intensity] || intensityColors[0],
              cursor: 'pointer',
              transition: 'transform 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.4)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          />
        ))}
      </div>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 10 }}>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Less</span>
        {intensityColors.map((c, i) => (
          <div key={i} style={{ width: 12, height: 12, borderRadius: 2, background: c }} />
        ))}
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>More</span>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--tooltip-bg)', border: '1px solid var(--card-border-strong)',
      borderRadius: 10, padding: '8px 12px', fontSize: 13,
    }}>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { tasks, points, totalPoints, rank, streak, dailyStats } = useApp()

  const calendar = useMemo(() => getStreakCalendar(tasks, 30), [tasks])

  // Points per day for chart (last 14 days)
  const chartData = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const day = subDays(new Date(), 13 - i)
      const dayStr = day.toDateString()
      const dayPoints = points
        .filter(p => new Date(p.earnedAt).toDateString() === dayStr)
        .reduce((s, p) => s + p.points, 0)
      const dayTasksCompleted = tasks.filter(t =>
        t.completed && t.completedAt && new Date(t.completedAt).toDateString() === dayStr
      ).length
      return {
        day: format(day, 'MMM d'),
        points: dayPoints,
        tasks: dayTasksCompleted,
      }
    })
  }, [tasks, points])

  // Category breakdown
  const categoryBreakdown = useMemo(() => {
    const cats = {}
    tasks.filter(t => t.completed).forEach(t => {
      cats[t.category] = (cats[t.category] || 0) + 1
    })
    return Object.entries(cats).map(([name, value]) => ({ name, value }))
  }, [tasks])

  const nextRank = rank?.next
  const toNextRank = nextRank ? nextRank.min - totalPoints : 0

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: 20 }}>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>Dashboard</h2>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 20 }}>
        <StatCard icon={Zap} label="Total Points" value={totalPoints.toLocaleString()}
          sub={nextRank ? `${toNextRank} to ${nextRank.name}` : 'Max Rank!'} color="#7c3aed" delay={0} />
        <StatCard icon={Flame} label="Day Streak" value={`${streak} 🔥`}
          sub="Keep it going!" color="#f59e0b" delay={0.05} />
        <StatCard icon={Target} label="Today" value={`${dailyStats?.completed || 0}/${dailyStats?.total || 0}`}
          sub={`${dailyStats?.completionRate || 0}% complete`} color="#06b6d4" delay={0.1} />
        <StatCard icon={Trophy} label="Rank" value={rank?.name || 'Bronze'}
          sub={`${Math.round(rank?.progress || 0)}% to next`} color="#10b981" delay={0.15} />
      </div>

      {/* Rank progress */}
      {rank && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{
            background: 'var(--card-bg)', border: '1px solid var(--card-border)',
            borderRadius: 16, padding: 20, marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Award size={18} color={rank.color} />
              <span style={{ fontWeight: 600, fontSize: 15 }}>{rank.name}</span>
            </div>
            {rank.next && (
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Next: {rank.next.name}</span>
            )}
          </div>
          <div style={{ height: 8, background: 'rgba(255,255,255,0.08)', borderRadius: 99, overflow: 'hidden' }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${rank.progress}%` }}
              transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
              style={{ height: '100%', background: `linear-gradient(90deg, ${rank.color}, ${rank.next?.color || '#fff'})`, borderRadius: 99 }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{rank.min.toLocaleString()} pts</span>
            <span style={{ fontSize: 11, color: rank.color, fontWeight: 600 }}>{totalPoints.toLocaleString()} pts</span>
            {rank.next && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{rank.next.min.toLocaleString()} pts</span>}
          </div>

          {/* All rank tiers */}
          <div style={{ display: 'flex', gap: 6, marginTop: 14, flexWrap: 'wrap' }}>
            {RANK_TIERS.map(tier => (
              <div key={tier.name} style={{
                padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 600,
                background: totalPoints >= tier.min ? `${tier.color}22` : 'rgba(255,255,255,0.04)',
                border: `1px solid ${totalPoints >= tier.min ? tier.color : 'rgba(255,255,255,0.06)'}`,
                color: totalPoints >= tier.min ? tier.color : 'var(--text-muted)',
              }}>
                {tier.name}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Activity heatmap */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
        style={{
          background: 'var(--card-bg)', border: '1px solid var(--card-border)',
          borderRadius: 16, padding: 20, marginBottom: 20,
        }}
      >
        <HeatmapCalendar calendar={calendar} />
      </motion.div>

      {/* Points chart */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        style={{
          background: 'var(--card-bg)', border: '1px solid var(--card-border)',
          borderRadius: 16, padding: 20, marginBottom: 20,
        }}
      >
        <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Points — Last 14 Days
        </h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#5a5a7a' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#5a5a7a' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="points" fill="#7c3aed" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Tasks completed chart */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        style={{
          background: 'var(--card-bg)', border: '1px solid var(--card-border)',
          borderRadius: 16, padding: 20, marginBottom: 20,
        }}
      >
        <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Tasks Completed — Last 14 Days
        </h3>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#5a5a7a' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#5a5a7a' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="tasks" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4', r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  )
}