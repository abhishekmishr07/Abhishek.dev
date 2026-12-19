import { ArrowRight, CheckCircle2, Circle } from 'lucide-react'

export default function TopThreeBar({
  goals,
  lastActiveTopic,
  onUpdateGoalText,
  onToggleGoalDone,
  onResumeTopic,
}) {
  const completedCount = goals.filter((g) => g.text.trim() && g.done).length
  const totalFilled = goals.filter((g) => g.text.trim()).length

  return (
    <div className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-3 dark:border-white/[0.08] dark:bg-[#111114]">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E4E4E7] dark:border-white/[0.06]">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
            Today&apos;s Top 3
          </span>
          {totalFilled > 0 && (
            <span className="font-mono text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
              {completedCount}/{totalFilled}
            </span>
          )}
        </div>

        {lastActiveTopic && (
          <button
            type="button"
            onClick={() => onResumeTopic(lastActiveTopic.id)}
            className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-700 transition hover:bg-cyan-500/20 dark:text-cyan-400"
            title={`Resume ${lastActiveTopic.title}`}
          >
            <span className="shrink-0">Resume:</span>
            <span className="max-w-[180px] truncate sm:max-w-[260px]">
              {lastActiveTopic.title}
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          </button>
        )}
      </div>

      <div className="mt-2.5 grid grid-cols-1 gap-2 md:grid-cols-3">
        {goals.map((goal, idx) => (
          <div
            key={goal.id}
            className="flex items-center gap-2 rounded-md border border-[#E4E4E7] bg-[#F6F7F9] px-2.5 py-1.5 transition focus-within:border-zinc-300 dark:border-white/[0.06] dark:bg-[#0C0C0F] dark:focus-within:border-white/[0.16]"
          >
            <button
              type="button"
              onClick={() => onToggleGoalDone(goal.id)}
              disabled={!goal.text.trim()}
              className="shrink-0 disabled:opacity-30"
              aria-label={`Toggle goal ${idx + 1}`}
            >
              {goal.done && goal.text.trim() ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.75} />
              ) : (
                <Circle className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-600" strokeWidth={1.5} />
              )}
            </button>
            <input
              type="text"
              value={goal.text}
              onChange={(e) => onUpdateGoalText(goal.id, e.target.value)}
              placeholder={`Goal ${idx + 1}...`}
              className={`min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-600 ${
                goal.done && goal.text.trim()
                  ? 'text-zinc-400 line-through dark:text-zinc-500'
                  : 'text-zinc-800 dark:text-zinc-200'
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
