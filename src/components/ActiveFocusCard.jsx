import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  ExternalLink,
  Play,
  Plus,
  Search,
  Timer,
  X,
  Youtube,
} from 'lucide-react'
import { formatShortDate, getTargetCountdown } from '../utils/dateUtils'
import { parseYouTubeUrl } from '../utils/youtube'

const STATUS_OPTIONS = [
  { id: 'not_started', label: 'Todo', icon: Circle },
  { id: 'in_progress', label: 'In progress', icon: Timer },
  { id: 'completed', label: 'Done', icon: CheckCircle2 },
]

export default function ActiveFocusCard({
  activeTopic,
  topics,
  phases,
  onSelectActiveTopic,
  onUpdateTargetDays,
  onChangeStatus,
  onOpenDrawer,
  onAddVideo,
  onPlayVideo,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [daysInput, setDaysInput] = useState('3')
  const [daysError, setDaysError] = useState('')
  const [showAddVideo, setShowAddVideo] = useState(false)
  const [vidTitle, setVidTitle] = useState('')
  const [vidUrl, setVidUrl] = useState('')
  const [vidBookmark, setVidBookmark] = useState('')
  const [vidError, setVidError] = useState('')
  const dropdownRef = useRef(null)
  const searchInputRef = useRef(null)

  useEffect(() => {
    if (activeTopic?.targetDays && activeTopic.targetDays >= 1) {
      setDaysInput(String(activeTopic.targetDays))
    } else if (!activeTopic) {
      setDaysInput('3')
    }
    setDaysError('')
    setShowAddVideo(false)
    setVidError('')
  }, [activeTopic?.id, activeTopic?.targetDays])

  useEffect(() => {
    if (!dropdownOpen) return
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [dropdownOpen])

  useEffect(() => {
    if (dropdownOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40)
    } else {
      setSearchQuery('')
    }
  }, [dropdownOpen])

  const phaseMap = useMemo(() => {
    const map = {}
    for (const p of phases) map[p.id] = p
    return map
  }, [phases])

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = q
      ? topics.filter((t) => {
          const p = phaseMap[t.phaseId]
          return (
            t.title.toLowerCase().includes(q) ||
            (t.tag && t.tag.toLowerCase().includes(q)) ||
            (p && p.title.toLowerCase().includes(q))
          )
        })
      : topics
    return list.slice(0, 60)
  }, [topics, searchQuery, phaseMap])

  const countdown = activeTopic
    ? getTargetCountdown(activeTopic.targetEndDate, activeTopic.status)
    : null

  const badgeToneClasses = {
    cyan: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400',
    amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    rose: 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
    emerald: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  }

  const handleApplyTargetDays = (e) => {
    e.preventDefault()
    if (!activeTopic) return
    const parsed = Math.floor(Number(daysInput))
    if (!Number.isFinite(parsed) || parsed < 1) {
      setDaysError('Enter at least 1 day.')
      return
    }
    if (parsed > 365) {
      setDaysError('Keep target between 1 and 365 days.')
      return
    }
    setDaysError('')
    onUpdateTargetDays(activeTopic.id, parsed)
  }

  const handleQuickAddVideo = (e) => {
    e.preventDefault()
    if (!activeTopic) return
    const parsed = parseYouTubeUrl(vidUrl)
    if (!parsed.ok) {
      setVidError(parsed.error)
      return
    }
    onAddVideo(activeTopic.id, {
      title:
        vidTitle.trim() ||
        (parsed.kind === 'playlist' ? 'YouTube study playlist' : 'Study video'),
      url: parsed.canonicalUrl,
      embedUrl: parsed.embedUrl,
      timestampNote: vidBookmark.trim(),
    })
    setVidTitle('')
    setVidUrl('')
    setVidBookmark('')
    setVidError('')
    setShowAddVideo(false)
  }

  const activePhase = activeTopic ? phaseMap[activeTopic.phaseId] : null

  return (
    <section
      aria-label="Active target"
      className={`ws-card border-l-2 p-5 sm:p-6 ${
        countdown?.isOverdue
          ? 'border-l-rose-500'
          : activeTopic?.status === 'completed'
          ? 'border-l-emerald-500'
          : 'border-l-cyan-500'
      }`}
    >
      {/* Top heading row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Active target
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Focus on one module at a time and track your target deadline.
          </p>
        </div>

        {countdown && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs font-medium tabular-nums ${
              badgeToneClasses[countdown.tone] || badgeToneClasses.cyan
            }`}
          >
            <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
            {countdown.label}
          </span>
        )}
      </div>

      {/* Single-row aligned controls on desktop */}
      <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_120px_auto_auto] lg:items-end">
        {/* Target Module dropdown */}
        <div className="relative min-w-0" ref={dropdownRef}>
          <label className="mb-1.5 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Target module
          </label>
          <button
            type="button"
            onClick={() => setDropdownOpen((v) => !v)}
            className="flex h-10 w-full items-center justify-between gap-2 rounded-md border border-[#E4E4E7] bg-[#F4F5F7] px-3 text-left text-sm text-zinc-900 transition hover:border-zinc-300 focus:border-cyan-500 focus:outline-none dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100 dark:hover:border-white/[0.16]"
          >
            <span className="min-w-0 flex-1 truncate font-medium">
              {activeTopic ? activeTopic.title : 'Select a topic to focus on...'}
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-zinc-400 transition ${
                dropdownOpen ? 'rotate-180' : ''
              }`}
              strokeWidth={1.5}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-lg border border-[#E4E4E7] bg-white shadow-xl dark:border-white/[0.12] dark:bg-[#111114]">
              <div className="flex items-center gap-2 border-b border-[#E4E4E7] px-3 py-2 dark:border-white/[0.08]">
                <Search className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.5} />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search modules..."
                  className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto p-1">
                {filteredTopics.length === 0 ? (
                  <div className="px-3 py-6 text-center text-xs text-zinc-500">
                    No matching modules found.
                  </div>
                ) : (
                  filteredTopics.map((topic) => {
                    const p = phaseMap[topic.phaseId]
                    const isSelected = activeTopic?.id === topic.id
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => {
                          onSelectActiveTopic(
                            topic.id,
                            Math.max(1, Math.floor(Number(daysInput)) || 3)
                          )
                          setDropdownOpen(false)
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left transition ${
                          isSelected
                            ? 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400'
                            : 'text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-white/[0.05]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{topic.title}</div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                            <span>{topic.track === 'dsa' ? 'DSA Mastery' : 'Full Stack AI'}</span>
                            {p && (
                              <>
                                <span>·</span>
                                <span className="font-mono tabular-nums">
                                  P{String(p.order).padStart(2, '0')}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium ${
                            topic.status === 'completed'
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                              : topic.status === 'in_progress'
                              ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                              : 'text-zinc-400 dark:text-zinc-500'
                          }`}
                        >
                          {topic.status === 'completed'
                            ? 'Done'
                            : topic.status === 'in_progress'
                            ? 'Active'
                            : 'Todo'}
                        </span>
                      </button>
                    )
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Target Days */}
        <form id="target-days-form" onSubmit={handleApplyTargetDays}>
          <label
            htmlFor="focus-target-days"
            className="mb-1.5 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
          >
            Target days
          </label>
          <input
            id="focus-target-days"
            type="number"
            min="1"
            max="365"
            value={daysInput}
            onChange={(e) => {
              setDaysInput(e.target.value)
              if (daysError) setDaysError('')
            }}
            disabled={!activeTopic}
            className="h-10 w-full rounded-md border border-[#E4E4E7] bg-[#F4F5F7] px-3 font-mono text-sm tabular-nums text-zinc-900 outline-none focus:border-cyan-500 disabled:opacity-45 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
          />
        </form>

        {/* Set button */}
        <button
          type="submit"
          form="target-days-form"
          disabled={!activeTopic}
          className="h-10 shrink-0 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          Set
        </button>

        {/* Open drawer button */}
        <button
          type="button"
          onClick={() => activeTopic && onOpenDrawer(activeTopic.id)}
          disabled={!activeTopic}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-4 text-sm font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-200 dark:hover:border-white/[0.16] dark:hover:bg-white/[0.04]"
        >
          <ExternalLink className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.5} />
          Open drawer
        </button>
      </div>

      {daysError && (
        <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{daysError}</p>
      )}

      {/* Footer metadata & segmented status toggle */}
      {activeTopic && (
        <>
          <div className="mt-5 flex flex-col gap-3 border-t border-[#E4E4E7] pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.06]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              {activePhase && (
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      activeTopic.track === 'dsa' ? 'bg-emerald-500' : 'bg-cyan-500'
                    }`}
                  />
                  <span>{activeTopic.track === 'dsa' ? 'DSA Mastery' : 'Full Stack AI'}</span>
                  <span className="font-mono tabular-nums text-zinc-400 dark:text-zinc-500">
                    P{String(activePhase.order).padStart(2, '0')}
                  </span>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Calendar className="h-3 w-3 text-zinc-400" strokeWidth={1.5} />
                {formatShortDate(activeTopic.startDate)}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <span className="font-sans text-zinc-400">Due</span>
                {formatShortDate(activeTopic.targetEndDate)}
              </span>
            </div>

            <div className="inline-flex self-start rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] p-0.5 sm:self-auto dark:border-white/[0.08] dark:bg-[#0C0C0F]">
              {STATUS_OPTIONS.map((opt) => {
                const Icon = opt.icon
                const isActive = activeTopic.status === opt.id
                const activeCls =
                  opt.id === 'completed'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    : opt.id === 'in_progress'
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                    : 'bg-white text-zinc-900 shadow-xs dark:bg-white/[0.1] dark:text-zinc-100'
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeStatus(activeTopic.id, opt.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                      isActive
                        ? activeCls
                        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Study videos strip */}
          <div className="mt-4 border-t border-[#E4E4E7] pt-4 dark:border-white/[0.06]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <Youtube className="h-3.5 w-3.5 text-rose-500" strokeWidth={1.5} />
                <span>
                  Study videos{' '}
                  <span className="font-mono tabular-nums text-zinc-400 dark:text-zinc-500">
                    ({(activeTopic.videos || []).length})
                  </span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowAddVideo((v) => !v)
                  setVidError('')
                }}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
              >
                {showAddVideo ? (
                  <>
                    <X className="h-3 w-3" strokeWidth={1.5} />
                    Cancel
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Add video
                  </>
                )}
              </button>
            </div>

            {(activeTopic.videos || []).length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {activeTopic.videos.map((vid) => (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => onPlayVideo(activeTopic.id, vid.id)}
                    className="group inline-flex max-w-full items-center gap-2 rounded-md border border-[#E4E4E7] bg-[#F4F5F7] px-2.5 py-1.5 text-left text-xs transition hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:hover:border-white/[0.16]"
                    title={vid.timestampNote ? `Bookmark: ${vid.timestampNote}` : 'Play inside app'}
                  >
                    <Play
                      className="h-3 w-3 shrink-0 text-rose-500 transition group-hover:scale-110"
                      strokeWidth={1.75}
                    />
                    <span className="max-w-[200px] truncate font-medium text-zinc-800 dark:text-zinc-200">
                      {vid.title}
                    </span>
                    {vid.timestampNote && (
                      <span className="hidden items-center gap-1 text-[11px] text-amber-600 sm:inline-flex dark:text-amber-400">
                        <Bookmark className="h-2.5 w-2.5" strokeWidth={1.5} />
                        <span className="max-w-[120px] truncate">{vid.timestampNote}</span>
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {showAddVideo && (
              <form
                onSubmit={handleQuickAddVideo}
                className="mt-3 space-y-2.5 rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] p-3 dark:border-white/[0.08] dark:bg-[#0C0C0F]"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={vidTitle}
                    onChange={(e) => setVidTitle(e.target.value)}
                    placeholder="Title (optional)"
                    className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-100"
                  />
                  <input
                    type="text"
                    value={vidUrl}
                    onChange={(e) => {
                      setVidUrl(e.target.value)
                      if (vidError) setVidError('')
                    }}
                    placeholder="https://youtube.com/watch?v=... or playlist"
                    autoFocus
                    className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 sm:col-span-2 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-100"
                  />
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={vidBookmark}
                    onChange={(e) => setVidBookmark(e.target.value)}
                    placeholder="Timestamp bookmark (e.g., Watch 14:20 for closure example)"
                    className="min-w-0 flex-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-100"
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Save video
                  </button>
                </div>
                {vidError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{vidError}</p>
                )}
              </form>
            )}
          </div>
        </>
      )}
    </section>
  )
}
