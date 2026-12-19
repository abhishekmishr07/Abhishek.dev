import { useEffect, useMemo, useState } from 'react'
import { BellRing, Check, Clock, Flame, X } from 'lucide-react'
import {
  addDaysToKey,
  diffDays,
  formatShortDate,
  formatStudyDuration,
  getTodayKey,
} from '../utils/dateUtils'

function getCellClass(count, seconds) {
  const score = (count || 0) + (seconds >= 3600 ? 3 : seconds >= 1800 ? 2 : seconds > 0 ? 1 : 0)
  if (score <= 0) return 'bg-zinc-200/70 dark:bg-white/[0.04]'
  if (score === 1) return 'bg-emerald-500/30 dark:bg-emerald-500/25'
  if (score === 2) return 'bg-emerald-500/50 dark:bg-emerald-500/45'
  if (score === 3) return 'bg-emerald-500/75 dark:bg-emerald-500/70'
  return 'bg-emerald-500 dark:bg-emerald-400'
}

export default function ActivityModal({
  open,
  onClose,
  heatmap = {},
  studyTimeByDate = {},
  streak = 0,
  todayStudiedSeconds = 0,
  topics = [],
  onMarkRevised,
  onOpenTopic,
}) {
  const [rangeWeeks, setRangeWeeks] = useState(12)
  const [hovered, setHovered] = useState(null)

  useEffect(() => {
    if (!open) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  const todayKey = getTodayKey()

  const { weeks, totalSeconds, activeDays } = useMemo(() => {
    const totalDays = rangeWeeks * 7
    const startKey = addDaysToKey(todayKey, -(totalDays - 1))
    const cols = []
    let currentWeek = []
    let sumSec = 0
    let active = 0

    for (let i = 0; i < totalDays; i++) {
      const dateKey = addDaysToKey(startKey, i)
      const count = Number(heatmap[dateKey] || 0)
      const secs = Number(studyTimeByDate[dateKey] || 0)
      sumSec += secs
      if (count > 0 || secs > 0) active += 1
      currentWeek.push({ dateKey, count, secs, isToday: dateKey === todayKey })
      if (currentWeek.length === 7) {
        cols.push(currentWeek)
        currentWeek = []
      }
    }
    if (currentWeek.length > 0) cols.push(currentWeek)

    return { weeks: cols, totalSeconds: sumSec, activeDays: active }
  }, [heatmap, studyTimeByDate, rangeWeeks, todayKey])

  const dueRevisions = useMemo(() => {
    const list = []
    for (const topic of topics) {
      if (topic.status !== 'completed' || !Array.isArray(topic.revisions)) continue
      for (const rev of topic.revisions) {
        if (!rev.revisedAt && rev.dueDate <= todayKey) {
          list.push({
            topicId: topic.id,
            title: topic.title,
            intervalDays: rev.intervalDays,
            label: rev.label,
            dueDate: rev.dueDate,
            overdueDays: diffDays(rev.dueDate, todayKey),
          })
        }
      }
    }
    return list.sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  }, [topics, todayKey])

  const completedTopics = topics.filter((t) => t.status === 'completed').length

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Activity heatmap and study stats"
      onClick={onClose}
    >
      <div
        className="animate-modal-in flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-2xl dark:border-white/[0.1] dark:bg-[#111114]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-4 dark:border-white/[0.08]">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-amber-500" strokeWidth={1.75} />
            <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-50">
              Activity &amp; Streak
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
            aria-label="Close activity modal"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Summary KPI strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Today studied', value: formatStudyDuration(todayStudiedSeconds) },
              { label: 'Total studied', value: formatStudyDuration(totalSeconds) },
              { label: 'Streak', value: `${streak} ${streak === 1 ? 'day' : 'days'}` },
              { label: 'Completed', value: `${completedTopics}/${topics.length}` },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-[#E4E4E7] bg-[#F6F7F9] p-3 dark:border-white/[0.07] dark:bg-[#0C0C0F]"
              >
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{item.label}</div>
                <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          {/* Heatmap */}
          <div className="rounded-lg border border-[#E4E4E7] bg-[#F6F7F9] p-4 dark:border-white/[0.07] dark:bg-[#0C0C0F]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>
                  <span className="font-mono tabular-nums">{activeDays}</span> active{' '}
                  {activeDays === 1 ? 'day' : 'days'}
                </span>
              </div>
              <div className="inline-flex rounded-md border border-[#E4E4E7] bg-white p-0.5 dark:border-white/[0.08] dark:bg-[#111114]">
                {[
                  { w: 12, label: '12w' },
                  { w: 24, label: '6m' },
                ].map((opt) => (
                  <button
                    key={opt.w}
                    type="button"
                    onClick={() => setRangeWeeks(opt.w)}
                    className={`rounded px-2 py-0.5 font-mono text-[11px] tabular-nums transition ${
                      rangeWeeks === opt.w
                        ? 'bg-zinc-900 text-white dark:bg-white/[0.12] dark:text-zinc-50'
                        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3.5 overflow-x-auto pb-1">
              <div className="inline-flex gap-1">
                {weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-1">
                    {week.map((day) => (
                      <button
                        key={day.dateKey}
                        type="button"
                        onMouseEnter={() => setHovered(day)}
                        onMouseLeave={() => setHovered(null)}
                        title={`${formatShortDate(day.dateKey)}: ${day.count} logs · ${formatStudyDuration(day.secs)}`}
                        className={`h-3.5 w-3.5 rounded-[3px] transition hover:opacity-80 ${getCellClass(
                          day.count,
                          day.secs
                        )} ${day.isToday ? 'ring-1 ring-cyan-500 ring-offset-1 dark:ring-offset-[#0C0C0F]' : ''}`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-mono tabular-nums">
                {hovered
                  ? `${formatShortDate(hovered.dateKey)} · ${hovered.count} ${
                      hovered.count === 1 ? 'log' : 'logs'
                    } · ${formatStudyDuration(hovered.secs)}`
                  : 'Hover a square to inspect daily logs & study time'}
              </span>
              <div className="flex items-center gap-1 text-[10px]">
                <span>Less</span>
                <span className={`h-2.5 w-2.5 rounded-[2px] ${getCellClass(0, 0)}`} />
                <span className={`h-2.5 w-2.5 rounded-[2px] ${getCellClass(1, 0)}`} />
                <span className={`h-2.5 w-2.5 rounded-[2px] ${getCellClass(2, 0)}`} />
                <span className={`h-2.5 w-2.5 rounded-[2px] ${getCellClass(3, 0)}`} />
                <span className={`h-2.5 w-2.5 rounded-[2px] ${getCellClass(4, 0)}`} />
                <span>More</span>
              </div>
            </div>
          </div>

          {/* Due Revisions Queue */}
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <BellRing className="h-3.5 w-3.5 text-amber-500" strokeWidth={1.5} />
              Due revisions ({dueRevisions.length})
            </h3>
            {dueRevisions.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#E4E4E7] px-4 py-4 text-center text-xs text-zinc-500 dark:border-white/[0.08]">
                You&apos;re all caught up on spaced repetition revisions.
              </p>
            ) : (
              <div className="space-y-1.5">
                {dueRevisions.map((item) => (
                  <div
                    key={`${item.topicId}-${item.intervalDays}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/25 bg-amber-500/[0.05] px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onOpenTopic(item.topicId, 'overview')
                        onClose()
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                        {item.title}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] tabular-nums text-amber-700 dark:text-amber-400">
                        {item.label} ·{' '}
                        {item.overdueDays > 0 ? `Overdue ${item.overdueDays}d` : 'Due today'}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onMarkRevised(item.topicId, item.intervalDays)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-500"
                    >
                      <Check className="h-3 w-3" strokeWidth={2} />
                      Revised
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
