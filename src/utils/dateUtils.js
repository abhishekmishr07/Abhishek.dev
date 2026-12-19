// Local date & time utilities (YYYY-MM-DD in local timezone)

export function getTodayKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDateKey(dateKey) {
  if (!dateKey || typeof dateKey !== 'string') return null
  const parts = dateKey.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null
  return new Date(parts[0], parts[1] - 1, parts[2])
}

export function addDaysToKey(dateKey, days) {
  const date = parseDateKey(dateKey) || new Date()
  date.setDate(date.getDate() + Number(days || 0))
  return getTodayKey(date)
}

export function diffDays(fromKey, toKey) {
  const from = parseDateKey(fromKey)
  const to = parseDateKey(toKey)
  if (!from || !to) return 0
  const utcFrom = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
  const utcTo = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate())
  return Math.round((utcTo - utcFrom) / 86400000)
}

export function formatShortDate(dateKey) {
  const date = parseDateKey(dateKey)
  if (!date) return '—'
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatCompactDate(date = new Date()) {
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  })
}

export function formatClock(date = new Date()) {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

export function formatStopwatch(totalSeconds) {
  const s = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const hours = Math.floor(s / 3600)
  const mins = Math.floor((s % 3600) / 60)
  const secs = s % 60
  return [hours, mins, secs].map((n) => String(n).padStart(2, '0')).join(':')
}

export function formatStudyDuration(totalSeconds) {
  const s = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const hours = Math.floor(s / 3600)
  const mins = Math.floor((s % 3600) / 60)
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`
  if (hours > 0) return `${hours}h`
  if (mins > 0) return `${mins}m`
  if (s > 0) return `${s}s`
  return '0m'
}

export function getTargetCountdown(targetEndDate, status) {
  if (status === 'completed') {
    return { label: 'Done', tone: 'emerald', daysRemaining: 0, isOverdue: false }
  }
  if (!targetEndDate) return null

  const today = getTodayKey()
  const remaining = diffDays(today, targetEndDate)

  if (remaining > 1) {
    return { label: `${remaining}d left`, tone: 'cyan', daysRemaining: remaining, isOverdue: false }
  }
  if (remaining === 1) {
    return { label: '1d left', tone: 'amber', daysRemaining: 1, isOverdue: false }
  }
  if (remaining === 0) {
    return { label: 'Due today', tone: 'amber', daysRemaining: 0, isOverdue: false }
  }
  const overdueBy = Math.abs(remaining)
  return {
    label: `Overdue ${overdueBy}d`,
    tone: 'rose',
    daysRemaining: remaining,
    isOverdue: true,
  }
}

export function calculateStreak(heatmap = {}, studyTimeByDate = {}) {
  const hasActivity = (key) => (heatmap[key] || 0) > 0 || (studyTimeByDate[key] || 0) > 0
  const todayKey = getTodayKey()
  let cursorKey = todayKey

  if (!hasActivity(todayKey)) {
    cursorKey = addDaysToKey(todayKey, -1)
    if (!hasActivity(cursorKey)) return 0
  }

  let streak = 0
  while (hasActivity(cursorKey)) {
    streak += 1
    cursorKey = addDaysToKey(cursorKey, -1)
  }
  return streak
}

export function buildRevisionSchedule(completedDateKey) {
  const base = completedDateKey || getTodayKey()
  return [
    { intervalDays: 3, label: '+3d', dueDate: addDaysToKey(base, 3), revisedAt: null },
    { intervalDays: 7, label: '+7d', dueDate: addDaysToKey(base, 7), revisedAt: null },
    { intervalDays: 21, label: '+21d', dueDate: addDaysToKey(base, 21), revisedAt: null },
  ]
}
