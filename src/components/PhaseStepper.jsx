import { Check, ChevronRight } from 'lucide-react'

export default function PhaseStepper({
  phases,
  topics,
  selectedPhaseId,
  activeTrack,
  onSelectPhase,
}) {
  const getPhaseProgress = (phaseId) => {
    const phaseTopics = topics.filter((t) => t.phaseId === phaseId)
    const done = phaseTopics.filter((t) => t.status === 'completed').length
    const total = phaseTopics.length
    const isComplete = total > 0 && done === total
    const inProgress = phaseTopics.some((t) => t.status === 'in_progress')
    return { done, total, isComplete, inProgress }
  }

  return (
    <div className="ws-card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Roadmap sequence
          {activeTrack === 'fullstack'
            ? ' · Full Stack AI'
            : activeTrack === 'dsa'
            ? ' · DSA Mastery'
            : ''}
        </span>
        {selectedPhaseId && (
          <button
            type="button"
            onClick={() => onSelectPhase(null)}
            className="text-xs font-medium text-cyan-600 transition hover:text-cyan-500 dark:text-cyan-400"
          >
            Show all phases
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {phases.map((phase, idx) => {
          const { done, total, isComplete, inProgress } = getPhaseProgress(phase.id)
          const isSelected = selectedPhaseId === phase.id
          const isDsa = phase.track === 'dsa'
          const code = String(phase.order).padStart(2, '0')

          return (
            <div key={phase.id} className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSelectPhase(isSelected ? null : phase.id)}
                className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition ${
                  isComplete
                    ? isSelected
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-700 hover:border-emerald-500/40 dark:text-emerald-400'
                    : isSelected
                    ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                    : inProgress
                    ? 'border-amber-500/30 bg-amber-500/[0.05] text-zinc-800 hover:border-amber-500/50 dark:text-zinc-200'
                    : 'border-[#E4E4E7] bg-[#F4F5F7] text-zinc-700 hover:border-zinc-300 dark:border-white/[0.06] dark:bg-[#0C0C0F] dark:text-zinc-300 dark:hover:border-white/[0.16]'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-medium tabular-nums ${
                    isComplete
                      ? 'bg-emerald-500 text-white'
                      : isSelected
                      ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300'
                      : inProgress
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                      : 'bg-zinc-200/80 text-zinc-600 dark:bg-white/[0.06] dark:text-zinc-400'
                  }`}
                >
                  {isComplete ? <Check className="h-3 w-3" strokeWidth={2.25} /> : code}
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    {activeTrack === 'all' && (
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          isDsa ? 'bg-emerald-500' : 'bg-cyan-500'
                        }`}
                      />
                    )}
                    <span className="max-w-[140px] truncate text-xs font-medium">
                      {phase.title}
                    </span>
                  </div>
                </div>

                <span
                  className={`ml-0.5 font-mono text-[11px] tabular-nums ${
                    isComplete
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {done}/{total}
                </span>
              </button>

              {idx < phases.length - 1 && (
                <ChevronRight
                  className="h-3.5 w-3.5 shrink-0 text-zinc-300 dark:text-zinc-700"
                  strokeWidth={1.5}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
