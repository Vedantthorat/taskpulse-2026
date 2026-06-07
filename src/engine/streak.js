// ── Streak Engine ──

/**
 * Calculate current streak from completion history
 * A day counts if at least 1 task was completed
 */
export function calculateStreak(pointsHistory) {
  const list = pointsHistory || []
  if (!list.length) return 0

  const completedDays = new Set(
    list.filter(p => p && p.earnedAt).map(p => new Date(p.earnedAt).toDateString())
  )

  let streak = 0
  const today = new Date()

  for (let i = 0; i <= 365; i++) {
    const day = new Date(today)
    day.setDate(today.getDate() - i)
    const key = day.toDateString()

    if (completedDays.has(key)) {
      streak++
    } else if (i > 0) {
      break  // gap found, streak ends
    }
  }

  return streak
}

/**
 * Get streak data for last N days (for calendar heatmap)
 */
export function getStreakCalendar(tasks, days = 30) {
  const list = tasks || []
  const result = []
  const today = new Date()

  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(today)
    day.setDate(today.getDate() - i)
    const dayStr = day.toDateString()

    const dayTasks = list.filter(t => t && t.createdAt && new Date(t.createdAt).toDateString() === dayStr)
    const completedCount = dayTasks.filter(t => t.completed).length
    const totalCount = dayTasks.length
    const rate = totalCount > 0 ? completedCount / totalCount : 0

    result.push({
      date: day,
      dateStr: dayStr,
      completed: completedCount,
      total: totalCount,
      rate,
      intensity: Math.min(4, Math.floor(rate * 4) + (completedCount > 0 ? 1 : 0)),
    })
  }

  return result
}

/**
 * Check if a penalty should be applied (missed all tasks yesterday)
 */
export function shouldApplyPenalty(tasks) {
  const list = tasks || []
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yStr = yesterday.toDateString()

  const yTasks = list.filter(t => t && t.createdAt && new Date(t.createdAt).toDateString() === yStr)
  if (yTasks.length === 0) return false

  const anyCompleted = yTasks.some(t => t.completed)
  return !anyCompleted
}