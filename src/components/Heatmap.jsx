import { useMemo, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { addDaysToKey, formatShortDate, getTodayKey } from '../utils/dateUtils'

function getCellClass(count) {
  if (!count || count <= 0) {
    return 'bg-zinc-200/70 dark:bg-white/[0.04]'
  }
  if (count === 1) return 'bg-emerald-500/30 dark:bg-emerald-500/25'
  if (count === 2) return 'bg-emerald-500/50 dark:bg-emerald-500/45'
  if (count === 3) return 'bg-emerald-500/75 dark:bg-emerald-500/70'
  return 'bg-emerald-500 dark:bg-emerald-400'
}

export default function Heatmap({ heatmap = {}, streak = 0, pomodoroSessions = 0 }) {
  const [rangeWeeks, setRangeWeeks] = useState(12)
  const [hovered, setHovered] = useState(null)

  const { weeks, totalActivities, activeDays } = useMemo(() => {
    const todayKey = getTodayKey()
    const totalDays = rangeWeeks * 7
    const startKey = addDaysToKey(todayKey, -(totalDays - 1))

    const cols = []
    let currentWeek = []
    let sum = 0
    let active = 0

    for (let i = 0; i < totalDays; i++) {
      const dateKey = addDaysToKey(startKey, i)
      const count = Number(heatmap[dateKey] || 0)
      if (count > 0) {
        sum += count
        active += 1
      }
      currentWeek.push({ dateKey, count, isToday: dateKey === todayKey })
      if (currentWeek.length === 7) {
        cols.push(currentWeek)
        currentWeek = []
      }
    }
    if (currentWeek.length > 0) cols.push(currentWeek)

    return { weeks: cols, totalActivities: sum, activeDays: active }
  }, [heatmap, rangeWeeks])

  return (
    <section aria-label="Consistency heatmap" className="ws-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <CalendarDays
            className="h-4 w-4 text-zinc-400 dark:text-zinc-500"
            strokeWidth={1.5}
          />
          <div>
            <h3 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Activity
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-mono tabular-nums">{totalActivities}</span>{' '}
              {totalActivities === 1 ? 'log' : 'logs'} ·{' '}
              <span className="font-mono tabular-nums">{activeDays}</span> active{' '}
              {activeDays === 1 ? 'day' : 'days'} ·{' '}
              <span className="font-mono tabular-nums">{pomodoroSessions}</span> focus{' '}
              {pomodoroSessions === 1 ? 'session' : 'sessions'}
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-md border border-[#E4E4E7] bg-[#F4F5F7] p-0.5 dark:border-white/[0.08] dark:bg-[#0C0C0F]">
          {[
            { w: 12, label: '12w' },
            { w: 24, label: '6m' },
          ].map((opt) => (
            <button
              key={opt.w}
              type="button"
              onClick={() => setRangeWeeks(opt.w)}
              className={`rounded px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums transition ${
                rangeWeeks === opt.w
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-white/[0.1] dark:text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 overflow-x-auto pb-1">
        <div className="inline-flex gap-1">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1">
              {week.map((day) => (
                <button
                  key={day.dateKey}
                  type="button"
                  onMouseEnter={() => setHovered(day)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(day)}
                  onBlur={() => setHovered(null)}
                  title={`${formatShortDate(day.dateKey)}: ${day.count} ${
                    day.count === 1 ? 'log' : 'logs'
                  }`}
                  className={`h-3.5 w-3.5 rounded-[3px] transition hover:opacity-85 ${getCellClass(
                    day.count
                  )} ${
                    day.isToday
                      ? 'ring-1 ring-cyan-500 ring-offset-1 ring-offset-white dark:ring-offset-[#111114]'
                      : ''
                  }`}
                  aria-label={`${formatShortDate(day.dateKey)}: ${day.count} logs`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <span className="font-mono tabular-nums">
          {hovered
            ? `${formatShortDate(hovered.dateKey)} · ${hovered.count} ${
                hovered.count === 1 ? 'log' : 'logs'
              }`
            : `Current streak: ${streak} ${streak === 1 ? 'day' : 'days'}`}
        </span>

        <div className="flex items-center gap-1 text-[11px] text-zinc-400 dark:text-zinc-500">
          <span>Less</span>
          <span className={`h-2.5 w-2.5 rounded-[2px] ${getCellClass(0)}`} />
          <span className={`h-2.5 w-2.5 rounded-[2px] ${getCellClass(1)}`} />
          <span className={`h-2.5 w-2.5 rounded-[2px] ${getCellClass(2)}`} />
          <span className={`h-2.5 w-2.5 rounded-[2px] ${getCellClass(3)}`} />
          <span className={`h-2.5 w-2.5 rounded-[2px] ${getCellClass(4)}`} />
          <span>More</span>
        </div>
      </div>
    </section>
  )
}
