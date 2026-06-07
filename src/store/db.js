// ── IndexedDB Store ──
// Uses the idb library for Promise-based IndexedDB access

let dbPromise = null

const DB_NAME = 'taskpulse'
const DB_VERSION = 1
const TASK_STORE = 'tasks'
const POINTS_STORE = 'points'
const RETENTION_DAYS = 30

async function getDB() {
  if (dbPromise) return dbPromise

  const { openDB } = await import('idb')

  try {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(TASK_STORE)) {
          const taskStore = db.createObjectStore(TASK_STORE, { keyPath: 'id' })
          taskStore.createIndex('by-date', 'createdAt')
          taskStore.createIndex('by-completed', 'completed')
        }
        if (!db.objectStoreNames.contains(POINTS_STORE)) {
          const pointsStore = db.createObjectStore(POINTS_STORE, { keyPath: 'id' })
          pointsStore.createIndex('by-date', 'earnedAt')
        }
      },
    })
  } catch (err) {
    console.error('IndexedDB not available:', err)
    dbPromise = null
    throw err
  }

  return dbPromise
}

async function safeDB() {
  try { return await getDB() } catch { return null }
}

// ── Task Operations ──

export async function getAllTasks() {
  try {
    const db = await getDB()
    const all = await db.getAll(TASK_STORE)
    await cleanupOldData()
    return all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  } catch (err) {
    console.error('Failed to load tasks:', err)
    return []
  }
}

export async function saveTask(task) {
  const db = await getDB()
  await db.put(TASK_STORE, task)
  return task
}

export async function deleteTask(id) {
  const db = await getDB()
  await db.delete(TASK_STORE, id)
}

export async function updateTask(id, updates) {
  const db = await getDB()
  const existing = await db.get(TASK_STORE, id)
  if (!existing) throw new Error(`Task ${id} not found`)
  const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() }
  await db.put(TASK_STORE, updated)
  return updated
}

// ── Points Operations ──

export async function getAllPoints() {
  try {
    const db = await getDB()
    return await db.getAll(POINTS_STORE)
  } catch (err) {
    console.error('Failed to load points:', err)
    return []
  }
}

export async function savePoints(entry) {
  const db = await getDB()
  await db.put(POINTS_STORE, entry)
  return entry
}

export async function deletePointsByTaskId(taskId) {
  try {
    const db = await getDB()
    if (!db) return
    const all = await db.getAll(POINTS_STORE)
    const toDelete = all.filter(p => p.taskId === taskId)
    for (const p of toDelete) {
      await db.delete(POINTS_STORE, p.id)
    }
  } catch (err) {
    console.error('Failed to delete points:', err)
  }
}

// ── Cleanup old data (>30 days) ──

async function cleanupOldData() {
  try {
    const db = await getDB()
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - RETENTION_DAYS)
    const cutoffStr = cutoff.toISOString()

    const oldTasks = await db.getAllFromIndex(TASK_STORE, 'by-date', IDBKeyRange.upperBound(cutoffStr))
    for (const task of oldTasks) {
      await db.delete(TASK_STORE, task.id)
    }

    const oldPoints = await db.getAllFromIndex(POINTS_STORE, 'by-date', IDBKeyRange.upperBound(cutoffStr))
    for (const p of oldPoints) {
      await db.delete(POINTS_STORE, p.id)
    }
  } catch (err) {
    console.error('Cleanup failed:', err)
  }
}

// ── Export data ──

export async function exportAllData() {
  try {
    const [tasks, points] = await Promise.all([getAllTasks(), getAllPoints()])
    return { tasks, points, exportedAt: new Date().toISOString() }
  } catch (err) {
    console.error('Export failed:', err)
    return { tasks: [], points: [], exportedAt: new Date().toISOString() }
  }
}

// ── Daily mandatory subjects ──

export const DAILY_SUBJECTS = [
  { title: 'Coding practice',        category: 'coding',          priority: 'high' },
  { title: 'Tech support Q',         category: 'tech support Q',  priority: 'medium' },
  { title: 'CN study',               category: 'CN',              priority: 'medium' },
  { title: 'OS study',               category: 'OS',              priority: 'high' },
  { title: 'DBMS practice',          category: 'DBMS',            priority: 'high' },
  { title: 'OOps practice',          category: 'OOps',            priority: 'medium' },
  { title: 'Python practice',        category: 'Python',          priority: 'medium' },
  { title: 'AI study',               category: 'AI',              priority: 'high' },
  { title: 'ML practice',            category: 'ML',              priority: 'high' },
  { title: 'Data Science study',     category: 'DS',              priority: 'medium' },
  { title: 'Communication practice', category: 'Communication',   priority: 'low' },
  { title: 'Interview prep',         category: 'interview prep',  priority: 'critical' },
]

// ── Ensure daily tasks exist for today ──

export async function ensureDailyTasks() {
  try {
    const db = await getDB()
    if (!db) return []
    const allTasks = await db.getAll(TASK_STORE)
    const todayStr = new Date().toDateString()

    const existingToday = (allTasks || []).filter(t =>
      t && t.createdAt && new Date(t.createdAt).toDateString() === todayStr
    )
    const existingCategories = new Set(existingToday.map(t => t?.category))

    const created = []
    for (const subject of DAILY_SUBJECTS) {
      if (existingCategories.has(subject.category)) continue

      const due = new Date()
      due.setHours(20, 0, 0, 0)

      const task = {
        id: crypto.randomUUID(),
        title: subject.title,
        priority: subject.priority,
        category: subject.category,
        completed: false,
        completedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        dueTime: due.toISOString(),
        notes: '',
      }
      await saveTask(task)
      created.push(task)
    }
    return created
  } catch (err) {
    console.error('Failed to ensure daily tasks:', err)
    return []
  }
}