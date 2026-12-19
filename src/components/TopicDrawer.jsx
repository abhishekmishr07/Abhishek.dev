import { useEffect, useState } from 'react'
import {
  Bookmark,
  CalendarClock,
  Check,
  CheckCircle2,
  Circle,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Link2,
  ListVideo,
  Pencil,
  Play,
  Plus,
  Sparkles,
  Star,
  Target,
  Timer,
  Trash2,
  X,
  Youtube,
} from 'lucide-react'
import { formatShortDate, getTargetCountdown, getTodayKey } from '../utils/dateUtils'
import { isValidUrl, normalizeUrl } from '../utils/storage'
import { parseYouTubeUrl } from '../utils/youtube'

const DIFFICULTY_BADGE = {
  Easy: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  Medium: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  Hard: 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
}

export default function TopicDrawer({
  topic,
  phase,
  isActive,
  initialTab = 'overview',
  onClose,
  onChangeStatus,
  onSetActive,
  onUpdateTargetDays,
  onUpdateNotes,
  onUpdateCodeSnippet,
  onAddResource,
  onDeleteResource,
  onAddVideo,
  onUpdateVideoNote,
  onDeleteVideo,
  onAddProblem,
  onToggleProblemResolve,
  onDeleteProblem,
  onMarkRevised,
  onEditTopic,
  onDeleteTopic,
  onNotify,
}) {
  const [activeTab, setActiveTab] = useState(initialTab)
  const [notesDraft, setNotesDraft] = useState('')
  const [notesSaved, setNotesSaved] = useState(true)
  const [codeDraft, setCodeDraft] = useState('')
  const [codeSaved, setCodeSaved] = useState(true)
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [targetDaysDraft, setTargetDaysDraft] = useState('3')

  // Selected video inside YouTube tab
  const [selectedVideoId, setSelectedVideoId] = useState(null)
  const [vidTitle, setVidTitle] = useState('')
  const [vidUrl, setVidUrl] = useState('')
  const [vidBookmark, setVidBookmark] = useState('')
  const [vidError, setVidError] = useState('')
  const [bookmarkDraft, setBookmarkDraft] = useState('')
  const [bookmarkSaved, setBookmarkSaved] = useState(true)

  // Resource form
  const [resTitle, setResTitle] = useState('')
  const [resUrl, setResUrl] = useState('')
  const [resType, setResType] = useState('docs')
  const [resError, setResError] = useState('')

  // DSA Problem form
  const [probTitle, setProbTitle] = useState('')
  const [probUrl, setProbUrl] = useState('')
  const [probDifficulty, setProbDifficulty] = useState('Medium')
  const [probTime, setProbTime] = useState('')
  const [probApproach, setProbApproach] = useState('')
  const [probResolveLater, setProbResolveLater] = useState(false)
  const [probError, setProbError] = useState('')

  useEffect(() => {
    if (!topic) return
    setActiveTab(initialTab || 'overview')
    setNotesDraft(topic.notes || '')
    setNotesSaved(true)
    setCodeDraft(topic.codeSnippet || '')
    setCodeSaved(true)
    setTargetDaysDraft(String(topic.targetDays || 3))
    setSelectedVideoId((topic.videos || [])[0]?.id || null)
    setVidTitle('')
    setVidUrl('')
    setVidBookmark('')
    setVidError('')
    setResTitle('')
    setResUrl('')
    setResError('')
    setProbTitle('')
    setProbUrl('')
    setProbTime('')
    setProbApproach('')
    setProbResolveLater(false)
    setProbError('')
  }, [topic?.id, initialTab])

  // Ensure selectedVideoId stays valid if videos change
  useEffect(() => {
    if (!topic) return
    const videos = topic.videos || []
    if (videos.length === 0) {
      setSelectedVideoId(null)
    } else if (!videos.some((v) => v.id === selectedVideoId)) {
      setSelectedVideoId(videos[0].id)
    }
  }, [topic?.videos, selectedVideoId])

  const selectedVideo =
    topic && selectedVideoId
      ? (topic.videos || []).find((v) => v.id === selectedVideoId) || null
      : null

  useEffect(() => {
    setBookmarkDraft(selectedVideo?.timestampNote || '')
    setBookmarkSaved(true)
  }, [selectedVideo?.id])

  // Auto-save notes
  useEffect(() => {
    if (!topic) return
    if (notesDraft === (topic.notes || '')) return
    setNotesSaved(false)
    const timer = setTimeout(() => {
      onUpdateNotes(topic.id, notesDraft)
      setNotesSaved(true)
    }, 350)
    return () => clearTimeout(timer)
  }, [notesDraft, topic?.id, topic?.notes, onUpdateNotes])

  // Auto-save code snippet
  useEffect(() => {
    if (!topic) return
    if (codeDraft === (topic.codeSnippet || '')) return
    setCodeSaved(false)
    const timer = setTimeout(() => {
      onUpdateCodeSnippet(topic.id, codeDraft)
      setCodeSaved(true)
    }, 350)
    return () => clearTimeout(timer)
  }, [codeDraft, topic?.id, topic?.codeSnippet, onUpdateCodeSnippet])

  // Auto-save selected video bookmark
  useEffect(() => {
    if (!topic || !selectedVideo) return
    if (bookmarkDraft === (selectedVideo.timestampNote || '')) return
    setBookmarkSaved(false)
    const timer = setTimeout(() => {
      onUpdateVideoNote(topic.id, selectedVideo.id, bookmarkDraft)
      setBookmarkSaved(true)
    }, 350)
    return () => clearTimeout(timer)
  }, [bookmarkDraft, topic?.id, selectedVideo?.id, selectedVideo?.timestampNote, onUpdateVideoNote])

  useEffect(() => {
    if (!topic) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [topic, onClose])

  if (!topic) return null

  const aiPromptText = `Explain "${topic.title}" clearly for a MERN developer with a practical code example, common mistakes, and 3 interview questions.`
  const isDsa = topic.track === 'dsa'
  const isWide = activeTab === 'video'

  const copyText = async (text, onSuccess, message) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    onSuccess(true)
    onNotify(message, 'success')
    setTimeout(() => onSuccess(false), 1800)
  }

  const handleSetDays = () => {
    const val = Math.floor(Number(targetDaysDraft))
    if (!Number.isFinite(val) || val < 1) {
      onNotify('Target days must be at least 1.', 'error')
      return
    }
    onUpdateTargetDays(topic.id, Math.min(365, val))
  }

  const handleAddResourceSubmit = (e) => {
    e.preventDefault()
    const cleanUrl = normalizeUrl(resUrl)
    if (!cleanUrl || !isValidUrl(cleanUrl)) {
      setResError('Please enter a valid URL.')
      return
    }
    const cleanTitle = resTitle.trim() || cleanUrl.replace(/^https?:\/\/(www\.)?/, '').slice(0, 48)
    onAddResource(topic.id, { title: cleanTitle, url: cleanUrl, type: resType })
    setResTitle('')
    setResUrl('')
    setResError('')
  }

  const handleAddVideoSubmit = (e) => {
    e.preventDefault()
    const parsed = parseYouTubeUrl(vidUrl)
    if (!parsed.ok) {
      setVidError(parsed.error)
      return
    }
    const newId = onAddVideo(topic.id, {
      title:
        vidTitle.trim() ||
        (parsed.kind === 'playlist' ? 'YouTube study playlist' : 'Study video'),
      url: parsed.canonicalUrl,
      embedUrl: parsed.embedUrl,
      timestampNote: vidBookmark.trim(),
    })
    if (newId) setSelectedVideoId(newId)
    setVidTitle('')
    setVidUrl('')
    setVidBookmark('')
    setVidError('')
  }

  const handleAddProblemSubmit = (e) => {
    e.preventDefault()
    if (!probTitle.trim()) {
      setProbError('Problem title is required.')
      return
    }
    const cleanUrl = probUrl.trim() ? normalizeUrl(probUrl) : ''
    if (probUrl.trim() && !isValidUrl(cleanUrl)) {
      setProbError('Enter a valid URL or leave blank.')
      return
    }
    onAddProblem(topic.id, {
      title: probTitle.trim(),
      url: cleanUrl,
      difficulty: probDifficulty,
      timeTaken: probTime === '' ? '' : Math.max(0, Math.round(Number(probTime) || 0)),
      approach: probApproach.trim(),
      resolveLater: probResolveLater,
    })
    setProbTitle('')
    setProbUrl('')
    setProbTime('')
    setProbApproach('')
    setProbResolveLater(false)
    setProbError('')
  }

  const countdown = topic.targetEndDate
    ? getTargetCountdown(topic.targetEndDate, topic.status)
    : null
  const today = getTodayKey()
  const videos = topic.videos || []
  const selectedParsed = selectedVideo ? parseYouTubeUrl(selectedVideo.url) : null

  return (
    <div
      className="fixed inset-0 z-[75] flex justify-end bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Details for ${topic.title}`}
      onClick={onClose}
    >
      <div
        className={`animate-slide-in-right flex h-full w-full flex-col border-l border-[#E4E4E7] bg-white transition-[max-width] duration-200 dark:border-white/[0.08] dark:bg-[#09090B] ${
          isWide ? 'max-w-4xl' : 'max-w-xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E4E4E7] px-5 py-4 dark:border-white/[0.08]">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span>{phase?.shortLabel || phase?.title}</span>
              {topic.tag && (
                <>
                  <span>·</span>
                  <span>{topic.tag}</span>
                </>
              )}
              {isActive && (
                <>
                  <span>·</span>
                  <span className="text-cyan-600 dark:text-cyan-400">Active target</span>
                </>
              )}
            </div>
            <h2 className="mt-1 font-display text-lg font-semibold leading-snug tracking-tight text-zinc-900 dark:text-zinc-50">
              {topic.title}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onEditTopic(topic)}
              className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
              title="Edit topic"
              aria-label="Edit topic"
            >
              <Pencil className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => onDeleteTopic(topic)}
              className="rounded-md p-1.5 text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500"
              title="Delete topic"
              aria-label="Delete topic"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
              aria-label="Close drawer"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* 3 Clean Tabs */}
        <div className="flex gap-1 border-b border-[#E4E4E7] px-5 dark:border-white/[0.08]">
          {[
            { id: 'overview', label: 'Overview & Notes', icon: FileText },
            { id: 'video', label: `YouTube Player${videos.length ? ` (${videos.length})` : ''}`, icon: Youtube },
            {
              id: 'code',
              label: isDsa ? `Problem Log${(topic.problems || []).length ? ` (${topic.problems.length})` : ''}` : 'Code Snippet',
              icon: Code2,
            },
          ].map((tab) => {
            const Icon = tab.icon
            const selected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium transition ${
                  selected
                    ? 'border-cyan-500 text-zinc-900 dark:text-zinc-50'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* TAB 1: Overview & Notes */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              {/* Status + Target Days */}
              <div className="space-y-3.5 rounded-lg border border-[#E4E4E7] bg-[#F6F7F9] p-4 dark:border-white/[0.07] dark:bg-[#111114]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-md border border-[#E4E4E7] bg-white p-0.5 dark:border-white/[0.08] dark:bg-[#0C0C0F]">
                    {[
                      { id: 'not_started', label: 'Todo', icon: Circle },
                      { id: 'in_progress', label: 'In Progress', icon: Timer },
                      { id: 'completed', label: 'Done', icon: CheckCircle2 },
                    ].map((opt) => {
                      const Icon = opt.icon
                      const isSel = topic.status === opt.id
                      const cls =
                        opt.id === 'completed'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : opt.id === 'in_progress'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                          : 'bg-zinc-100 text-zinc-900 dark:bg-white/[0.1] dark:text-zinc-100'
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChangeStatus(topic.id, opt.id)}
                          className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition ${
                            isSel
                              ? cls
                              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>

                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => onSetActive(topic.id)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-cyan-500/40 hover:text-cyan-600 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-200 dark:hover:text-cyan-400"
                    >
                      <Target className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Set active
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E4E7] pt-3 dark:border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <label htmlFor="drawer-target-days" className="text-xs text-zinc-500 dark:text-zinc-400">
                      Target days
                    </label>
                    <input
                      id="drawer-target-days"
                      type="number"
                      min="1"
                      max="365"
                      value={targetDaysDraft}
                      onChange={(e) => setTargetDaysDraft(e.target.value)}
                      className="w-16 rounded-md border border-[#E4E4E7] bg-white px-2 py-1 font-mono text-xs tabular-nums text-zinc-900 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                    />
                    <button
                      type="button"
                      onClick={handleSetDays}
                      className="rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                    >
                      Set
                    </button>
                  </div>

                  {countdown && (
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        countdown.isOverdue
                          ? 'text-rose-600 dark:text-rose-400'
                          : countdown.tone === 'amber'
                          ? 'text-amber-600 dark:text-amber-400'
                          : countdown.tone === 'emerald'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-cyan-600 dark:text-cyan-400'
                      }`}
                    >
                      {countdown.label}
                      {topic.targetEndDate && topic.status !== 'completed' && (
                        <span className="text-zinc-400"> · Due {formatShortDate(topic.targetEndDate)}</span>
                      )}
                    </span>
                  )}
                </div>
              </div>

              {/* Spaced Repetition */}
              {topic.revisions && topic.revisions.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    <CalendarClock className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.5} />
                    Spaced repetition (+3 / +7 / +21 days)
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {topic.revisions.map((rev) => {
                      const isDue = !rev.revisedAt && rev.dueDate <= today
                      return (
                        <div
                          key={rev.intervalDays}
                          className={`rounded-lg border p-2.5 text-center ${
                            rev.revisedAt
                              ? 'border-emerald-500/25 bg-emerald-500/[0.06]'
                              : isDue
                              ? 'border-amber-500/30 bg-amber-500/[0.06]'
                              : 'border-[#E4E4E7] bg-[#F6F7F9] dark:border-white/[0.06] dark:bg-[#111114]'
                          }`}
                        >
                          <div className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100">
                            {rev.label}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] tabular-nums text-zinc-500">
                            {formatShortDate(rev.dueDate)}
                          </div>
                          {rev.revisedAt ? (
                            <span className="mt-1.5 inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                              <Check className="h-3 w-3" strokeWidth={2} /> Revised
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onMarkRevised(topic.id, rev.intervalDays)}
                              className="mt-1.5 rounded bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-white transition hover:bg-emerald-600 dark:bg-white/[0.1] dark:hover:bg-emerald-600"
                            >
                              Mark revised
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="drawer-notes" className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Notes
                  </label>
                  <span className="text-[11px] text-zinc-400">
                    {notesSaved ? 'Saved' : 'Saving...'}
                  </span>
                </div>
                <textarea
                  id="drawer-notes"
                  rows={7}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Write mental models, edge cases, key takeaways, or interview points..."
                  className="w-full resize-y rounded-lg border border-[#E4E4E7] bg-[#F6F7F9] p-3 text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
              </div>

              {/* Copy AI Prompt */}
              <div className="flex items-start justify-between gap-3 rounded-lg border border-[#E4E4E7] bg-[#F6F7F9] p-3.5 dark:border-white/[0.07] dark:bg-[#111114]">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    <Sparkles className="h-3.5 w-3.5 text-cyan-500" strokeWidth={1.5} />
                    AI study prompt
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {aiPromptText}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(aiPromptText, setCopiedPrompt, 'AI prompt copied.')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-200 dark:hover:border-white/[0.16]"
                >
                  {copiedPrompt ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Copy AI Prompt
                    </>
                  )}
                </button>
              </div>

              {/* Resource Links */}
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <Link2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Resource links ({(topic.resources || []).length})
                </h3>
                {(topic.resources || []).length > 0 && (
                  <ul className="mb-2.5 space-y-1.5">
                    {topic.resources.map((res) => (
                      <li
                        key={res.id}
                        className="flex items-center justify-between gap-2 rounded-md border border-[#E4E4E7] bg-[#F6F7F9] px-3 py-1.5 dark:border-white/[0.06] dark:bg-[#111114]"
                      >
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex min-w-0 flex-1 items-center gap-2 text-xs text-zinc-800 hover:text-cyan-600 dark:text-zinc-200 dark:hover:text-cyan-400"
                        >
                          <span className="shrink-0 text-[10px] capitalize text-zinc-400">{res.type}</span>
                          <span className="truncate font-medium">{res.title}</span>
                          <ExternalLink className="h-3 w-3 shrink-0 opacity-45" strokeWidth={1.5} />
                        </a>
                        <button
                          type="button"
                          onClick={() => onDeleteResource(topic.id, res.id)}
                          className="p-1 text-zinc-400 hover:text-rose-500"
                          aria-label="Delete resource"
                        >
                          <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <form onSubmit={handleAddResourceSubmit} className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="Title (optional)"
                    className="rounded-md border border-[#E4E4E7] bg-[#F6F7F9] px-2.5 py-1.5 text-xs outline-none focus:border-cyan-500 sm:w-36 dark:border-white/[0.08] dark:bg-[#111114]"
                  />
                  <input
                    type="text"
                    value={resUrl}
                    onChange={(e) => {
                      setResUrl(e.target.value)
                      if (resError) setResError('')
                    }}
                    placeholder="https://..."
                    className="min-w-0 flex-1 rounded-md border border-[#E4E4E7] bg-[#F6F7F9] px-2.5 py-1.5 text-xs outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#111114]"
                  />
                  <select
                    value={resType}
                    onChange={(e) => setResType(e.target.value)}
                    className="rounded-md border border-[#E4E4E7] bg-[#F6F7F9] px-2 py-1.5 text-xs outline-none dark:border-white/[0.08] dark:bg-[#111114]"
                  >
                    <option value="docs">Docs</option>
                    <option value="article">Article</option>
                    <option value="leetcode">LeetCode</option>
                    <option value="youtube">YouTube</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Add
                  </button>
                </form>
                {resError && <p className="mt-1 text-xs text-rose-500">{resError}</p>}
              </div>
            </div>
          )}

          {/* TAB 2: YouTube Study Player (16:9 side-by-side with Notes) */}
          {activeTab === 'video' && (
            <div className="space-y-4">
              {/* Add YouTube link bar */}
              <form
                onSubmit={handleAddVideoSubmit}
                className="rounded-lg border border-[#E4E4E7] bg-[#F6F7F9] p-3 dark:border-white/[0.07] dark:bg-[#111114]"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_minmax(0,1fr)_auto]">
                  <input
                    type="text"
                    value={vidTitle}
                    onChange={(e) => setVidTitle(e.target.value)}
                    placeholder="Title (optional)"
                    className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F]"
                  />
                  <input
                    type="text"
                    value={vidUrl}
                    onChange={(e) => {
                      setVidUrl(e.target.value)
                      if (vidError) setVidError('')
                    }}
                    placeholder="Paste YouTube video, Shorts, or playlist URL..."
                    className="min-w-0 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Save video
                  </button>
                </div>
                {vidError && <p className="mt-1.5 text-xs text-rose-500">{vidError}</p>}
              </form>

              {/* Saved video selector pills */}
              {videos.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {videos.map((v) => {
                    const isSel = selectedVideo?.id === v.id
                    const vParsed = parseYouTubeUrl(v.url)
                    const isPlaylist = vParsed.ok && vParsed.kind === 'playlist'
                    return (
                      <div
                        key={v.id}
                        className={`inline-flex max-w-full items-center gap-1 rounded-md border px-2 py-1 text-xs transition ${
                          isSel
                            ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                            : 'border-[#E4E4E7] bg-[#F6F7F9] text-zinc-600 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedVideoId(v.id)}
                          className="inline-flex min-w-0 items-center gap-1.5 font-medium"
                        >
                          {isPlaylist ? (
                            <ListVideo className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                          ) : (
                            <Play className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                          )}
                          <span className="max-w-[180px] truncate">{v.title}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteVideo(topic.id, v.id)}
                          className="ml-1 rounded p-0.5 text-zinc-400 hover:text-rose-500"
                          title="Delete video"
                          aria-label={`Delete ${v.title}`}
                        >
                          <X className="h-3 w-3" strokeWidth={1.75} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Responsive 16:9 player side-by-side with Notes */}
              {selectedVideo ? (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-7">
                    <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#E4E4E7] bg-black dark:border-white/[0.08]">
                      <iframe
                        key={selectedVideo.embedUrl}
                        src={selectedVideo.embedUrl}
                        title={selectedVideo.title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-[#E4E4E7] bg-[#F6F7F9] px-2.5 py-1.5 dark:border-white/[0.07] dark:bg-[#111114]">
                        <Bookmark className="h-3.5 w-3.5 shrink-0 text-amber-500" strokeWidth={1.5} />
                        <input
                          type="text"
                          value={bookmarkDraft}
                          onChange={(e) => setBookmarkDraft(e.target.value)}
                          placeholder="Timestamp bookmark (e.g., 14:20 closure example)"
                          className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-zinc-400"
                        />
                        <span className="shrink-0 text-[10px] text-zinc-400">
                          {bookmarkSaved ? 'Saved' : '...'}
                        </span>
                      </div>
                      <a
                        href={selectedParsed?.ok ? selectedParsed.canonicalUrl : selectedVideo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#E4E4E7] px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:text-zinc-900 dark:border-white/[0.08] dark:text-zinc-300 dark:hover:text-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                        Open on YouTube
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-col lg:col-span-5">
                    <div className="mb-1.5 flex items-center justify-between">
                      <label htmlFor="video-side-notes" className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        Notes (synced)
                      </label>
                      <span className="text-[11px] text-zinc-400">
                        {notesSaved ? 'Saved' : 'Saving...'}
                      </span>
                    </div>
                    <textarea
                      id="video-side-notes"
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Take notes side-by-side while watching..."
                      className="min-h-[240px] flex-1 resize-none rounded-lg border border-[#E4E4E7] bg-[#F6F7F9] p-3 text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-100"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#E4E4E7] px-6 py-12 text-center dark:border-white/[0.1]">
                  <Youtube className="h-7 w-7 text-zinc-400" strokeWidth={1.5} />
                  <p className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    No study videos saved yet
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Paste any YouTube video, Shorts, or playlist link above to watch side-by-side with your notes.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Code Snippet OR DSA Problem Log (+ optional snippet) */}
          {activeTab === 'code' && (
            <div className="space-y-5">
              {isDsa && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Problem log ({(topic.problems || []).length})
                    </h3>
                  </div>

                  {(topic.problems || []).length > 0 && (
                    <div className="space-y-2">
                      {topic.problems.map((prob) => (
                        <div
                          key={prob.id}
                          className="rounded-lg border border-[#E4E4E7] bg-[#F6F7F9] p-3 dark:border-white/[0.07] dark:bg-[#111114]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {prob.url ? (
                                  <a
                                    href={prob.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-sm font-medium text-zinc-900 hover:text-emerald-600 dark:text-zinc-100 dark:hover:text-emerald-400"
                                  >
                                    {prob.title}
                                    <ExternalLink className="h-3 w-3 opacity-50" strokeWidth={1.5} />
                                  </a>
                                ) : (
                                  <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                    {prob.title}
                                  </span>
                                )}
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                                    DIFFICULTY_BADGE[prob.difficulty] || DIFFICULTY_BADGE.Medium
                                  }`}
                                >
                                  {prob.difficulty}
                                </span>
                                {prob.timeTaken !== '' && prob.timeTaken != null && (
                                  <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                                    {prob.timeTaken}m
                                  </span>
                                )}
                              </div>
                              {prob.approach && (
                                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                  {prob.approach}
                                </p>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onToggleProblemResolve(topic.id, prob.id)}
                                className={`rounded p-1 transition ${
                                  prob.resolveLater
                                    ? 'text-amber-500'
                                    : 'text-zinc-400 hover:text-amber-500'
                                }`}
                                title="Re-solve later"
                                aria-label="Toggle re-solve"
                              >
                                <Star
                                  className={`h-3.5 w-3.5 ${prob.resolveLater ? 'fill-amber-500' : ''}`}
                                  strokeWidth={1.5}
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteProblem(topic.id, prob.id)}
                                className="rounded p-1 text-zinc-400 hover:text-rose-500"
                                aria-label="Delete problem"
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={handleAddProblemSubmit}
                    className="space-y-2.5 rounded-lg border border-[#E4E4E7] bg-[#F6F7F9] p-3 dark:border-white/[0.07] dark:bg-[#111114]"
                  >
                    <input
                      type="text"
                      value={probTitle}
                      onChange={(e) => {
                        setProbTitle(e.target.value)
                        if (probError) setProbError('')
                      }}
                      placeholder="Problem title (e.g., Container With Most Water)"
                      className="w-full rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#0C0C0F]"
                    />
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <input
                        type="text"
                        value={probUrl}
                        onChange={(e) => setProbUrl(e.target.value)}
                        placeholder="LeetCode / GFG link"
                        className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#0C0C0F]"
                      />
                      <select
                        value={probDifficulty}
                        onChange={(e) => setProbDifficulty(e.target.value)}
                        className="rounded-md border border-[#E4E4E7] bg-white px-2 py-1.5 text-xs outline-none dark:border-white/[0.08] dark:bg-[#0C0C0F]"
                      >
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                      <input
                        type="number"
                        min="0"
                        value={probTime}
                        onChange={(e) => setProbTime(e.target.value)}
                        placeholder="Time (min)"
                        className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#0C0C0F]"
                      />
                    </div>
                    <input
                      type="text"
                      value={probApproach}
                      onChange={(e) => setProbApproach(e.target.value)}
                      placeholder="Short approach note..."
                      className="w-full rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#0C0C0F]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                        <input
                          type="checkbox"
                          checked={probResolveLater}
                          onChange={(e) => setProbResolveLater(e.target.checked)}
                          className="accent-amber-500"
                        />
                        Re-solve later
                      </label>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Log problem
                      </button>
                    </div>
                    {probError && <p className="text-xs text-rose-500">{probError}</p>}
                  </form>
                </div>
              )}

              {/* Code Snippet Editor (always available!) */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label htmlFor="drawer-code-snippet" className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Code snippet {isDsa ? '(template / solution)' : ''}
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-zinc-400">
                      {codeSaved ? 'Saved' : 'Saving...'}
                    </span>
                    <button
                      type="button"
                      disabled={!codeDraft.trim()}
                      onClick={() => copyText(codeDraft, setCopiedCode, 'Code snippet copied.')}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2 py-1 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 disabled:opacity-40 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-200"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-500" strokeWidth={2} />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" strokeWidth={1.5} />
                          Copy code
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <textarea
                  id="drawer-code-snippet"
                  rows={isDsa ? 10 : 16}
                  value={codeDraft}
                  onChange={(e) => setCodeDraft(e.target.value)}
                  spellCheck={false}
                  placeholder={
                    isDsa
                      ? '// Save your clean template or optimal solution here...'
                      : '// Paste reusable code snippets, commands, or API examples here...'
                  }
                  className="w-full resize-y rounded-lg border border-[#E4E4E7] bg-[#F6F7F9] p-3.5 font-mono text-xs leading-relaxed text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100 dark:placeholder:text-zinc-600"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
