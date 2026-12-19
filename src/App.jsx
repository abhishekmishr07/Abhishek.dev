import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { Plus, Search, X } from 'lucide-react'
import TopBar from './components/TopBar'
import Sidebar from './components/Sidebar'
import TopThreeBar from './components/TopThreeBar'
import TopicRow from './components/TopicRow'
import TopicDrawer from './components/TopicDrawer'
import ActivityModal from './components/ActivityModal'
import TopicModal from './components/TopicModal'
import ConfirmModal from './components/ConfirmModal'
import Toast from './components/Toast'
import { createInitialState } from './data/initialRoadmap'
import {
  clearState,
  exportStateAsJson,
  loadState,
  parseImportedJson,
  saveState,
} from './utils/storage'
import {
  addDaysToKey,
  buildRevisionSchedule,
  calculateStreak,
  formatStudyDuration,
  getTodayKey,
} from './utils/dateUtils'

function fireConfetti() {
  try {
    confetti({
      particleCount: 45,
      spread: 55,
      origin: { y: 0.65 },
      colors: ['#10b981', '#06b6d4', '#f59e0b', '#e4e4e7'],
      disableForReducedMotion: true,
    })
  } catch {
    // Ignore confetti errors
  }
}

export default function App() {
  const [state, setState] = useState(() => loadState())
  const [activeTrack, setActiveTrack] = useState('fullstack') // 'fullstack' | 'dsa'
  const [selectedPhaseId, setSelectedPhaseId] = useState(() => {
    const initial = loadState()
    const first = initial.phases
      .filter((p) => p.track === 'fullstack')
      .sort((a, b) => a.order - b.order)[0]
    return first?.id || 'fs-p1'
  })
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [activityOpen, setActivityOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'todo' | 'in_progress' | 'completed' | 'resolve'
  const [drawer, setDrawer] = useState({ topicId: null, tab: 'overview' })
  const [topicModal, setTopicModal] = useState({
    open: false,
    mode: 'create',
    topic: null,
    defaultTrack: 'fullstack',
    defaultPhaseId: '',
  })
  const [confirmState, setConfirmState] = useState(null)
  const [toasts, setToasts] = useState([])

  const toastCounter = useRef(0)

  const pushToast = useCallback((message, tone = 'info') => {
    const id = ++toastCounter.current
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Theme sync
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark')
  }, [state.theme])

  // Persist to localStorage (abhishek_dev_ai_os_v2)
  useEffect(() => {
    const result = saveState(state)
    if (!result.ok && result.error) {
      pushToast(result.error, 'error')
    }
  }, [state, pushToast])

  // Ensure selectedPhaseId always belongs to activeTrack
  const trackPhases = useMemo(
    () =>
      state.phases
        .filter((p) => p.track === activeTrack)
        .sort((a, b) => a.order - b.order),
    [state.phases, activeTrack]
  )

  useEffect(() => {
    if (!trackPhases.some((p) => p.id === selectedPhaseId)) {
      setSelectedPhaseId(trackPhases[0]?.id || null)
    }
  }, [trackPhases, selectedPhaseId])

  const selectedPhase = useMemo(
    () => state.phases.find((p) => p.id === selectedPhaseId) || trackPhases[0] || null,
    [state.phases, selectedPhaseId, trackPhases]
  )

  const phaseMap = useMemo(() => {
    const map = {}
    for (const p of state.phases) map[p.id] = p
    return map
  }, [state.phases])

  const todayKey = getTodayKey()
  const todayStudiedSeconds = Number(state.studyTimeByDate[todayKey] || 0)
  const streak = useMemo(
    () => calculateStreak(state.heatmap, state.studyTimeByDate),
    [state.heatmap, state.studyTimeByDate]
  )

  const dueRevisionsCount = useMemo(() => {
    let count = 0
    for (const t of state.topics) {
      if (t.status !== 'completed' || !Array.isArray(t.revisions)) continue
      for (const rev of t.revisions) {
        if (!rev.revisedAt && rev.dueDate <= todayKey) count += 1
      }
    }
    return count
  }, [state.topics, todayKey])

  const lastActiveTopic = useMemo(() => {
    const id = state.lastActiveTopicId || state.activeTopicId
    if (!id) return null
    return state.topics.find((t) => t.id === id) || null
  }, [state.topics, state.lastActiveTopicId, state.activeTopicId])

  const drawerTopic = useMemo(
    () => (drawer.topicId ? state.topics.find((t) => t.id === drawer.topicId) || null : null),
    [state.topics, drawer.topicId]
  )

  // Topics visible in the selected category
  const phaseTopicsAll = useMemo(() => {
    if (!selectedPhase) return []
    return state.topics
      .filter((t) => t.phaseId === selectedPhase.id)
      .sort((a, b) => a.order - b.order)
  }, [state.topics, selectedPhase])

  const phaseDoneCount = phaseTopicsAll.filter((t) => t.status === 'completed').length
  const phasePercent =
    phaseTopicsAll.length > 0
      ? Math.round((phaseDoneCount / phaseTopicsAll.length) * 100)
      : 0

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return phaseTopicsAll.filter((t) => {
      if (statusFilter === 'resolve') {
        if (!(t.problems || []).some((p) => p.resolveLater)) return false
      } else if (statusFilter === 'todo' && t.status !== 'not_started') {
        return false
      } else if (statusFilter === 'in_progress' && t.status !== 'in_progress') {
        return false
      } else if (statusFilter === 'completed' && t.status !== 'completed') {
        return false
      }

      if (!q) return true
      return (
        t.title.toLowerCase().includes(q) ||
        (t.tag || '').toLowerCase().includes(q) ||
        (t.notes || '').toLowerCase().includes(q)
      )
    })
  }, [phaseTopicsAll, searchQuery, statusFilter])

  // --- Handlers ---

  const handleSelectTrack = useCallback(
    (track) => {
      setActiveTrack(track)
      const first = state.phases
        .filter((p) => p.track === track)
        .sort((a, b) => a.order - b.order)[0]
      if (first) setSelectedPhaseId(first.id)
      setSearchQuery('')
      setStatusFilter('all')
    },
    [state.phases]
  )

  const handleSelectPhase = useCallback((phaseId) => {
    setSelectedPhaseId(phaseId)
    setSearchQuery('')
    setStatusFilter('all')
  }, [])

  const handleToggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
      lastUpdated: new Date().toISOString(),
    }))
  }, [])

  const handleUpdateProfile = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
      lastUpdated: new Date().toISOString(),
    }))
  }, [])

  // Stopwatch controls
  const handleToggleStopwatch = useCallback(() => {
    const nowMs = Date.now()
    setState((prev) => {
      const sw = prev.stopwatch
      if (sw.running) {
        const added = sw.startedAt ? Math.max(0, Math.floor((nowMs - sw.startedAt) / 1000)) : 0
        return {
          ...prev,
          stopwatch: {
            elapsedSeconds: sw.elapsedSeconds + added,
            startedAt: null,
            running: false,
          },
          lastUpdated: new Date().toISOString(),
        }
      }
      return {
        ...prev,
        stopwatch: {
          ...sw,
          startedAt: nowMs,
          running: true,
        },
        lastUpdated: new Date().toISOString(),
      }
    })
  }, [])

  const handleResetStopwatch = useCallback(() => {
    setState((prev) => ({
      ...prev,
      stopwatch: { elapsedSeconds: 0, startedAt: null, running: false },
      lastUpdated: new Date().toISOString(),
    }))
  }, [])

  const handleLogStopwatch = useCallback(
    (secondsToLog) => {
      const cleanSec = Math.max(0, Math.floor(Number(secondsToLog) || 0))
      if (cleanSec <= 0) return
      const today = getTodayKey()
      setState((prev) => ({
        ...prev,
        studyTimeByDate: {
          ...prev.studyTimeByDate,
          [today]: (prev.studyTimeByDate[today] || 0) + cleanSec,
        },
        heatmap: {
          ...prev.heatmap,
          [today]: (prev.heatmap[today] || 0) + 1,
        },
        stopwatch: { elapsedSeconds: 0, startedAt: null, running: false },
        lastUpdated: new Date().toISOString(),
      }))
      pushToast(`Logged ${formatStudyDuration(cleanSec)} to today's study time.`, 'success')
    },
    [pushToast]
  )

  // Top 3 goals
  const handleUpdateGoalText = useCallback((goalId, text) => {
    setState((prev) => ({
      ...prev,
      topThreeGoals: prev.topThreeGoals.map((g) => (g.id === goalId ? { ...g, text } : g)),
      lastUpdated: new Date().toISOString(),
    }))
  }, [])

  const handleToggleGoalDone = useCallback((goalId) => {
    setState((prev) => ({
      ...prev,
      topThreeGoals: prev.topThreeGoals.map((g) =>
        g.id === goalId ? { ...g, done: !g.done } : g
      ),
      lastUpdated: new Date().toISOString(),
    }))
  }, [])

  // Topic Drawer & Active Topic
  const handleOpenDrawer = useCallback((topicId, tab = 'overview') => {
    setDrawer({ topicId, tab })
    setState((prev) => ({
      ...prev,
      lastActiveTopicId: topicId,
      lastUpdated: new Date().toISOString(),
    }))
  }, [])

  const handleResumeTopic = useCallback(
    (topicId) => {
      const target = state.topics.find((t) => t.id === topicId)
      if (!target) return
      setActiveTrack(target.track)
      setSelectedPhaseId(target.phaseId)
      setDrawer({ topicId: target.id, tab: 'overview' })
    },
    [state.topics]
  )

  const handleSetActive = useCallback(
    (topicId) => {
      const today = getTodayKey()
      const picked = state.topics.find((t) => t.id === topicId)
      setState((prev) => ({
        ...prev,
        activeTopicId: topicId,
        lastActiveTopicId: topicId,
        topics: prev.topics.map((t) => {
          if (t.id !== topicId) return t
          const days = t.targetDays && t.targetDays >= 1 ? t.targetDays : 3
          const start = t.startDate || today
          const end = t.targetEndDate || addDaysToKey(start, days)
          return {
            ...t,
            status: t.status === 'not_started' ? 'in_progress' : t.status,
            startDate: start,
            targetDays: days,
            targetEndDate: end,
          }
        }),
        lastUpdated: new Date().toISOString(),
      }))
      if (picked) pushToast(`Focusing on "${picked.title}"`, 'info')
    },
    [state.topics, pushToast]
  )

  const handleUpdateTargetDays = useCallback(
    (topicId, days) => {
      const valid = Math.max(1, Math.min(365, Math.floor(Number(days) || 1)))
      const today = getTodayKey()
      setState((prev) => ({
        ...prev,
        topics: prev.topics.map((t) =>
          t.id === topicId
            ? {
                ...t,
                startDate: today,
                targetDays: valid,
                targetEndDate: addDaysToKey(today, valid),
              }
            : t
        ),
        lastUpdated: new Date().toISOString(),
      }))
      pushToast(`Target set to ${valid} ${valid === 1 ? 'day' : 'days'}.`, 'success')
    },
    [pushToast]
  )

  const handleChangeStatus = useCallback(
    (topicId, nextStatus) => {
      const today = getTodayKey()
      let becameCompleted = false
      let completedTitle = ''

      setState((prev) => {
        const nextHeatmap = { ...prev.heatmap }
        const topics = prev.topics.map((t) => {
          if (t.id !== topicId || t.status === nextStatus) return t
          if (nextStatus === 'completed') {
            becameCompleted = true
            completedTitle = t.title
            nextHeatmap[today] = (nextHeatmap[today] || 0) + 1
            return {
              ...t,
              status: 'completed',
              completedAt: new Date().toISOString(),
              completedDateKey: today,
              revisions: buildRevisionSchedule(today),
            }
          }
          if (t.status === 'completed') {
            return {
              ...t,
              status: nextStatus,
              completedAt: null,
              completedDateKey: null,
              revisions: [],
            }
          }
          return {
            ...t,
            status: nextStatus,
            startDate: nextStatus === 'in_progress' ? t.startDate || today : t.startDate,
          }
        })
        return {
          ...prev,
          lastActiveTopicId: topicId,
          topics,
          heatmap: nextHeatmap,
          lastUpdated: new Date().toISOString(),
        }
      })

      if (becameCompleted) {
        fireConfetti()
        pushToast(`Completed "${completedTitle}". Revisions scheduled.`, 'success')
      }
    },
    [pushToast]
  )

  const handleToggleRowStatus = useCallback(
    (topicId) => {
      const target = state.topics.find((t) => t.id === topicId)
      if (!target) return
      const next = target.status === 'completed' ? 'not_started' : 'completed'
      handleChangeStatus(topicId, next)
    },
    [state.topics, handleChangeStatus]
  )

  const handleUpdateNotes = useCallback((topicId, notes) => {
    setState((prev) => ({
      ...prev,
      topics: prev.topics.map((t) => (t.id === topicId ? { ...t, notes } : t)),
      lastUpdated: new Date().toISOString(),
    }))
  }, [])

  const handleUpdateCodeSnippet = useCallback((topicId, codeSnippet) => {
    setState((prev) => ({
      ...prev,
      topics: prev.topics.map((t) => (t.id === topicId ? { ...t, codeSnippet } : t)),
      lastUpdated: new Date().toISOString(),
    }))
  }, [])

  const handleAddResource = useCallback(
    (topicId, resource) => {
      const newRes = {
        id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...resource,
      }
      setState((prev) => ({
        ...prev,
        topics: prev.topics.map((t) =>
          t.id === topicId ? { ...t, resources: [...(t.resources || []), newRes] } : t
        ),
        lastUpdated: new Date().toISOString(),
      }))
      pushToast('Resource added.', 'success')
    },
    [pushToast]
  )

  const handleDeleteResource = useCallback((topicId, resourceId) => {
    setState((prev) => ({
      ...prev,
      topics: prev.topics.map((t) =>
        t.id === topicId
          ? { ...t, resources: (t.resources || []).filter((r) => r.id !== resourceId) }
          : t
      ),
      lastUpdated: new Date().toISOString(),
    }))
  }, [])

  const handleAddVideo = useCallback(
    (topicId, video) => {
      const newId = `vid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      const newVideo = {
        id: newId,
        title: video.title,
        url: video.url,
        embedUrl: video.embedUrl,
        addedAt: new Date().toISOString(),
        timestampNote: video.timestampNote || '',
      }
      setState((prev) => ({
        ...prev,
        topics: prev.topics.map((t) =>
          t.id === topicId ? { ...t, videos: [newVideo, ...(t.videos || [])] } : t
        ),
        lastUpdated: new Date().toISOString(),
      }))
      pushToast(`Saved "${newVideo.title}".`, 'success')
      return newId
    },
    [pushToast]
  )

  const handleUpdateVideoNote = useCallback((topicId, videoId, timestampNote) => {
    setState((prev) => ({
      ...prev,
      topics: prev.topics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              videos: (t.videos || []).map((v) =>
                v.id === videoId ? { ...v, timestampNote } : v
              ),
            }
          : t
      ),
      lastUpdated: new Date().toISOString(),
    }))
  }, [])

  const handleDeleteVideo = useCallback(
    (topicId, videoId) => {
      setState((prev) => ({
        ...prev,
        topics: prev.topics.map((t) =>
          t.id === topicId
            ? { ...t, videos: (t.videos || []).filter((v) => v.id !== videoId) }
            : t
        ),
        lastUpdated: new Date().toISOString(),
      }))
      pushToast('Video removed.', 'info')
    },
    [pushToast]
  )

  const handleAddProblem = useCallback(
    (topicId, problem) => {
      const newProb = {
        id: `prob-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...problem,
      }
      setState((prev) => ({
        ...prev,
        topics: prev.topics.map((t) =>
          t.id === topicId ? { ...t, problems: [newProb, ...(t.problems || [])] } : t
        ),
        lastUpdated: new Date().toISOString(),
      }))
      pushToast('Problem logged.', 'success')
    },
    [pushToast]
  )

  const handleToggleProblemResolve = useCallback((topicId, problemId) => {
    setState((prev) => ({
      ...prev,
      topics: prev.topics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              problems: (t.problems || []).map((p) =>
                p.id === problemId ? { ...p, resolveLater: !p.resolveLater } : p
              ),
            }
          : t
      ),
      lastUpdated: new Date().toISOString(),
    }))
  }, [])

  const handleDeleteProblem = useCallback((topicId, problemId) => {
    setState((prev) => ({
      ...prev,
      topics: prev.topics.map((t) =>
        t.id === topicId
          ? { ...t, problems: (t.problems || []).filter((p) => p.id !== problemId) }
          : t
      ),
      lastUpdated: new Date().toISOString(),
    }))
  }, [])

  const handleMarkRevised = useCallback(
    (topicId, intervalDays) => {
      const today = getTodayKey()
      setState((prev) => ({
        ...prev,
        heatmap: {
          ...prev.heatmap,
          [today]: (prev.heatmap[today] || 0) + 1,
        },
        topics: prev.topics.map((t) =>
          t.id === topicId
            ? {
                ...t,
                revisions: (t.revisions || []).map((rev) =>
                  rev.intervalDays === intervalDays
                    ? { ...rev, revisedAt: new Date().toISOString() }
                    : rev
                ),
              }
            : t
        ),
        lastUpdated: new Date().toISOString(),
      }))
      pushToast(`Marked +${intervalDays}d revision done.`, 'success')
    },
    [pushToast]
  )

  const handleSaveTopicModal = useCallback(
    (payload) => {
      if (payload.id) {
        setState((prev) => ({
          ...prev,
          topics: prev.topics.map((t) =>
            t.id === payload.id
              ? {
                  ...t,
                  track: payload.track,
                  phaseId: payload.phaseId,
                  title: payload.title,
                  tag: payload.tag,
                  level: payload.level,
                }
              : t
          ),
          lastUpdated: new Date().toISOString(),
        }))
        pushToast(`Updated "${payload.title}".`, 'success')
      } else {
        setState((prev) => {
          const orders = prev.topics
            .filter((t) => t.phaseId === payload.phaseId)
            .map((t) => t.order || 0)
          const nextOrder = orders.length > 0 ? Math.max(...orders) + 1 : 1
          const newTopic = {
            id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            track: payload.track,
            phaseId: payload.phaseId,
            order: nextOrder,
            title: payload.title,
            tag: payload.tag,
            level: payload.level,
            status: 'not_started',
            startDate: null,
            targetDays: null,
            targetEndDate: null,
            completedAt: null,
            completedDateKey: null,
            notes: '',
            codeSnippet: '',
            resources: [],
            videos: [],
            problems: [],
            revisions: [],
            isCustom: true,
          }
          return {
            ...prev,
            topics: [...prev.topics, newTopic],
            lastUpdated: new Date().toISOString(),
          }
        })
        setActiveTrack(payload.track)
        setSelectedPhaseId(payload.phaseId)
        pushToast(`Added "${payload.title}".`, 'success')
      }
      setTopicModal((prev) => ({ ...prev, open: false, topic: null }))
    },
    [pushToast]
  )

  const handleConfirmAction = useCallback(() => {
    if (!confirmState) return
    if (confirmState.type === 'reset') {
      clearState()
      const fresh = createInitialState()
      setState(fresh)
      setActiveTrack('fullstack')
      setSelectedPhaseId('fs-p1')
      setSearchQuery('')
      setStatusFilter('all')
      setDrawer({ topicId: null, tab: 'overview' })
      pushToast('All data reset to defaults.', 'info')
    } else if (confirmState.type === 'delete_topic' && confirmState.topic) {
      const target = confirmState.topic
      setState((prev) => ({
        ...prev,
        activeTopicId: prev.activeTopicId === target.id ? null : prev.activeTopicId,
        lastActiveTopicId: prev.lastActiveTopicId === target.id ? null : prev.lastActiveTopicId,
        topics: prev.topics.filter((t) => t.id !== target.id),
        lastUpdated: new Date().toISOString(),
      }))
      if (drawer.topicId === target.id) setDrawer({ topicId: null, tab: 'overview' })
      pushToast(`Deleted "${target.title}".`, 'info')
    }
    setConfirmState(null)
  }, [confirmState, drawer.topicId, pushToast])

  const handleExportJson = useCallback(() => {
    try {
      exportStateAsJson(state)
      pushToast('Backup JSON exported.', 'success')
    } catch {
      pushToast('Export failed.', 'error')
    }
  }, [state, pushToast])

  const handleImportJson = useCallback(
    (text) => {
      try {
        const imported = parseImportedJson(text)
        setState(imported)
        setDrawer({ topicId: null, tab: 'overview' })
        pushToast(`Restored ${imported.topics.length} topics from backup.`, 'success')
      } catch (err) {
        pushToast(err?.message || 'Invalid JSON backup file.', 'error')
      }
    },
    [pushToast]
  )

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#F6F7F9] dark:bg-[#09090B]">
      {/* Slim Single-Row Top Bar */}
      <TopBar
        profile={state.profile}
        theme={state.theme}
        streak={streak}
        todayStudiedSeconds={todayStudiedSeconds}
        stopwatch={state.stopwatch}
        onToggleStopwatch={handleToggleStopwatch}
        onResetStopwatch={handleResetStopwatch}
        onLogStopwatch={handleLogStopwatch}
        onOpenActivity={() => setActivityOpen(true)}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        onToggleTheme={handleToggleTheme}
        onUpdateProfile={handleUpdateProfile}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onNotify={pushToast}
      />

      {/* 2-Column Split Main Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <Sidebar
          activeTrack={activeTrack}
          onSelectTrack={handleSelectTrack}
          phases={state.phases}
          topics={state.topics}
          selectedPhaseId={selectedPhase?.id || null}
          onSelectPhase={handleSelectPhase}
          dueRevisionsCount={dueRevisionsCount}
          onOpenActivity={() => setActivityOpen(true)}
          onRequestReset={() => setConfirmState({ type: 'reset' })}
          profile={state.profile}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        {/* Right Main Panel */}
        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 pb-12">
            {/* Slim Today's Top 3 + Resume Quick Button */}
            <TopThreeBar
              goals={state.topThreeGoals}
              lastActiveTopic={lastActiveTopic}
              onUpdateGoalText={handleUpdateGoalText}
              onToggleGoalDone={handleToggleGoalDone}
              onResumeTopic={handleResumeTopic}
            />

            {/* Selected Category Header + Controls */}
            {selectedPhase && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span>{activeTrack === 'fullstack' ? 'Full Stack AI' : 'DSA Mastery'}</span>
                      <span>·</span>
                      <span>{selectedPhase.level}</span>
                    </div>
                    <h2 className="mt-0.5 font-display text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                      {selectedPhase.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <div className="h-[3px] w-20 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${phasePercent}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                        {phaseDoneCount}/{phaseTopicsAll.length}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setTopicModal({
                          open: true,
                          mode: 'create',
                          topic: null,
                          defaultTrack: activeTrack,
                          defaultPhaseId: selectedPhase.id,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Add Topic
                    </button>
                  </div>
                </div>

                {/* Compact filter & search bar */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1 max-w-xs">
                    <Search
                      className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                      strokeWidth={1.5}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter topics..."
                      className="w-full rounded-md border border-[#E4E4E7] bg-white py-1.5 pl-8 pr-7 text-xs outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#111114]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                        aria-label="Clear filter"
                      >
                        <X className="h-3 w-3" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>

                  <div className="inline-flex self-start rounded-md border border-[#E4E4E7] bg-white p-0.5 sm:self-auto dark:border-white/[0.08] dark:bg-[#111114]">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'todo', label: 'Todo' },
                      { id: 'in_progress', label: 'In Progress' },
                      { id: 'completed', label: 'Done' },
                      ...(activeTrack === 'dsa' ? [{ id: 'resolve', label: 'Re-solve' }] : []),
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setStatusFilter(opt.id)}
                        className={`rounded px-2.5 py-1 text-[11px] font-medium transition ${
                          statusFilter === opt.id
                            ? 'bg-[#F2F3F5] text-zinc-900 dark:bg-white/[0.1] dark:text-zinc-50'
                            : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Single-line Topic Rows List */}
                <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white dark:border-white/[0.08] dark:bg-[#111114]">
                  {filteredTopics.length === 0 ? (
                    <div className="px-6 py-10 text-center">
                      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        No topics found
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {searchQuery || statusFilter !== 'all'
                          ? 'Try clearing your filter.'
                          : 'Click "+ Add Topic" to add your first sub-topic.'}
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E4E4E7] dark:divide-white/[0.06]">
                      {filteredTopics.map((topic) => (
                        <TopicRow
                          key={topic.id}
                          topic={topic}
                          isActive={state.activeTopicId === topic.id}
                          onToggleStatus={handleToggleRowStatus}
                          onOpenDrawer={handleOpenDrawer}
                          onSetActive={handleSetActive}
                          onEdit={(t) =>
                            setTopicModal({
                              open: true,
                              mode: 'edit',
                              topic: t,
                              defaultTrack: t.track,
                              defaultPhaseId: t.phaseId,
                            })
                          }
                          onDelete={(t) =>
                            setConfirmState({ type: 'delete_topic', topic: t })
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* 3-Tab Right-Side Topic Drawer */}
      <TopicDrawer
        topic={drawerTopic}
        phase={drawerTopic ? phaseMap[drawerTopic.phaseId] : null}
        isActive={Boolean(drawerTopic && state.activeTopicId === drawerTopic.id)}
        initialTab={drawer.tab}
        onClose={() => setDrawer({ topicId: null, tab: 'overview' })}
        onChangeStatus={handleChangeStatus}
        onSetActive={handleSetActive}
        onUpdateTargetDays={handleUpdateTargetDays}
        onUpdateNotes={handleUpdateNotes}
        onUpdateCodeSnippet={handleUpdateCodeSnippet}
        onAddResource={handleAddResource}
        onDeleteResource={handleDeleteResource}
        onAddVideo={handleAddVideo}
        onUpdateVideoNote={handleUpdateVideoNote}
        onDeleteVideo={handleDeleteVideo}
        onAddProblem={handleAddProblem}
        onToggleProblemResolve={handleToggleProblemResolve}
        onDeleteProblem={handleDeleteProblem}
        onMarkRevised={handleMarkRevised}
        onEditTopic={(t) =>
          setTopicModal({
            open: true,
            mode: 'edit',
            topic: t,
            defaultTrack: t.track,
            defaultPhaseId: t.phaseId,
          })
        }
        onDeleteTopic={(t) => setConfirmState({ type: 'delete_topic', topic: t })}
        onNotify={pushToast}
      />

      {/* Activity Heatmap & Due Revisions Modal */}
      <ActivityModal
        open={activityOpen}
        onClose={() => setActivityOpen(false)}
        heatmap={state.heatmap}
        studyTimeByDate={state.studyTimeByDate}
        streak={streak}
        todayStudiedSeconds={todayStudiedSeconds}
        topics={state.topics}
        onMarkRevised={handleMarkRevised}
        onOpenTopic={handleResumeTopic}
      />

      {/* Add / Edit Topic Modal */}
      <TopicModal
        open={topicModal.open}
        mode={topicModal.mode}
        phases={state.phases}
        initialTopic={topicModal.topic}
        defaultTrack={topicModal.defaultTrack}
        defaultPhaseId={topicModal.defaultPhaseId}
        onSave={handleSaveTopicModal}
        onClose={() => setTopicModal((prev) => ({ ...prev, open: false, topic: null }))}
      />

      {/* Confirm Reset / Delete Modal */}
      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.type === 'reset' ? 'Reset all data?' : 'Delete this topic?'}
        description={
          confirmState?.type === 'reset'
            ? 'This clears all progress, notes, videos, code snippets, stopwatch logs, and Top 3 goals from localStorage.'
            : `Remove "${confirmState?.topic?.title || ''}" along with its notes, videos, code snippets, and problem logs?`
        }
        confirmLabel={confirmState?.type === 'reset' ? 'Reset all' : 'Delete'}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      {/* Toasts */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
