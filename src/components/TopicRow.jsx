import {
  CheckCircle2,
  Circle,
  Pencil,
  Play,
  Target,
  Timer,
  Trash2,
} from 'lucide-react'
import { getTargetCountdown } from '../utils/dateUtils'

export default function TopicRow({
  topic,
  isActive,
  onToggleStatus,
  onOpenDrawer,
  onSetActive,
  onEdit,
  onDelete,
}) {
  const isCompleted = topic.status === 'completed'
  const isInProgress = topic.status === 'in_progress'
  const countdown = topic.targetEndDate
    ? getTargetCountdown(topic.targetEndDate, topic.status)
    : null
  const hasVideos = (topic.videos || []).length > 0
  const hasNotes = Boolean(topic.notes && topic.notes.trim())
  const resolveCount = (topic.problems || []).filter((p) => p.resolveLater).length

  return (
    <div
      onClick={() => onOpenDrawer(topic.id, 'overview')}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpenDrawer(topic.id, 'overview')
        }
      }}
      className={`group flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition cursor-pointer ${
        isActive
          ? 'bg-cyan-500/[0.05] hover:bg-cyan-500/[0.08]'
          : 'hover:bg-zinc-50 dark:hover:bg-white/[0.03]'
      }`}
    >
      {/* Left: Checkbox + Topic Name */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleStatus(topic.id)
          }}
          className="shrink-0 transition hover:scale-110"
          title={`Toggle status (${isCompleted ? 'Done' : isInProgress ? 'In Progress' : 'Todo'})`}
          aria-label={`Toggle status for ${topic.title}`}
        >
          {isCompleted ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500" strokeWidth={1.75} />
          ) : isInProgress ? (
            <Timer className="h-4 w-4 text-amber-500" strokeWidth={1.75} />
          ) : (
            <Circle
              className="h-4 w-4 text-zinc-300 transition group-hover:text-zinc-500 dark:text-zinc-600 dark:group-hover:text-zinc-400"
              strokeWidth={1.5}
            />
          )}
        </button>

        <span
          className={`min-w-0 truncate text-sm ${
            isCompleted
              ? 'text-zinc-400 line-through decoration-emerald-500/40 dark:text-zinc-500'
              : 'font-medium text-zinc-900 dark:text-zinc-100'
          }`}
        >
          {topic.title}
        </span>

        {isActive && (
          <span className="hidden h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500 sm:inline-block" title="Active topic" />
        )}
      </div>

      {/* Right: Hover Actions + Tag + Status */}
      <div className="flex shrink-0 items-center gap-2">
        {/* Hover-only secondary actions */}
        <div
          className="hidden items-center gap-0.5 sm:flex sm:opacity-0 sm:transition sm:group-hover:opacity-100 sm:focus-within:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onOpenDrawer(topic.id, hasVideos ? 'video' : 'overview')}
            className="inline-flex h-6 items-center gap-1 rounded px-1.5 text-[11px] text-zinc-500 transition hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.08] dark:hover:text-zinc-100"
            title={hasVideos ? 'Watch saved video' : 'Notes & video'}
          >
            <Play className={`h-3 w-3 ${hasVideos ? 'text-rose-500' : ''}`} strokeWidth={1.75} />
            <span className="hidden md:inline">{hasVideos ? 'Video' : hasNotes ? 'Notes' : 'Open'}</span>
          </button>
          {!isActive && (
            <button
              type="button"
              onClick={() => onSetActive(topic.id)}
              className="inline-flex h-6 w-6 items-center justify-center rounded text-zinc-400 transition hover:bg-zinc-200/70 hover:text-cyan-600 dark:hover:bg-white/[0.08] dark:hover:text-cyan-400"
              title="Set as active target"
              aria-label={`Set ${topic.title} as active`}
            >
              <Target className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          )}
          <button
            type="button"
            onClick={() => onEdit(topic)}
            className="inline-flex h-6 w-6 items-center justify-center rounded text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-900 dark:hover:bg-white/[0.08] dark:hover:text-zinc-100"
            title="Edit topic"
            aria-label={`Edit ${topic.title}`}
          >
            <Pencil className="h-3 w-3" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(topic)}
            className="inline-flex h-6 w-6 items-center justify-center rounded text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500"
            title="Delete topic"
            aria-label={`Delete ${topic.title}`}
          >
            <Trash2 className="h-3 w-3" strokeWidth={1.5} />
          </button>
        </div>

        {/* Short Tag */}
        {topic.tag && (
          <span className="hidden rounded bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-500 md:inline-block dark:bg-white/[0.05] dark:text-zinc-400">
            {topic.tag}
          </span>
        )}

        {/* Re-solve badge if present */}
        {resolveCount > 0 && (
          <span className="hidden rounded bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-amber-600 sm:inline-block dark:text-amber-400">
            ★{resolveCount}
          </span>
        )}

        {/* Countdown if active/overdue & not done */}
        {countdown && !isCompleted && (
          <span
            className={`hidden font-mono text-[11px] tabular-nums lg:inline-block ${
              countdown.isOverdue
                ? 'text-rose-600 dark:text-rose-400'
                : countdown.tone === 'amber'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-zinc-400 dark:text-zinc-500'
            }`}
          >
            {countdown.label}
          </span>
        )}

        {/* Status badge */}
        <span
          className={`w-[78px] shrink-0 rounded py-0.5 text-center text-[11px] font-medium ${
            isCompleted
              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
              : isInProgress
              ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
              : 'bg-zinc-100 text-zinc-500 dark:bg-white/[0.04] dark:text-zinc-400'
          }`}
        >
          {isCompleted ? 'Done' : isInProgress ? 'In progress' : 'Todo'}
        </span>
      </div>
    </div>
  )
}
