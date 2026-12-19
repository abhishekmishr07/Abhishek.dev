import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import {
  Check,
  Code2,
  Filter,
  Layers,
  LayoutGrid,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import Header from './components/Header'
import StatsBar from './components/StatsBar'
import PhaseStepper from './components/PhaseStepper'
import ActiveFocusCard from './components/ActiveFocusCard'
import RevisionsAlert from './components/RevisionsAlert'
import Heatmap from './components/Heatmap'
import TopicCard from './components/TopicCard'
import TopicDrawer from './components/TopicDrawer'
import PomodoroWidget from './components/PomodoroWidget'
import TopicModal from './components/TopicModal'
import ConfirmModal from './components/ConfirmModal'
import Toast from './components/Toast'
import YouTubePlayerModal from './components/YouTubePlayerModal'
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
  getTodayKey,
} from './utils/dateUtils'

const TRACK_TABS = [
  { id: 'all', label: 'All tracks', icon: LayoutGrid },
  { id: 'fullstack', label: 'Full Stack AI', icon: Layers },
  { id: 'dsa', label: 'DSA Mastery', icon: Code2 },
]

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'not_started', label: 'Todo' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'completed', label: 'Done' },
  { id: 'resolve', label: 'Re-solve' },
]

function fireConfetti() {
  try {
    confetti({
      particleCount: 55,
      spread: 60,
      origin: { y: 0.62 },
      colors: ['#10b981', '#06b6d4', '#f59e0b', '#e4e4e7'],
      disableForReducedMotion: true,
    })
  } catch {
    // Ignore confetti errors
  }
}

export default function App() {
  const [state, setState] = useState(() => loadState())
  const [activeTrack, setActiveTrack] = useState('all') // 'all' | 'fullstack' | 'dsa'
  const [selectedPhaseId, setSelectedPhaseId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [drawerTopicId, setDrawerTopicId] = useState(null)
  const [activePlayer, setActivePlayer] = useState(null) // { topicId, videoId, minimized }

  const [topicModal, setTopicModal] = useState({
    open: false,
    mode: 'create',
    topic: null,
    defaultTrack: 'fullstack',
    defaultPhaseId: '',
  })
  const [confirmState, setConfirmState] = useState(null) // { type: 'reset' | 'delete_topic', topic? }
  const [toasts, setToasts] = useState([])

  const roadmapRef = useRef(null)
  const toastCounter = useRef(0)

  const pushToast = useCallback((message, tone = 'info') => {
    const id = ++toastCounter.current
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3400)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement
    if (state.theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [state.theme])

  // Persist to localStorage on every state update
  useEffect(() => {
    const result = saveState(state)
    if (!result.ok && result.error) {
      pushToast(result.error, 'error')
    }
  }, [state, pushToast])

  // Derived stats
  const stats = useMemo(() => {
    const fullstackTopics = state.topics.filter((t) => t.track === 'fullstack')
    const dsaTopics = state.topics.filter((t) => t.track === 'dsa')
    const fullstackDone = fullstackTopics.filter((t) => t.status === 'completed').length
    const dsaDone = dsaTopics.filter((t) => t.status === 'completed').length
    const overallTotal = state.topics.length
    const overallDone = fullstackDone + dsaDone
    const overallPercent = overallTotal > 0 ? Math.round((overallDone / overallTotal) * 100) : 0
    const fullstackPercent =
      fullstackTopics.length > 0 ? Math.round((fullstackDone / fullstackTopics.length) * 100) : 0
    const dsaPercent = dsaTopics.length > 0 ? Math.round((dsaDone / dsaTopics.length) * 100) : 0
    const streak = calculateStreak(state.heatmap)
    const todayCount = Number(state.heatmap[getTodayKey()] || 0)

    return {
      overallPercent,
      overallDone,
      overallTotal,
      fullstackDone,
      fullstackTotal: fullstackTopics.length,
      fullstackPercent,
      dsaDone,
      dsaTotal: dsaTopics.length,
      dsaPercent,
      streak,
      todayCount,
    }
  }, [state.topics, state.heatmap])

  const phaseMap = useMemo(() => {
    const map = {}
    for (const p of state.phases) map[p.id] = p
    return map
  }, [state.phases])

  const visiblePhases = useMemo(() => {
    const ordered = [...state.phases].sort((a, b) => {
      if (a.track !== b.track) return a.track === 'fullstack' ? -1 : 1
      return a.order - b.order
    })
    if (activeTrack === 'all') return ordered
    return ordered.filter((p) => p.track === activeTrack)
  }, [state.phases, activeTrack])

  // Reset selectedPhaseId if switching tracks hides it
  useEffect(() => {
    if (!selectedPhaseId) return
    const exists = visiblePhases.some((p) => p.id === selectedPhaseId)
    if (!exists) setSelectedPhaseId(null)
  }, [visiblePhases, selectedPhaseId])

  const activeTopic = useMemo(
    () => state.topics.find((t) => t.id === state.activeTopicId) || null,
    [state.topics, state.activeTopicId]
  )

  const drawerTopic = useMemo(
    () => state.topics.find((t) => t.id === drawerTopicId) || null,
    [state.topics, drawerTopicId]
  )

  const playerTopic = useMemo(
    () => (activePlayer ? state.topics.find((t) => t.id === activePlayer.topicId) || null : null),
    [state.topics, activePlayer]
  )

  const playerVideo = useMemo(
    () =>
      playerTopic && activePlayer
        ? (playerTopic.videos || []).find((v) => v.id === activePlayer.videoId) || null
        : null,
    [playerTopic, activePlayer]
  )

  // Filtered roadmap sections
  const filteredPhaseSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const candidatePhases = selectedPhaseId
      ? visiblePhases.filter((p) => p.id === selectedPhaseId)
      : visiblePhases

    return candidatePhases
      .map((phase) => {
        const phaseAllTopics = state.topics
          .filter((t) => t.phaseId === phase.id)
          .sort((a, b) => a.order - b.order)

        const matchedTopics = phaseAllTopics.filter((topic) => {
          // Status filter
          if (statusFilter === 'resolve') {
            const hasResolve = (topic.problems || []).some((p) => p.resolveLater)
            if (!hasResolve) return false
          } else if (statusFilter !== 'all' && topic.status !== statusFilter) {
            return false
          }

          // Search query
          if (!q) return true
          const inTitle = topic.title.toLowerCase().includes(q)
          const inTag = (topic.tag || '').toLowerCase().includes(q)
          const inNotes = (topic.notes || '').toLowerCase().includes(q)
          const inPhase = phase.title.toLowerCase().includes(q)
          const inProblems = (topic.problems || []).some((p) =>
            p.title.toLowerCase().includes(q)
          )
          return inTitle || inTag || inNotes || inPhase || inProblems
        })

        return {
          phase,
          totalCount: phaseAllTopics.length,
          doneCount: phaseAllTopics.filter((t) => t.status === 'completed').length,
          topics: matchedTopics,
        }
      })
      .filter((section) => {
        // Show empty phase only when no filter/search is hiding topics
        if (q || statusFilter !== 'all') {
          return section.topics.length > 0
        }
        return true
      })
  }, [visiblePhases, selectedPhaseId, state.topics, searchQuery, statusFilter])

  const totalMatchingTopics = useMemo(
    () => filteredPhaseSections.reduce((acc, s) => acc + s.topics.length, 0),
    [filteredPhaseSections]
  )

  const resolveTotalCount = useMemo(
    () =>
      state.topics.filter((t) => (t.problems || []).some((p) => p.resolveLater)).length,
    [state.topics]
  )

  // --- Handlers ---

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

  const handleSelectPhase = useCallback((phaseId) => {
    setSelectedPhaseId(phaseId)
    if (phaseId) {
      requestAnimationFrame(() => {
        const el = document.getElementById(`phase-${phaseId}`) || roadmapRef.current
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
  }, [])

  const handleSelectActiveTopic = useCallback(
    (topicId, defaultDays = 3) => {
      const todayKey = getTodayKey()
      const validDays = Math.max(1, Math.min(365, Math.floor(Number(defaultDays) || 3)))
      setState((prev) => ({
        ...prev,
        activeTopicId: topicId,
        topics: prev.topics.map((t) => {
          if (t.id !== topicId) return t
          const nextDays = t.targetDays && t.targetDays >= 1 ? t.targetDays : validDays
          const nextStart = t.startDate || todayKey
          const nextEnd = t.targetEndDate || addDaysToKey(nextStart, nextDays)
          return {
            ...t,
            status: t.status === 'not_started' ? 'in_progress' : t.status,
            startDate: nextStart,
            targetDays: nextDays,
            targetEndDate: nextEnd,
          }
        }),
        lastUpdated: new Date().toISOString(),
      }))
      const picked = state.topics.find((t) => t.id === topicId)
      if (picked) pushToast(`Focusing on "${picked.title}"`, 'info')
    },
    [state.topics, pushToast]
  )

  const handleUpdateTargetDays = useCallback(
    (topicId, days) => {
      const validDays = Math.max(1, Math.min(365, Math.floor(Number(days) || 1)))
      const todayKey = getTodayKey()
      setState((prev) => ({
        ...prev,
        topics: prev.topics.map((t) => {
          if (t.id !== topicId) return t
          const startDate = todayKey
          return {
            ...t,
            startDate,
            targetDays: validDays,
            targetEndDate: addDaysToKey(startDate, validDays),
          }
        }),
        lastUpdated: new Date().toISOString(),
      }))
      pushToast(`Target set to ${validDays} ${validDays === 1 ? 'day' : 'days'}.`, 'success')
    },
    [pushToast]
  )

  const handleChangeStatus = useCallback(
    (topicId, nextStatus) => {
      const todayKey = getTodayKey()
      let becameCompleted = false
      let completedTitle = ''

      setState((prev) => {
        const nextHeatmap = { ...prev.heatmap }
        const topics = prev.topics.map((t) => {
          if (t.id !== topicId) return t
          if (t.status === nextStatus) return t

          if (nextStatus === 'completed' && t.status !== 'completed') {
            becameCompleted = true
            completedTitle = t.title
            nextHeatmap[todayKey] = (nextHeatmap[todayKey] || 0) + 1
            return {
              ...t,
              status: 'completed',
              completedAt: new Date().toISOString(),
              completedDateKey: todayKey,
              revisions: buildRevisionSchedule(todayKey),
            }
          }

          if (nextStatus !== 'completed' && t.status === 'completed') {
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
            startDate: nextStatus === 'in_progress' ? t.startDate || todayKey : t.startDate,
          }
        })

        return {
          ...prev,
          topics,
          heatmap: nextHeatmap,
          lastUpdated: new Date().toISOString(),
        }
      })

      if (becameCompleted) {
        fireConfetti()
        pushToast(`Completed "${completedTitle}"! Revisions scheduled (+3d, +7d, +21d).`, 'success')
      }
    },
    [pushToast]
  )

  const handleUpdateNotes = useCallback((topicId, notes) => {
    setState((prev) => ({
      ...prev,
      topics: prev.topics.map((t) => (t.id === topicId ? { ...t, notes } : t)),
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
      pushToast('Resource link added.', 'success')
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
      const newVideo = {
        id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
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
      pushToast(`Saved "${newVideo.title}" to study videos.`, 'success')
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
      setActivePlayer((prev) =>
        prev && prev.topicId === topicId && prev.videoId === videoId ? null : prev
      )
      pushToast('Video removed.', 'info')
    },
    [pushToast]
  )

  const handlePlayVideo = useCallback((topicId, videoId) => {
    setActivePlayer({ topicId, videoId, minimized: false })
  }, [])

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
      pushToast('Problem logged!', 'success')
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
      const todayKey = getTodayKey()
      setState((prev) => ({
        ...prev,
        heatmap: {
          ...prev.heatmap,
          [todayKey]: (prev.heatmap[todayKey] || 0) + 1,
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
      pushToast(`Marked +${intervalDays}d revision complete (+1 streak log)!`, 'success')
    },
    [pushToast]
  )

  const handleSaveTopicModal = useCallback(
    (payload) => {
      if (payload.id) {
        // Edit existing topic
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
        // Create custom topic
        setState((prev) => {
          const siblingOrders = prev.topics
            .filter((t) => t.phaseId === payload.phaseId)
            .map((t) => t.order || 0)
          const nextOrder = siblingOrders.length > 0 ? Math.max(...siblingOrders) + 1 : 1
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
        pushToast(`Added "${payload.title}" to roadmap.`, 'success')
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
      setActiveTrack('all')
      setSelectedPhaseId(null)
      setSearchQuery('')
      setStatusFilter('all')
      setDrawerTopicId(null)
      setActivePlayer(null)
      pushToast('All data has been reset to defaults.', 'info')
    } else if (confirmState.type === 'delete_topic' && confirmState.topic) {
      const target = confirmState.topic
      setState((prev) => ({
        ...prev,
        activeTopicId: prev.activeTopicId === target.id ? null : prev.activeTopicId,
        topics: prev.topics.filter((t) => t.id !== target.id),
        lastUpdated: new Date().toISOString(),
      }))
      if (drawerTopicId === target.id) setDrawerTopicId(null)
      setActivePlayer((prev) => (prev && prev.topicId === target.id ? null : prev))
      pushToast(`Deleted "${target.title}".`, 'info')
    }
    setConfirmState(null)
  }, [confirmState, drawerTopicId, pushToast])

  const handleExportJson = useCallback(() => {
    try {
      exportStateAsJson(state)
      pushToast('Backup JSON exported successfully.', 'success')
    } catch {
      pushToast('Failed to export JSON backup.', 'error')
    }
  }, [state, pushToast])

  const handleImportJson = useCallback(
    (text) => {
      try {
        const imported = parseImportedJson(text)
        setState(imported)
        setSelectedPhaseId(null)
        setDrawerTopicId(null)
        setActivePlayer(null)
        pushToast(
          `Restored ${imported.topics.length} topics from backup!`,
          'success'
        )
      } catch (err) {
        pushToast(
          err?.message || 'Invalid JSON backup file. Please select a valid export.',
          'error'
        )
      }
    },
    [pushToast]
  )

  const handlePomodoroComplete = useCallback(
    (modeId, modeLabel) => {
      if (modeId === 'break') {
        pushToast('Break complete! Ready to jump back in?', 'info')
        return
      }
      const todayKey = getTodayKey()
      setState((prev) => ({
        ...prev,
        pomodoroSessions: (prev.pomodoroSessions || 0) + 1,
        heatmap: {
          ...prev.heatmap,
          [todayKey]: (prev.heatmap[todayKey] || 0) + 1,
        },
        lastUpdated: new Date().toISOString(),
      }))
      pushToast(`${modeLabel} session complete! Logged to your heatmap.`, 'success')
    },
    [pushToast]
  )

  const handleToggleSound = useCallback(() => {
    setState((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }))
  }, [])

  return (
    <div className="os-canvas min-h-screen w-full overflow-x-hidden pb-24">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-5 sm:px-6 sm:py-7">
        {/* 1. Header & Personal Branding */}
        <Header
          profile={state.profile}
          theme={state.theme}
          onToggleTheme={handleToggleTheme}
          onUpdateProfile={handleUpdateProfile}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onRequestReset={() => setConfirmState({ type: 'reset' })}
          onNotify={pushToast}
        />

        {/* 2. Top Stats Strip (4 KPI Cards) */}
        <StatsBar stats={stats} />

        {/* 3. Today's Revisions Alert (shows only when due/overdue) */}
        <RevisionsAlert
          topics={state.topics}
          onMarkRevised={handleMarkRevised}
          onOpenDrawer={setDrawerTopicId}
        />

        {/* 4. Pinned Active Focus Tracker */}
        <ActiveFocusCard
          activeTopic={activeTopic}
          topics={state.topics}
          phases={state.phases}
          onSelectActiveTopic={handleSelectActiveTopic}
          onUpdateTargetDays={handleUpdateTargetDays}
          onChangeStatus={handleChangeStatus}
          onOpenDrawer={setDrawerTopicId}
          onAddVideo={handleAddVideo}
          onPlayVideo={handlePlayVideo}
        />

        {/* 5. Dual-Mode Switcher + Add Custom Topic */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Roadmap track switcher"
            className="inline-flex w-full overflow-x-auto rounded-lg border border-[#E4E4E7] bg-white p-1 sm:w-auto dark:border-white/[0.08] dark:bg-[#111114]"
          >
            {TRACK_TABS.map((tab) => {
              const Icon = tab.icon
              const isSelected = activeTrack === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveTrack(tab.id)
                    setSelectedPhaseId(null)
                  }}
                  className={`inline-flex flex-1 shrink-0 items-center justify-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition sm:flex-initial ${
                    isSelected
                      ? 'bg-[#F4F5F7] text-zinc-900 shadow-xs dark:bg-white/[0.1] dark:text-zinc-50'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {tab.label}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              setTopicModal({
                open: true,
                mode: 'create',
                topic: null,
                defaultTrack: activeTrack === 'dsa' ? 'dsa' : 'fullstack',
                defaultPhaseId: selectedPhaseId || '',
              })
            }
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
            Add topic
          </button>
        </div>

        {/* 6. Sequence-Wise Phase Stepper */}
        <PhaseStepper
          phases={visiblePhases}
          topics={state.topics}
          selectedPhaseId={selectedPhaseId}
          activeTrack={activeTrack}
          onSelectPhase={handleSelectPhase}
        />

        {/* 7. Consistency Heatmap */}
        <Heatmap
          heatmap={state.heatmap}
          streak={stats.streak}
          pomodoroSessions={state.pomodoroSessions}
        />

        {/* 8. Search & Status Filter Bar */}
        <section
          ref={roadmapRef}
          aria-label="Roadmap modules"
          className="scroll-mt-4 space-y-5"
        >
          <div className="ws-card flex flex-col gap-3 p-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative max-w-md flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                strokeWidth={1.5}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics, tags, notes, or problems..."
                className="w-full rounded-md border border-[#E4E4E7] bg-[#F4F5F7] py-2 pl-9 pr-8 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500">
                <Filter className="h-3 w-3" strokeWidth={1.5} />
                Status
              </span>
              <div className="inline-flex flex-wrap rounded-md border border-[#E4E4E7] bg-[#F4F5F7] p-0.5 dark:border-white/[0.08] dark:bg-[#0C0C0F]">
                {STATUS_FILTERS.map((f) => {
                  const isSelected = statusFilter === f.id
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id)}
                      className={`rounded px-2.5 py-1 text-xs font-medium transition ${
                        isSelected
                          ? f.id === 'resolve'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                            : f.id === 'completed'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-white text-zinc-900 shadow-xs dark:bg-white/[0.1] dark:text-zinc-100'
                          : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {f.label}
                      {f.id === 'resolve' && resolveTotalCount > 0 && (
                        <span className="ml-1 font-mono text-[11px] tabular-nums opacity-80">
                          {resolveTotalCount}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
              <span className="font-mono text-xs tabular-nums text-zinc-400 dark:text-zinc-500">
                {totalMatchingTopics} shown
              </span>
            </div>
          </div>

          {/* Phase Sections */}
          {filteredPhaseSections.length === 0 ? (
            <div className="ws-card flex flex-col items-center justify-center px-6 py-14 text-center">
              <Sparkles className="h-6 w-6 text-zinc-400" strokeWidth={1.5} />
              <h3 className="mt-3 font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                No matching topics
              </h3>
              <p className="mt-1 max-w-sm text-xs text-zinc-500 dark:text-zinc-400">
                {statusFilter === 'resolve'
                  ? 'Star any DSA problem inside a topic drawer to queue it for re-solving.'
                  : 'Try clearing your search query or switching the status filter back to All.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setStatusFilter('all')
                  setSelectedPhaseId(null)
                }}
                className="mt-4 rounded-md border border-[#E4E4E7] bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-200 dark:hover:border-white/[0.16]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredPhaseSections.map(({ phase, topics, doneCount, totalCount }) => {
                const isPhaseDone = totalCount > 0 && doneCount === totalCount
                const phasePercent =
                  totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0
                const isDsa = phase.track === 'dsa'
                const phaseCode = String(phase.order).padStart(2, '0')

                return (
                  <div
                    key={phase.id}
                    id={`phase-${phase.id}`}
                    className="ws-card scroll-mt-4 p-5"
                  >
                    {/* Phase Header */}
                    <div className="mb-4 flex flex-col gap-3 border-b border-[#E4E4E7] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.06]">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-mono text-xs font-medium tabular-nums ${
                            isPhaseDone
                              ? 'bg-emerald-500 text-white'
                              : isDsa
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                              : 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400'
                          }`}
                        >
                          {isPhaseDone ? <Check className="h-4 w-4" strokeWidth={2.25} /> : phaseCode}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                            <span>{isDsa ? 'DSA Mastery' : 'Full Stack AI'}</span>
                            <span>·</span>
                            <span className="font-mono tabular-nums">Phase {phaseCode}</span>
                            <span>·</span>
                            <span>{phase.level}</span>
                            {isPhaseDone && (
                              <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                                Complete
                              </span>
                            )}
                          </div>
                          <h3 className="mt-0.5 font-display text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                            {phase.title}
                          </h3>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="h-[3px] w-24 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/[0.06]">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isPhaseDone || isDsa ? 'bg-emerald-500' : 'bg-cyan-500'
                              }`}
                              style={{ width: `${phasePercent}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                            {doneCount}/{totalCount}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setTopicModal({
                              open: true,
                              mode: 'create',
                              topic: null,
                              defaultTrack: phase.track,
                              defaultPhaseId: phase.id,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
                          title={`Add topic to ${phase.title}`}
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Phase Topics Grid */}
                    {topics.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-[#E4E4E7] px-4 py-6 text-center text-xs text-zinc-500 dark:border-white/[0.08]">
                        No topics in this phase yet.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {topics.map((topic) => (
                          <TopicCard
                            key={topic.id}
                            topic={topic}
                            isActive={state.activeTopicId === topic.id}
                            onSetActive={handleSelectActiveTopic}
                            onChangeStatus={handleChangeStatus}
                            onOpenDrawer={setDrawerTopicId}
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
                )
              })}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E4E7] pt-4 text-xs text-zinc-400 dark:border-white/[0.06] dark:text-zinc-500">
          <span>Abhishek&apos;s Dev &amp; AI OS · Stored locally in your browser</span>
          <span className="font-mono tabular-nums">
            {stats.overallDone}/{stats.overallTotal} complete
          </span>
        </footer>
      </div>

      {/* Topic Drawer */}
      <TopicDrawer
        topic={drawerTopic}
        phase={drawerTopic ? phaseMap[drawerTopic.phaseId] : null}
        isActive={Boolean(drawerTopic && state.activeTopicId === drawerTopic.id)}
        onClose={() => setDrawerTopicId(null)}
        onChangeStatus={handleChangeStatus}
        onSetActive={handleSelectActiveTopic}
        onUpdateTargetDays={handleUpdateTargetDays}
        onUpdateNotes={handleUpdateNotes}
        onAddResource={handleAddResource}
        onDeleteResource={handleDeleteResource}
        onAddVideo={handleAddVideo}
        onUpdateVideoNote={handleUpdateVideoNote}
        onDeleteVideo={handleDeleteVideo}
        onPlayVideo={handlePlayVideo}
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
        title={
          confirmState?.type === 'reset'
            ? 'Reset all data?'
            : 'Delete this topic?'
        }
        description={
          confirmState?.type === 'reset'
            ? 'This will clear all your progress, custom topics, notes, problem logs, heatmap history, and profile photo from localStorage and restore the default syllabus. Export a JSON backup first if you want to keep your data.'
            : `Are you sure you want to permanently remove "${confirmState?.topic?.title || ''}" along with its notes, resources, and problem logs?`
        }
        confirmLabel={confirmState?.type === 'reset' ? 'Reset Everything' : 'Delete Topic'}
        tone="rose"
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      {/* Floating Pomodoro Timer */}
      <PomodoroWidget
        soundEnabled={state.soundEnabled}
        onToggleSound={handleToggleSound}
        onSessionComplete={handlePomodoroComplete}
        sessionsCompleted={state.pomodoroSessions}
      />

      {/* Embedded YouTube Split-View Study Player */}
      <YouTubePlayerModal
        topic={playerTopic}
        video={playerVideo}
        minimized={Boolean(activePlayer?.minimized)}
        onSelectVideo={handlePlayVideo}
        onToggleMinimize={() =>
          setActivePlayer((prev) => (prev ? { ...prev, minimized: !prev.minimized } : null))
        }
        onClose={() => setActivePlayer(null)}
        onUpdateNotes={handleUpdateNotes}
        onUpdateVideoNote={handleUpdateVideoNote}
      />

      {/* Toasts */}
      <Toast
        toasts={toasts}
        onDismiss={dismissToast}
        offsetBottom={Boolean(playerTopic && playerVideo && activePlayer?.minimized)}
      />
    </div>
  )
}
