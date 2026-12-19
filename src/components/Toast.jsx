import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

const TONE_MAP = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-emerald-500',
  },
  error: {
    icon: AlertCircle,
    iconClass: 'text-rose-500',
  },
  info: {
    icon: Info,
    iconClass: 'text-cyan-500',
  },
}

export default function Toast({ toasts, onDismiss, offsetBottom = false }) {
  if (!toasts || toasts.length === 0) return null

  return (
    <div
      className={`fixed right-4 z-[95] flex max-w-sm flex-col items-end gap-2 pointer-events-none ${
        offsetBottom ? 'bottom-20' : 'bottom-4'
      }`}
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const config = TONE_MAP[toast.tone] || TONE_MAP.info
        const Icon = config.icon
        return (
          <div
            key={toast.id}
            className="pointer-events-auto animate-fade-in flex items-start gap-2.5 rounded-lg border border-[#E4E4E7] bg-white/95 px-3.5 py-2.5 text-xs shadow-lg backdrop-blur-md dark:border-white/[0.12] dark:bg-[#111114]/95"
          >
            <Icon className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${config.iconClass}`} strokeWidth={1.75} />
            <span className="leading-snug text-zinc-800 dark:text-zinc-100">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="ml-auto rounded p-0.5 text-zinc-400 transition hover:text-zinc-900 dark:hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3 w-3" strokeWidth={1.5} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
