import { BellRing, Check, ExternalLink } from 'lucide-react'
import { diffDays, formatShortDate, getTodayKey } from '../utils/dateUtils'

export default function RevisionsAlert({ topics, onMarkRevised, onOpenDrawer }) {
  const today = getTodayKey()

  const dueItems = []
  for (const topic of topics) {
    if (topic.status !== 'completed' || !Array.isArray(topic.revisions)) continue
    for (const rev of topic.revisions) {
      if (!rev.revisedAt && rev.dueDate <= today) {
        const overdueDays = diffDays(rev.dueDate, today)
        dueItems.push({
          topicId: topic.id,
          topicTitle: topic.title,
          track: topic.track,
          intervalDays: rev.intervalDays,
          label: rev.label,
          dueDate: rev.dueDate,
          overdueDays,
        })
      }
    }
  }

  if (dueItems.length === 0) return null

  dueItems.sort((a, b) => a.dueDate.localeCompare(b.dueDate))

  return (
    <section
      aria-label="Due revisions"
      className="ws-card border-l-2 border-l-amber-500 p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BellRing className="h-4 w-4 text-amber-500" strokeWidth={1.5} />
          <h3 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Revisions due ({dueItems.length})
          </h3>
        </div>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Spaced repetition (+3d, +7d, +21d)
        </span>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {dueItems.map((item) => (
          <div
            key={`${item.topicId}-${item.intervalDays}`}
            className="flex items-center justify-between gap-3 rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] px-3.5 py-2.5 dark:border-white/[0.06] dark:bg-[#0C0C0F]"
          >
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => onOpenDrawer(item.topicId)}
                className="flex items-center gap-1.5 text-left text-sm font-medium text-zinc-900 transition hover:text-cyan-600 dark:text-zinc-100 dark:hover:text-cyan-400"
              >
                <span className="truncate">{item.topicTitle}</span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-45" strokeWidth={1.5} />
              </button>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono text-amber-600 dark:text-amber-400">
                  {item.label} review
                </span>
                <span
                  className={`font-mono tabular-nums ${
                    item.overdueDays > 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {item.overdueDays > 0
                    ? `Overdue by ${item.overdueDays}d (${formatShortDate(item.dueDate)})`
                    : 'Due today'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onMarkRevised(item.topicId, item.intervalDays)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-400"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
              Mark revised
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
