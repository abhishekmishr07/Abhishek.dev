import {
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Link2,
  Pencil,
  Star,
  Timer,
  Trash2,
  Youtube,
} from 'lucide-react'
import { getTargetCountdown } from '../utils/dateUtils'

export default function TopicCard({
  topic,
  isActive,
  onSetActive,
  onChangeStatus,
  onOpenDrawer,
  onEdit,
  onDelete,
}) {
  const isCompleted = topic.status === 'completed'
  const isInProgress = topic.status === 'in_progress'
  const countdown = topic.targetEndDate
    ? getTargetCountdown(topic.targetEndDate, topic.status)
    : null

  const resolveCount = (topic.problems || []).filter((p) => p.resolveLater).length
  const problemCount = (topic.problems || []).length
  const resourceCount = (topic.resources || []).length
  const videoCount = (topic.videos || []).length
  const hasNotes = Boolean(topic.notes && topic.notes.trim().length > 0)

  const cycleStatus = () => {
    const next =
      topic.status === 'not_started'
        ? 'in_progress'
        : topic.status === 'in_progress'
        ? 'completed'
        : 'not_started'
    onChangeStatus(topic.id, next)
  }

  return (
    <article
      className={`group flex flex-col justify-between rounded-lg border p-4 transition ${
        isActive
          ? 'border-[#E4E4E7] border-l-2 border-l-cyan-500 bg-cyan-500/[0.03] dark:border-white/[0.1] dark:border-l-cyan-400 dark:bg-cyan-500/[0.04]'
          : countdown?.isOverdue
          ? 'border-rose-500/35 bg-[#F9FAFB] dark:border-rose-500/30 dark:bg-[#0C0C0F]'
          : isCompleted
          ? 'border-[#E4E4E7] bg-[#F9FAFB] hover:border-zinc-300 dark:border-white/[0.06] dark:bg-[#0C0C0F]/80 dark:hover:border-white/[0.14]'
          : 'border-[#E4E4E7] bg-[#F9FAFB] hover:border-zinc-300 dark:border-white/[0.07] dark:bg-[#0C0C0F] dark:hover:border-white/[0.16]'
      }`}
    >
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={cycleStatus}
          className="mt-0.5 shrink-0 transition hover:scale-105"
          title={`Status: ${
            isCompleted ? 'Completed' : isInProgress ? 'In progress' : 'Not started'
          } (click to cycle)`}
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

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpenDrawer(topic.id)}
            className="block w-full text-left"
          >
            <h4
              className={`text-sm font-medium leading-snug transition ${
                isCompleted
                  ? 'text-zinc-400 line-through decoration-emerald-500/40 dark:text-zinc-500'
                  : 'text-zinc-900 group-hover:text-cyan-600 dark:text-zinc-100 dark:group-hover:text-cyan-400'
              }`}
            >
              {topic.title}
            </h4>
          </button>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            {isCompleted ? (
              <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-medium text-emerald-700 dark:text-emerald-400">
                Done
              </span>
            ) : isInProgress ? (
              <span className="rounded bg-amber-500/10 px-1.5 py-0.5 font-medium text-amber-700 dark:text-amber-400">
                In progress
              </span>
            ) : (
              <span className="rounded bg-zinc-200/70 px-1.5 py-0.5 text-zinc-500 dark:bg-white/[0.05] dark:text-zinc-400">
                Todo
              </span>
            )}

            {isActive && (
              <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 font-medium text-cyan-700 dark:text-cyan-400">
                Focused
              </span>
            )}

            {topic.tag && (
              <span className="rounded bg-zinc-200/50 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:bg-white/[0.04] dark:text-zinc-400">
                {topic.tag}
              </span>
            )}

            {countdown && !isCompleted && (
              <span
                className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums ${
                  countdown.isOverdue
                    ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                    : countdown.tone === 'amber'
                    ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                    : 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400'
                }`}
              >
                <Clock className="h-2.5 w-2.5" strokeWidth={1.5} />
                {countdown.label}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#E4E4E7] pt-2.5 dark:border-white/[0.05]">
        <div className="flex items-center gap-2.5 font-mono text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
          {videoCount > 0 && (
            <span
              className="inline-flex items-center gap-1 text-rose-500/90"
              title={`${videoCount} study ${videoCount === 1 ? 'video' : 'videos'}`}
            >
              <Youtube className="h-3 w-3" strokeWidth={1.5} />
              {videoCount}
            </span>
          )}
          {resourceCount > 0 && (
            <span
              className="inline-flex items-center gap-1"
              title={`${resourceCount} resources`}
            >
              <Link2 className="h-3 w-3" strokeWidth={1.5} />
              {resourceCount}
            </span>
          )}
          {hasNotes && (
            <span className="inline-flex items-center" title="Has notes">
              <FileText className="h-3 w-3" strokeWidth={1.5} />
            </span>
          )}
          {topic.track === 'dsa' && problemCount > 0 && (
            <span title={`${problemCount} problems logged`}>{problemCount}p</span>
          )}
          {resolveCount > 0 && (
            <span
              className="inline-flex items-center gap-0.5 text-amber-500"
              title={`${resolveCount} marked to re-solve`}
            >
              <Star className="h-3 w-3 fill-amber-500" strokeWidth={1.5} />
              {resolveCount}
            </span>
          )}
          {videoCount === 0 && resourceCount === 0 && !hasNotes && problemCount === 0 && (
            <span className="font-sans text-[11px]">{topic.level}</span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {!isActive && (
            <button
              type="button"
              onClick={() => onSetActive(topic.id)}
              className="rounded px-2 py-1 text-xs text-zinc-500 transition hover:bg-zinc-200/70 hover:text-zinc-900 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
            >
              Focus
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenDrawer(topic.id)}
            className="rounded px-2 py-1 text-xs font-medium text-zinc-600 transition hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => onEdit(topic)}
            className="rounded p-1 text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-900 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
            title="Edit topic"
            aria-label={`Edit ${topic.title}`}
          >
            <Pencil className="h-3 w-3" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(topic)}
            className="rounded p-1 text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
            title="Delete topic"
            aria-label={`Delete ${topic.title}`}
          >
            <Trash2 className="h-3 w-3" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </article>
  )
}
