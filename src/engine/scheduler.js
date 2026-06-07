// ── Alarm Scheduler ──

const alarmTimers = new Map()

export function scheduleAlarm(taskId, taskTitle, dueTime, onFire) {
  if (!dueTime) return
  const delay = new Date(dueTime).getTime() - Date.now()
  if (delay <= 0) return

  clearAlarm(taskId)

  const timerId = setTimeout(() => {
    try {
      fireAlarm(taskTitle)
      onFire?.(taskId)
    } catch (err) {
      console.warn('Alarm fire failed:', err)
    }
  }, delay)

  alarmTimers.set(taskId, timerId)
  return timerId
}

export function clearAlarm(taskId) {
  const existing = alarmTimers.get(taskId)
  if (existing) {
    clearTimeout(existing)
    alarmTimers.delete(taskId)
  }
}

export function clearAllAlarms() {
  alarmTimers.forEach(t => clearTimeout(t))
  alarmTimers.clear()
}

export function scheduleReminder(taskId, taskTitle, dueTime, minutesBefore = 15, onFire) {
  const reminderTime = new Date(dueTime).getTime() - minutesBefore * 60 * 1000
  const delay = reminderTime - Date.now()
  if (delay <= 0) return

  const timerId = setTimeout(() => {
    showNotification(`⏰ Reminder: ${taskTitle}`, `Due in ${minutesBefore} minutes`)
    onFire?.(taskId)
  }, delay)

  return timerId
}

function fireAlarm(taskTitle) {
  // Browser notification
  showNotification(`🔔 Task Due: ${taskTitle}`, 'Time to complete this task!')
  // Audio beep via Web Audio API
  playAlarmSound()
}

export function showNotification(title, body) {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      tag: 'taskpulse',
    })
  }
}

export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  const result = await Notification.requestPermission()
  return result === 'granted'
}

function playAlarmSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const notes = [523.25, 659.25, 783.99, 1046.5]

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.value = freq
      osc.type = 'sine'
      gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.15)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.3)
      osc.start(ctx.currentTime + i * 0.15)
      osc.stop(ctx.currentTime + i * 0.15 + 0.3)
    })
  } catch (e) {
    console.warn('Audio not available:', e)
  }
}

export function playCompletionSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const notes = [523.25, 783.99, 1046.5, 1567.98]

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.value = freq
      osc.type = 'sine'
      gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.1)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.25)
      osc.start(ctx.currentTime + i * 0.1)
      osc.stop(ctx.currentTime + i * 0.1 + 0.25)
    })
  } catch (e) {}
}