import { Code2, Flame, Layers, TrendingUp } from 'lucide-react'

export default function StatsBar({ stats }) {
  const {
    overallPercent,
    overallDone,
    overallTotal,
    fullstackDone,
    fullstackTotal,
    fullstackPercent,
    dsaDone,
    dsaTotal,
    dsaPercent,
    streak,
    todayCount,
  } = stats

  return (
    <section
      aria-label="Progress metrics"
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
    >
      {/* Overall */}
      <div className="ws-card-interactive p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Overall
          </span>
          <TrendingUp className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" strokeWidth={1.5} />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-50">
            {overallPercent}%
          </span>
          <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {overallDone}/{overallTotal}
          </span>
        </div>
        <div className="mt-4 h-[3px] w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500 ease-out"
            style={{ width: `${overallPercent}%` }}
          />
        </div>
      </div>

      {/* Full Stack AI */}
      <div className="ws-card-interactive p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Full Stack AI
          </span>
          <Layers className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" strokeWidth={1.5} />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-50">
            {fullstackDone}
            <span className="text-base font-normal text-zinc-400 dark:text-zinc-600">
              /{fullstackTotal}
            </span>
          </span>
          <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {fullstackPercent}%
          </span>
        </div>
        <div className="mt-4 h-[3px] w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-cyan-500 transition-all duration-500 ease-out"
            style={{ width: `${fullstackPercent}%` }}
          />
        </div>
      </div>

      {/* DSA Mastery */}
      <div className="ws-card-interactive p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            DSA Mastery
          </span>
          <Code2 className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" strokeWidth={1.5} />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-50">
            {dsaDone}
            <span className="text-base font-normal text-zinc-400 dark:text-zinc-600">
              /{dsaTotal}
            </span>
          </span>
          <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {dsaPercent}%
          </span>
        </div>
        <div className="mt-4 h-[3px] w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500 ease-out"
            style={{ width: `${dsaPercent}%` }}
          />
        </div>
      </div>

      {/* Streak */}
      <div className="ws-card-interactive p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Streak
          </span>
          <Flame className="h-3.5 w-3.5 text-amber-500" strokeWidth={1.5} />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-50">
            {streak}
            <span className="ml-1.5 font-sans text-xs font-normal text-zinc-500 dark:text-zinc-400">
              {streak === 1 ? 'day' : 'days'}
            </span>
          </span>
          <span
            className={`font-mono text-xs tabular-nums ${
              todayCount > 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-zinc-400 dark:text-zinc-500'
            }`}
          >
            {todayCount > 0 ? `+${todayCount} today` : '0 today'}
          </span>
        </div>
        <div className="mt-4 h-[3px] w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-amber-500 transition-all duration-500 ease-out"
            style={{ width: `${todayCount > 0 ? 100 : streak > 0 ? 45 : 0}%` }}
          />
        </div>
      </div>
    </section>
  )
}
