import { useEffect, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { playCompletionChime } from '../utils/sound'

const MODES = [
  { id: 'focus', label: '25m Focus', minutes: 25, accent: 'cyan' },
  { id: 'deep', label: '50m Deep', minutes: 50, accent: 'emerald' },
  { id: 'break', label: '5m Break', minutes: 5, accent: 'amber' },
]

export default function PomodoroWidget({
  soundEnabled,
  onToggleSound,
  onSessionComplete,
  sessionsCompleted,
}) {
  const [expanded, setExpanded] = useState(false)
  const [modeId, setModeId] = useState('focus')
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)

  const currentMode = MODES.find((m) => m.id === modeId) || MODES[0]
  const totalSeconds = currentMode.minutes * 60
  const progress = Math.min(100, Math.max(0, ((totalSeconds - secondsLeft) / totalSeconds) * 100))

  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false)
          if (soundEnabled) playCompletionChime()
          onSessionComplete(currentMode.id, currentMode.label)
          return totalSeconds
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [running, soundEnabled, onSessionComplete, currentMode.id, currentMode.label, totalSeconds])

  const handleSelectMode = (nextMode) => {
    setRunning(false)
    setModeId(nextMode.id)
    setSecondsLeft(nextMode.minutes * 60)
  }

  const handleReset = () => {
    setRunning(false)
    setSecondsLeft(currentMode.minutes * 60)
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const secs = String(secondsLeft % 60).padStart(2, '0')

  const accentBar =
    currentMode.accent === 'emerald'
      ? 'bg-emerald-500'
      : currentMode.accent === 'amber'
      ? 'bg-amber-500'
      : 'bg-cyan-500'

  return (
    <div className="fixed bottom-4 right-4 z-[60]">
      {!expanded ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 shadow-lg backdrop-blur-md transition ${
            running
              ? 'border-cyan-500/40 bg-white/95 text-zinc-900 dark:bg-[#111114]/95 dark:text-zinc-100'
              : 'border-[#E4E4E7] bg-white/95 text-zinc-700 hover:border-zinc-300 dark:border-white/[0.1] dark:bg-[#111114]/95 dark:text-zinc-200 dark:hover:border-white/[0.18]'
          }`}
          aria-label="Open focus timer"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              running ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400 dark:bg-zinc-600'
            }`}
          />
          <Timer className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
          <span className="font-mono text-xs font-medium tabular-nums">
            {mins}:{secs}
          </span>
          <ChevronUp className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.5} />
        </button>
      ) : (
        <div className="animate-modal-in w-[288px] rounded-xl border border-[#E4E4E7] bg-white/95 p-4 shadow-2xl backdrop-blur-md dark:border-white/[0.1] dark:bg-[#111114]/95">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Timer className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
              <span className="font-display text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Focus timer
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onToggleSound}
                className="rounded p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
                title={soundEnabled ? 'Mute chime' : 'Enable chime'}
                aria-label={soundEnabled ? 'Mute chime' : 'Enable chime'}
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
              </button>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="rounded p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
                aria-label="Collapse timer"
              >
                <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1 rounded-md border border-[#E4E4E7] bg-[#F4F5F7] p-0.5 dark:border-white/[0.08] dark:bg-[#0C0C0F]">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMode(m)}
                className={`rounded px-1.5 py-1.5 text-[11px] font-medium transition ${
                  modeId === m.id
                    ? 'bg-white text-zinc-900 shadow-xs dark:bg-white/[0.1] dark:text-zinc-100'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="my-4 text-center">
            <div className="font-mono text-4xl font-semibold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-50">
              {mins}:{secs}
            </div>
            <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {running
                ? 'In session...'
                : `${sessionsCompleted} focus ${
                    sessionsCompleted === 1 ? 'session' : 'sessions'
                  } logged`}
            </div>
          </div>

          <div className="mb-4 h-[3px] w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/[0.06]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${accentBar}`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition ${
                running
                  ? 'bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 dark:text-amber-400'
                  : 'bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white'
              }`}
            >
              {running ? (
                <>
                  <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Start
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-white/[0.08] dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
              title="Reset timer"
              aria-label="Reset timer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
