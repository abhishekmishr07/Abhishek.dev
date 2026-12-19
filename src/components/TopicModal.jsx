import { useEffect, useState } from 'react'
import { Plus, Save, X } from 'lucide-react'

const LEVELS = ['Basic', 'Intermediate', 'Advanced']

export default function TopicModal({
  open,
  mode = 'create',
  phases = [],
  initialTopic = null,
  defaultTrack = 'fullstack',
  defaultPhaseId = '',
  onSave,
  onClose,
}) {
  const [track, setTrack] = useState(defaultTrack)
  const [phaseId, setPhaseId] = useState(defaultPhaseId)
  const [title, setTitle] = useState('')
  const [tag, setTag] = useState('')
  const [level, setLevel] = useState('Basic')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    if (mode === 'edit' && initialTopic) {
      setTrack(initialTopic.track)
      setPhaseId(initialTopic.phaseId)
      setTitle(initialTopic.title)
      setTag(initialTopic.tag || '')
      setLevel(initialTopic.level || 'Basic')
    } else {
      const t = defaultTrack === 'dsa' ? 'dsa' : 'fullstack'
      setTrack(t)
      const trackPhases = phases.filter((p) => p.track === t)
      const matchedPhase = trackPhases.find((p) => p.id === defaultPhaseId)
      setPhaseId(matchedPhase ? matchedPhase.id : trackPhases[0]?.id || '')
      setTitle('')
      setTag('')
      setLevel(matchedPhase?.level || 'Basic')
    }
    setError('')
  }, [open, mode, initialTopic, defaultTrack, defaultPhaseId, phases])

  useEffect(() => {
    if (!open) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  const availablePhases = phases
    .filter((p) => p.track === track)
    .sort((a, b) => a.order - b.order)

  const handleTrackChange = (nextTrack) => {
    setTrack(nextTrack)
    const nextPhases = phases.filter((p) => p.track === nextTrack).sort((a, b) => a.order - b.order)
    setPhaseId(nextPhases[0]?.id || '')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setError('Topic title is required.')
      return
    }
    if (cleanTitle.length > 140) {
      setError('Topic title must be 140 characters or fewer.')
      return
    }
    if (!phaseId) {
      setError('Please select a phase.')
      return
    }
    onSave({
      id: mode === 'edit' ? initialTopic.id : null,
      track,
      phaseId,
      title: cleanTitle,
      tag: tag.trim(),
      level,
    })
  }

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="topic-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-lg rounded-xl border border-[#E4E4E7] bg-white shadow-2xl dark:border-white/[0.1] dark:bg-[#111114]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#E4E4E7] px-5 py-4 dark:border-white/[0.08]">
          <h3
            id="topic-modal-title"
            className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-50"
          >
            {mode === 'edit' ? 'Edit topic' : 'Add custom topic'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Track
              </label>
              <div className="grid grid-cols-2 gap-1 rounded-md border border-[#E4E4E7] bg-[#F4F5F7] p-0.5 dark:border-white/[0.08] dark:bg-[#0C0C0F]">
                {[
                  { id: 'fullstack', label: 'Full Stack AI' },
                  { id: 'dsa', label: 'DSA Mastery' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleTrackChange(opt.id)}
                    className={`rounded py-1.5 text-xs font-medium transition ${
                      track === opt.id
                        ? 'bg-white text-zinc-900 shadow-xs dark:bg-white/[0.1] dark:text-zinc-100'
                        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="topic-level-select"
                className="mb-1.5 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
              >
                Difficulty
              </label>
              <select
                id="topic-level-select"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-md border border-[#E4E4E7] bg-[#F4F5F7] px-3 py-2 text-xs text-zinc-900 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
              >
                {LEVELS.map((lv) => (
                  <option key={lv} value={lv}>
                    {lv}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="topic-phase-select"
              className="mb-1.5 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
            >
              Phase
            </label>
            <select
              id="topic-phase-select"
              value={phaseId}
              onChange={(e) => setPhaseId(e.target.value)}
              className="w-full rounded-md border border-[#E4E4E7] bg-[#F4F5F7] px-3 py-2 text-xs text-zinc-900 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
            >
              {availablePhases.map((p) => (
                <option key={p.id} value={p.id}>
                  Phase {String(p.order).padStart(2, '0')} · {p.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="topic-title-input"
              className="mb-1.5 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
            >
              Topic title
            </label>
            <input
              id="topic-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (error) setError('')
              }}
              placeholder={
                track === 'dsa'
                  ? 'e.g., Segment Trees & Lazy Propagation'
                  : 'e.g., WebSockets & Real-Time Chat with Socket.io'
              }
              autoFocus
              className="w-full rounded-md border border-[#E4E4E7] bg-[#F4F5F7] px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
            />
          </div>

          <div>
            <label
              htmlFor="topic-tag-input"
              className="mb-1.5 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
            >
              {track === 'dsa' ? 'Complexity tag' : 'Category tag'}{' '}
              <span className="text-zinc-400">(optional)</span>
            </label>
            <input
              id="topic-tag-input"
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder={track === 'dsa' ? 'O(n log n)' : 'Realtime'}
              className="w-full rounded-md border border-[#E4E4E7] bg-[#F4F5F7] px-3 py-2 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
            />
          </div>

          {error && (
            <p className="rounded-md bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-[#E4E4E7] pt-3.5 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-300 dark:hover:border-white/[0.16]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
            >
              {mode === 'edit' ? (
                <>
                  <Save className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Save changes
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Add topic
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
