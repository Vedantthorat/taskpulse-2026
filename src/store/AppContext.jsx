import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { getAllTasks, saveTask, deleteTask, updateTask, getAllPoints, savePoints, deletePointsByTaskId, ensureDailyTasks } from './db.js'
import { calculatePoints, getRank, getDailyStats } from '../engine/scoring.js'
import { calculateStreak } from '../engine/streak.js'
import { scheduleAlarm, clearAlarm, requestNotificationPermission } from '../engine/scheduler.js'

function getInitialTheme() {
  try {
    return localStorage.getItem('taskpulse-theme') || 'dark'
  } catch {
    return 'dark'
  }
}

function getSession() {
  try {
    const raw = localStorage.getItem('taskpulse-session')
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

function getUsers() {
  try {
    const raw = localStorage.getItem('taskpulse-users')
    return raw ? JSON.parse(raw) : {}
  } catch { return {} }
}

function saveUsers(users) {
  try { localStorage.setItem('taskpulse-users', JSON.stringify(users)) } catch {}
}

function saveSession(user) {
  try { localStorage.setItem('taskpulse-session', JSON.stringify(user)) } catch {}
}

function clearSession() {
  try { localStorage.removeItem('taskpulse-session') } catch {}
}

async function hashPassword(password) {
  try {
    const enc = new TextEncoder().encode(password)
    const buf = await crypto.subtle.digest('SHA-256', enc)
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
  } catch {
    return password
  }
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [tasks, setTasks] = useState([])
  const [points, setPoints] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('tasks')
  const [toasts, setToasts] = useState([])
  const [pointsAnimations, setPointsAnimations] = useState([])
  const [theme, setTheme] = useState(getInitialTheme)
  const [user, setUser] = useState(getSession)
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState(null)

  const toggleTheme = useCallback(() => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem('taskpulse-theme', next) } catch {}
      return next
    })
  }, [])

  const login = useCallback(async (email, password) => {
    setAuthLoading(true)
    setAuthError(null)
    const key = email.toLowerCase().trim()
    const hash = await hashPassword(password)
    // Artificial delay so the UI feels responsive
    await new Promise(r => setTimeout(r, 400))
    const users = getUsers()
    if (!users[key]) {
      setAuthError('No account found with this email')
      setAuthLoading(false)
      return
    }
    const stored = users[key].password
    const isMatch = stored.length === 64
      ? stored === hash
      : stored === password
    if (!isMatch) {
      setAuthError('Incorrect password')
      setAuthLoading(false)
      return
    }
    // Migrate plaintext to hash
    if (stored.length !== 64) {
      users[key].password = hash
      saveUsers(users)
    }
    const sessionUser = { email: key, name: users[key].name }
    saveSession(sessionUser)
    setUser(sessionUser)
    setAuthLoading(false)
  }, [])

  const register = useCallback(async (name, email, password) => {
    setAuthLoading(true)
    setAuthError(null)
    const key = email.toLowerCase().trim()
    const hash = await hashPassword(password)
    await new Promise(r => setTimeout(r, 400))
    const users = getUsers()
    if (users[key]) {
      setAuthError('An account with this email already exists')
      setAuthLoading(false)
      return
    }
    users[key] = { password: hash, name: name.trim() }
    saveUsers(users)
    const sessionUser = { email: key, name: name.trim() }
    saveSession(sessionUser)
    setUser(sessionUser)
    setAuthLoading(false)
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setUser(null)
  }, [])

  useEffect(() => {
    async function init() {
      try {
        await ensureDailyTasks()
        const [loadedTasks, loadedPoints] = await Promise.all([getAllTasks(), getAllPoints()])
        setTasks(loadedTasks)
        setPoints(loadedPoints)
      } catch (err) {
        console.error('Failed to load data:', err)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [])

  const totalPoints = useMemo(() =>
    points.reduce((sum, p) => sum + p.points, 0), [points]
  )

  const rank = useMemo(() => getRank(totalPoints), [totalPoints])

  const streak = useMemo(() => calculateStreak(points), [points])

  const dailyStats = useMemo(() => getDailyStats(tasks, points), [tasks, points])

  const addToast = useCallback((toast) => {
    const id = crypto.randomUUID()
    setToasts(prev => [...prev, { ...toast, id }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 4000)
  }, [])

  const addTask = useCallback(async (taskData) => {
    try {
      const task = {
        id: crypto.randomUUID(),
        ...taskData,
        completed: false,
        completedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      await saveTask(task)
      setTasks(prev => [task, ...prev])

      if (task.dueTime) {
        requestNotificationPermission()
        scheduleAlarm(task.id, task.title, task.dueTime, () => {
          addToast({ type: 'alarm', message: `Task due: ${task.title}` })
        })
      }

      addToast({ type: 'success', message: `Task added: "${taskData.title}"` })
    } catch (err) {
      console.error('Failed to add task:', err)
      addToast({ type: 'error', message: 'Failed to add task' })
    }
  }, [addToast])

  const completeTask = useCallback(async (taskId) => {
    try {
      const task = tasks.find(t => t.id === taskId)
      if (!task || task.completed) return

      const completedAt = new Date().toISOString()
      const result = calculatePoints(task, completedAt, streak)

      const pointEntry = {
        id: crypto.randomUUID(),
        taskId,
        taskTitle: task.title,
        points: result.points,
        breakdown: result.breakdown,
        earnedAt: completedAt,
      }

      await Promise.all([
        updateTask(taskId, { completed: true, completedAt }),
        savePoints(pointEntry),
      ])

      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: true, completedAt } : t))
      setPoints(prev => [...prev, pointEntry])

      setPointsAnimations(prev => [...prev, { id: pointEntry.id, points: result.points, earnedAt: Date.now() }])
      setTimeout(() => {
        setPointsAnimations(prev => prev.filter(a => a.id !== pointEntry.id))
      }, 2000)

      addToast({ type: 'points', message: `+${result.points} points! ${result.breakdown.timeLabel}` })

      if (task.dueTime) {
        clearAlarm(taskId)
      }
    } catch (err) {
      console.error('Failed to complete task:', err)
      addToast({ type: 'error', message: 'Failed to complete task' })
    }
  }, [tasks, streak, addToast])

  const removeTask = useCallback(async (taskId) => {
    try {
      await deleteTask(taskId)
      setTasks(prev => prev.filter(t => t.id !== taskId))
      clearAlarm(taskId)
      addToast({ type: 'info', message: 'Task deleted' })
    } catch (err) {
      console.error('Failed to delete task:', err)
      addToast({ type: 'error', message: 'Failed to delete task' })
    }
  }, [addToast])

  const uncompleteTask = useCallback(async (taskId) => {
    try {
      const task = tasks.find(t => t.id === taskId)
      if (!task || !task.completed) return

      await Promise.all([
        updateTask(taskId, { completed: false, completedAt: null }),
        deletePointsByTaskId(taskId),
      ])

      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: false, completedAt: null } : t))
      setPoints(prev => prev.filter(p => p.taskId !== taskId))

      addToast({ type: 'info', message: `↩️ Re-opened: "${task.title}"` })
    } catch (err) {
      console.error('Failed to uncomplete task:', err)
      addToast({ type: 'error', message: 'Failed to re-open task' })
    }
  }, [tasks, addToast])

  const isAuthenticated = user !== null

  const value = useMemo(() => ({
    tasks,
    points,
    totalPoints,
    rank,
    streak,
    dailyStats,
    theme,
    toggleTheme,
    loading,
    activeTab,
    setActiveTab,
    toasts,
    addToast,
    addTask,
    completeTask,
    removeTask,
    uncompleteTask,
    pointsAnimations,
    user,
    isAuthenticated,
    login,
    register,
    logout,
    authLoading,
    authError,
  }), [tasks, points, totalPoints, rank, streak, dailyStats, theme, toggleTheme, loading, activeTab, toasts, addToast, addTask, completeTask, removeTask, uncompleteTask, pointsAnimations, user, isAuthenticated, login, register, logout, authLoading, authError])

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
