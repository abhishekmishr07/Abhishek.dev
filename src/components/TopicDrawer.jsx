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
  onClose,
  onChangeStatus,
  onSetActive,
  onUpdateTargetDays,
  onUpdateNotes,
  onAddResource,
  onDeleteResource,
  onAddVideo,
  onUpdateVideoNote,
  onDeleteVideo,
  onPlayVideo,
  onAddProblem,
  onToggleProblemResolve,
  onDeleteProblem,
  onMarkRevised,
  onEditTopic,
  onDeleteTopic,
  onNotify,
}) {
  const [notesDraft, setNotesDraft] = useState('')
  const [notesSaved, setNotesSaved] = useState(true)
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [targetDaysDraft, setTargetDaysDraft] = useState('3')

  const [resTitle, setResTitle] = useState('')
  const [resUrl, setResUrl] = useState('')
  const [resType, setResType] = useState('docs')
  const [resError, setResError] = useState('')

  const [vidTitle, setVidTitle] = useState('')
  const [vidUrl, setVidUrl] = useState('')
  const [vidTimestampNote, setVidTimestampNote] = useState('')
  const [vidError, setVidError] = useState('')
  const [editingVideoId, setEditingVideoId] = useState(null)
  const [editingNoteDraft, setEditingNoteDraft] = useState('')

  const [probTitle, setProbTitle] = useState('')
  const [probUrl, setProbUrl] = useState('')
  const [probDifficulty, setProbDifficulty] = useState('Medium')
  const [probTime, setProbTime] = useState('')
  const [probApproach, setProbApproach] = useState('')
  const [probResolveLater, setProbResolveLater] = useState(false)
  const [probError, setProbError] = useState('')

  useEffect(() => {
    if (!topic) return
    setNotesDraft(topic.notes || '')
    setNotesSaved(true)
    setTargetDaysDraft(String(topic.targetDays || 3))
    setResTitle('')
    setResUrl('')
    setResError('')
    setVidTitle('')
    setVidUrl('')
    setVidTimestampNote('')
    setVidError('')
    setEditingVideoId(null)
    setEditingNoteDraft('')
    setProbTitle('')
    setProbUrl('')
    setProbTime('')
    setProbApproach('')
    setProbResolveLater(false)
    setProbError('')
  }, [topic?.id])

  useEffect(() => {
    if (!topic) return
    if (notesSaved && topic.notes !== notesDraft) {
      setNotesDraft(topic.notes || '')
    }
  }, [topic?.notes])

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

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(aiPromptText)
      setCopiedPrompt(true)
      onNotify('AI prompt copied to clipboard.', 'success')
      setTimeout(() => setCopiedPrompt(false), 1800)
    } catch {
      try {
        const textarea = document.createElement('textarea')
        textarea.value = aiPromptText
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
        setCopiedPrompt(true)
        onNotify('AI prompt copied to clipboard.', 'success')
        setTimeout(() => setCopiedPrompt(false), 1800)
      } catch {
        onNotify('Could not copy automatically. Please copy manually.', 'error')
      }
    }
  }

  const handleAddResourceSubmit = (e) => {
    e.preventDefault()
    const cleanUrl = normalizeUrl(resUrl)
    if (!cleanUrl || !isValidUrl(cleanUrl)) {
      setResError('Please enter a valid URL (e.g., https://react.dev).')
      return
    }
    const cleanTitle = resTitle.trim() || cleanUrl.replace(/^https?:\/\/(www\.)?/, '').slice(0, 48)
    onAddResource(topic.id, {
      title: cleanTitle,
      url: cleanUrl,
      type: resType,
    })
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
    const defaultTitle =
      parsed.kind === 'playlist' ? 'YouTube study playlist' : 'Study video'
    onAddVideo(topic.id, {
      title: vidTitle.trim() || defaultTitle,
      url: parsed.canonicalUrl,
      embedUrl: parsed.embedUrl,
      timestampNote: vidTimestampNote.trim(),
    })
    setVidTitle('')
    setVidUrl('')
    setVidTimestampNote('')
    setVidError('')
  }

  const handleSaveVideoNote = (videoId) => {
    onUpdateVideoNote(topic.id, videoId, editingNoteDraft.trim())
    setEditingVideoId(null)
    setEditingNoteDraft('')
  }

  const handleAddProblemSubmit = (e) => {
    e.preventDefault()
    if (!probTitle.trim()) {
      setProbError('Problem title is required.')
      return
    }
    const cleanUrl = probUrl.trim() ? normalizeUrl(probUrl) : ''
    if (probUrl.trim() && !isValidUrl(cleanUrl)) {
      setProbError('Please enter a valid problem URL or leave it blank.')
      return
    }
    if (probTime !== '' && (Number.isNaN(Number(probTime)) || Number(probTime) < 0)) {
      setProbError('Time taken must be 0 or greater.')
      return
    }
    onAddProblem(topic.id, {
      title: probTitle.trim(),
      url: cleanUrl,
      difficulty: probDifficulty,
      timeTaken: probTime === '' ? '' : Math.round(Number(probTime)),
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

  const handleSetDays = () => {
    const val = Math.floor(Number(targetDaysDraft))
    if (!Number.isFinite(val) || val < 1) {
      onNotify('Target days must be at least 1.', 'error')
      return
    }
    onUpdateTargetDays(topic.id, Math.min(365, val))
  }

  const countdown = topic.targetEndDate
    ? getTargetCountdown(topic.targetEndDate, topic.status)
    : null
  const today = getTodayKey()

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Details for ${topic.title}`}
      onClick={onClose}
    >
      <div
        className="animate-slide-in-right flex h-full w-full max-w-xl flex-col border-l border-[#E4E4E7] bg-white shadow-2xl dark:border-white/[0.08] dark:bg-[#09090B]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E4E4E7] px-6 py-5 dark:border-white/[0.08]">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    topic.track === 'dsa' ? 'bg-emerald-500' : 'bg-cyan-500'
                  }`}
                />
                {topic.track === 'dsa' ? 'DSA Mastery' : 'Full Stack AI'}
              </span>
              {phase && (
                <>
                  <span>·</span>
                  <span className="font-mono tabular-nums">
                    Phase {String(phase.order).padStart(2, '0')}
                  </span>
                </>
              )}
              {topic.tag && (
                <>
                  <span>·</span>
                  <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                    {topic.tag}
                  </span>
                </>
              )}
            </div>
            <h2 className="mt-1.5 font-display text-lg font-semibold leading-snug tracking-tight text-zinc-900 dark:text-zinc-50">
              {topic.title}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onEditTopic(topic)}
              className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
              title="Edit topic"
            >
              <Pencil className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => onDeleteTopic(topic)}
              className="rounded-md p-1.5 text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500"
              title="Delete topic"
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

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Status + Focus + Target days */}
          <div className="space-y-3.5 rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] p-4 dark:border-white/[0.07] dark:bg-[#111114]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-md border border-[#E4E4E7] bg-white p-0.5 dark:border-white/[0.08] dark:bg-[#0C0C0F]">
                {[
                  { id: 'not_started', label: 'Todo', icon: Circle },
                  { id: 'in_progress', label: 'In progress', icon: Timer },
                  { id: 'completed', label: 'Done', icon: CheckCircle2 },
                ].map((opt) => {
                  const Icon = opt.icon
                  const selected = topic.status === opt.id
                  const activeCls =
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
                        selected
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

              {!isActive ? (
                <button
                  type="button"
                  onClick={() => onSetActive(topic.id)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-cyan-500/50 hover:text-cyan-600 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-200 dark:hover:text-cyan-400"
                >
                  <Target className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Set as active
                </button>
              ) : (
                <span className="rounded-md bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-700 dark:text-cyan-400">
                  Focused
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E4E7] pt-3 dark:border-white/[0.06]">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="drawer-target-days"
                  className="text-xs text-zinc-500 dark:text-zinc-400"
                >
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
                    <span className="text-zinc-400 dark:text-zinc-500">
                      {' '}· {formatShortDate(topic.targetEndDate)}
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>

          {/* AI Prompt */}
          <div className="rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] p-4 dark:border-white/[0.07] dark:bg-[#111114]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                <Sparkles className="h-3.5 w-3.5 text-cyan-500" strokeWidth={1.5} />
                AI study prompt
              </div>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-200 dark:hover:border-white/[0.16]"
              >
                {copiedPrompt ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.75} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.5} />
                    Copy prompt
                  </>
                )}
              </button>
            </div>
            <p className="mt-2.5 rounded-md border border-[#E4E4E7] bg-white p-3 font-mono text-[11px] leading-relaxed text-zinc-600 dark:border-white/[0.06] dark:bg-[#0C0C0F] dark:text-zinc-300">
              {aiPromptText}
            </p>
          </div>

          {/* Spaced Repetition */}
          {topic.revisions && topic.revisions.length > 0 && (
            <section>
              <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <CalendarClock className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.5} />
                Spaced repetition schedule
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                {topic.revisions.map((rev) => {
                  const isDue = !rev.revisedAt && rev.dueDate <= today
                  return (
                    <div
                      key={rev.intervalDays}
                      className={`rounded-lg border p-3 text-center ${
                        rev.revisedAt
                          ? 'border-emerald-500/25 bg-emerald-500/[0.06]'
                          : isDue
                          ? 'border-amber-500/30 bg-amber-500/[0.06]'
                          : 'border-[#E4E4E7] bg-[#F4F5F7] dark:border-white/[0.07] dark:bg-[#111114]'
                      }`}
                    >
                      <div className="font-mono text-xs font-medium text-zinc-900 dark:text-zinc-100">
                        {rev.label}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                        {formatShortDate(rev.dueDate)}
                      </div>
                      {rev.revisedAt ? (
                        <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          <Check className="h-3 w-3" strokeWidth={2} /> Revised
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onMarkRevised(topic.id, rev.intervalDays)}
                          className="mt-2 rounded-md bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-white transition hover:bg-emerald-600 dark:bg-white/[0.1] dark:text-zinc-100 dark:hover:bg-emerald-600"
                        >
                          Mark revised
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* Key Notes */}
          <section>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="topic-notes-textarea"
                className="text-xs font-medium text-zinc-500 dark:text-zinc-400"
              >
                Key notes &amp; takeaways
              </label>
              <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                {notesSaved ? 'Saved' : 'Saving...'}
              </span>
            </div>
            <textarea
              id="topic-notes-textarea"
              rows={5}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Write mental models, edge cases, snippets, or interview takeaways..."
              className="w-full resize-y rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] p-3 text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </section>

          {/* Study Videos (YouTube) */}
          <section>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <Youtube className="h-3.5 w-3.5 text-rose-500" strokeWidth={1.5} />
                Study videos (YouTube)
                <span className="font-mono tabular-nums text-zinc-400">
                  ({(topic.videos || []).length})
                </span>
              </h3>
              <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                Split-view player
              </span>
            </div>

            {(topic.videos || []).length > 0 && (
              <div className="mb-3 space-y-2.5">
                {topic.videos.map((vid) => {
                  const parsed = parseYouTubeUrl(vid.url)
                  const thumb = parsed.ok ? parsed.thumbnailUrl : null
                  const isPlaylist = parsed.ok && parsed.kind === 'playlist'
                  const isEditingNote = editingVideoId === vid.id

                  return (
                    <div
                      key={vid.id}
                      className="rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] p-3 transition hover:border-zinc-300 dark:border-white/[0.07] dark:bg-[#111114] dark:hover:border-white/[0.14]"
                    >
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => onPlayVideo(topic.id, vid.id)}
                          className="group relative h-16 w-28 shrink-0 overflow-hidden rounded-md border border-[#E4E4E7] bg-zinc-900 dark:border-white/[0.08]"
                          title="Play inside app"
                        >
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={vid.title}
                              className="h-full w-full object-cover opacity-90 transition group-hover:opacity-75"
                              loading="lazy"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-rose-400">
                              <ListVideo className="h-4 w-4" strokeWidth={1.5} />
                              <span className="text-[10px] font-medium">Playlist</span>
                            </div>
                          )}
                          <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-zinc-900 shadow-sm transition group-hover:scale-105">
                              <Play className="h-3.5 w-3.5 translate-x-[0.5px] fill-zinc-900" />
                            </span>
                          </span>
                        </button>

                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                  {vid.title}
                                </span>
                                {isPlaylist && (
                                  <span className="shrink-0 rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-600 dark:text-rose-400">
                                    Playlist
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-0.5">
                              <a
                                href={parsed.ok ? parsed.canonicalUrl : vid.url}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded p-1 text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-white/[0.06] dark:hover:text-zinc-200"
                                title="Open on YouTube"
                                aria-label="Open on YouTube"
                              >
                                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </a>
                              <button
                                type="button"
                                onClick={() => onDeleteVideo(topic.id, vid.id)}
                                className="rounded p-1 text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                                title="Delete video"
                                aria-label={`Delete ${vid.title}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onPlayVideo(topic.id, vid.id)}
                              className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                            >
                              <Play className="h-3 w-3 fill-current" />
                              Play inside app
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingVideoId(vid.id)
                                setEditingNoteDraft(vid.timestampNote || '')
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2 py-1 text-xs text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-300 dark:hover:border-white/[0.16]"
                            >
                              <Bookmark className="h-3 w-3" strokeWidth={1.5} />
                              {vid.timestampNote ? 'Edit bookmark' : 'Bookmark'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {isEditingNote ? (
                        <div className="mt-2.5 flex items-center gap-1.5 border-t border-[#E4E4E7] pt-2.5 dark:border-white/[0.06]">
                          <input
                            type="text"
                            value={editingNoteDraft}
                            onChange={(e) => setEditingNoteDraft(e.target.value)}
                            placeholder="e.g., Watch 14:20 for closure example"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveVideoNote(vid.id)
                              if (e.key === 'Escape') setEditingVideoId(null)
                            }}
                            className="min-w-0 flex-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-zinc-900 outline-none focus:border-amber-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveVideoNote(vid.id)}
                            className="rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingVideoId(null)}
                            className="rounded-md p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                            aria-label="Cancel bookmark edit"
                          >
                            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      ) : (
                        vid.timestampNote && (
                          <div className="mt-2.5 flex items-start gap-1.5 rounded-md bg-amber-500/[0.08] px-2.5 py-1.5 text-xs text-amber-700 dark:text-amber-300">
                            <Bookmark className="mt-0.5 h-3 w-3 shrink-0" strokeWidth={1.5} />
                            <span>{vid.timestampNote}</span>
                          </div>
                        )
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            <form
              onSubmit={handleAddVideoSubmit}
              className="space-y-2.5 rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] p-3 dark:border-white/[0.07] dark:bg-[#111114]"
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={vidTitle}
                  onChange={(e) => setVidTitle(e.target.value)}
                  placeholder="Video title (optional)"
                  className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                />
                <input
                  type="text"
                  value={vidTimestampNote}
                  onChange={(e) => setVidTimestampNote(e.target.value)}
                  placeholder="Bookmark note (optional)"
                  className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={vidUrl}
                  onChange={(e) => {
                    setVidUrl(e.target.value)
                    if (vidError) setVidError('')
                  }}
                  placeholder="Paste YouTube video, shorts, or playlist URL..."
                  className="min-w-0 flex-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Add
                </button>
              </div>
              {vidError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{vidError}</p>
              )}
            </form>
          </section>

          {/* Resource Links */}
          <section>
            <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <Link2 className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.5} />
              Resources
              <span className="font-mono tabular-nums text-zinc-400">
                ({(topic.resources || []).length})
              </span>
            </h3>

            {(topic.resources || []).length > 0 && (
              <ul className="mb-3 space-y-1.5">
                {topic.resources.map((res) => (
                  <li
                    key={res.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] px-3 py-2 dark:border-white/[0.07] dark:bg-[#111114]"
                  >
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-w-0 flex-1 items-center gap-2 text-xs font-medium text-zinc-800 transition hover:text-cyan-600 dark:text-zinc-200 dark:hover:text-cyan-400"
                    >
                      <span className="shrink-0 rounded bg-zinc-200/80 px-1.5 py-0.5 text-[10px] capitalize text-zinc-600 dark:bg-white/[0.06] dark:text-zinc-400">
                        {res.type}
                      </span>
                      <span className="truncate">{res.title}</span>
                      <ExternalLink className="h-3 w-3 shrink-0 opacity-50" strokeWidth={1.5} />
                    </a>
                    <button
                      type="button"
                      onClick={() => onDeleteResource(topic.id, res.id)}
                      className="shrink-0 rounded p-1 text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                      aria-label="Remove resource"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form
              onSubmit={handleAddResourceSubmit}
              className="space-y-2 rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] p-3 dark:border-white/[0.07] dark:bg-[#111114]"
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  placeholder="Title (optional)"
                  className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 sm:col-span-2 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                />
                <select
                  value={resType}
                  onChange={(e) => setResType(e.target.value)}
                  className="rounded-md border border-[#E4E4E7] bg-white px-2 py-1.5 text-xs text-zinc-900 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                >
                  <option value="docs">Docs</option>
                  <option value="youtube">YouTube</option>
                  <option value="leetcode">LeetCode</option>
                  <option value="article">Article</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={resUrl}
                  onChange={(e) => {
                    setResUrl(e.target.value)
                    if (resError) setResError('')
                  }}
                  placeholder="https://..."
                  className="min-w-0 flex-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-200 dark:hover:border-white/[0.16]"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Add
                </button>
              </div>
              {resError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{resError}</p>
              )}
            </form>
          </section>

          {/* DSA Problem Log */}
          {topic.track === 'dsa' && (
            <section>
              <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <Code2 className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.5} />
                Problem log
                <span className="font-mono tabular-nums text-zinc-400">
                  ({(topic.problems || []).length})
                </span>
              </h3>

              {(topic.problems || []).length > 0 && (
                <div className="mb-3 space-y-2">
                  {topic.problems.map((prob) => (
                    <div
                      key={prob.id}
                      className="rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] p-3 dark:border-white/[0.07] dark:bg-[#111114]"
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
                              <span className="rounded bg-zinc-200/70 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-zinc-600 dark:bg-white/[0.06] dark:text-zinc-400">
                                {prob.timeTaken}m
                              </span>
                            )}
                          </div>
                          {prob.approach && (
                            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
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
                            title={
                              prob.resolveLater ? 'Marked to re-solve later' : 'Mark to re-solve later'
                            }
                            aria-label="Toggle re-solve later"
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${prob.resolveLater ? 'fill-amber-500' : ''}`}
                              strokeWidth={1.5}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProblem(topic.id, prob.id)}
                            className="rounded p-1 text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500"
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
                className="space-y-2.5 rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] p-3 dark:border-white/[0.07] dark:bg-[#111114]"
              >
                <input
                  type="text"
                  value={probTitle}
                  onChange={(e) => {
                    setProbTitle(e.target.value)
                    if (probError) setProbError('')
                  }}
                  placeholder="Problem title (e.g., Container With Most Water)"
                  className="w-full rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={probUrl}
                    onChange={(e) => setProbUrl(e.target.value)}
                    placeholder="LeetCode / GFG link"
                    className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                  />
                  <select
                    value={probDifficulty}
                    onChange={(e) => setProbDifficulty(e.target.value)}
                    className="rounded-md border border-[#E4E4E7] bg-white px-2 py-1.5 text-xs text-zinc-900 outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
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
                    className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                  />
                </div>
                <textarea
                  rows={2}
                  value={probApproach}
                  onChange={(e) => setProbApproach(e.target.value)}
                  placeholder="Approach note..."
                  className="w-full resize-none rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-emerald-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                    <input
                      type="checkbox"
                      checked={probResolveLater}
                      onChange={(e) => setProbResolveLater(e.target.checked)}
                      className="rounded accent-amber-500"
                    />
                    <Star
                      className={`h-3.5 w-3.5 ${
                        probResolveLater ? 'fill-amber-500 text-amber-500' : 'text-zinc-400'
                      }`}
                      strokeWidth={1.5}
                    />
                    Re-solve later
                  </label>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-500"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Log problem
                  </button>
                </div>
                {probError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{probError}</p>
                )}
              </form>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
