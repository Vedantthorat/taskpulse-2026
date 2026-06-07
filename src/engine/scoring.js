// ── Scoring Engine ──
// Points = base_points × time_bonus × priority_multiplier

export const RANK_TIERS = [
  { name: 'Bronze',   min: 0,     color: '#cd7f32', class: 'rank-bronze' },
  { name: 'Silver',   min: 500,   color: '#c0c0c0', class: 'rank-silver' },
  { name: 'Gold',     min: 1500,  color: '#ffd700', class: 'rank-gold' },
  { name: 'Platinum', min: 3500,  color: '#e5e4e2', class: 'rank-platinum' },
  { name: 'Diamond',  min: 7000,  color: '#b9f2ff', class: 'rank-diamond' },
  { name: 'Legend',   min: 13000, color: '#f59e0b', class: 'rank-legend' },
]

export const PRIORITY_MULTIPLIERS = {
  low: 0.75,
  medium: 1.0,
  high: 1.5,
  critical: 2.0,
}

export const BASE_POINTS = 100
export const MISSED_PENALTY = -10
export const STREAK_BONUS_PER_DAY = 5  // extra points per streak day

/**
 * Calculate time bonus multiplier based on completion hour
 */
export function getTimeBonus(completedAt) {
  const hour = new Date(completedAt).getHours()
  if (hour < 8)  return { multiplier: 2.5, label: '⚡ Early Bird',   color: '#fcd34d' }
  if (hour < 12) return { multiplier: 2.0, label: '🌅 Morning',      color: '#34d399' }
  if (hour < 15) return { multiplier: 1.5, label: '☀️ Afternoon',    color: '#22d3ee' }
  if (hour < 18) return { multiplier: 1.0, label: '🌆 Evening',      color: '#a78bfa' }
  return                { multiplier: 0.5, label: '🌙 Late Night',   color: '#f87171' }
}

/**
 * Calculate points earned for completing a task
 */
export function calculatePoints(task, completedAt, currentStreak = 0) {
  if (!task) return { points: 0, breakdown: { base: 0, timeMult: 1, timeLabel: '', timeColor: '', priorityMult: 1, streakBonus: 0, raw: 0, total: 0 } }
  const timeBonus = getTimeBonus(completedAt || new Date().toISOString())
  const priorityMult = PRIORITY_MULTIPLIERS[task.priority] || 1.0
  const streakBonus = (currentStreak || 0) * STREAK_BONUS_PER_DAY

  const raw = Math.round(BASE_POINTS * timeBonus.multiplier * priorityMult)
  const total = raw + streakBonus

  return {
    points: total,
    breakdown: {
      base: BASE_POINTS,
      timeMult: timeBonus.multiplier,
      timeLabel: timeBonus.label,
      timeColor: timeBonus.color,
      priorityMult,
      streakBonus,
      raw,
      total,
    }
  }
}

/**
 * Get rank tier from total points
 */
export function getRank(totalPoints) {
  const pts = Math.max(0, totalPoints || 0)
  for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
    if (pts >= RANK_TIERS[i].min) {
      const current = RANK_TIERS[i]
      const next = RANK_TIERS[i + 1] || null
      const progress = next
        ? ((pts - current.min) / (next.min - current.min)) * 100
        : 100
      return { ...current, progress: Math.min(progress, 100), next, totalPoints: pts }
    }
  }
  return { ...RANK_TIERS[0], progress: 0, next: RANK_TIERS[1], totalPoints: pts }
}

/**
 * Get today's stats from task list
 */
export function getDailyStats(tasks, pointsHistory) {
  const list = tasks || []
  const pointsList = pointsHistory || []
  const today = new Date().toDateString()
  const todayTasks = list.filter(t => t && t.createdAt && new Date(t.createdAt).toDateString() === today)
  const completed = todayTasks.filter(t => t.completed)
  const missed = todayTasks.filter(t => !t.completed && isPastDue(t))
  const todayPoints = pointsList
    .filter(p => p && p.earnedAt && new Date(p.earnedAt).toDateString() === today)
    .reduce((sum, p) => sum + (p.points || 0), 0)

  return {
    total: todayTasks.length,
    completed: completed.length,
    missed: missed.length,
    pending: todayTasks.length - completed.length - missed.length,
    completionRate: todayTasks.length > 0
      ? Math.round((completed.length / todayTasks.length) * 100)
      : 0,
    todayPoints,
  }
}

function isPastDue(task) {
  if (!task.dueTime) return false
  return new Date(task.dueTime) < new Date()
}