import { useEffect, useRef, useState } from 'react'
import {
  Camera,
  Check,
  Download,
  Flame,
  Menu,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Upload,
} from 'lucide-react'
import {
  formatClock,
  formatCompactDate,
  formatStopwatch,
  formatStudyDuration,
} from '../utils/dateUtils'

function compressImageToDataUrl(file, maxDim = 256, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read image file.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Invalid image file.'))
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export default function TopBar({
  profile,
  theme,
  streak,
  todayStudiedSeconds,
  stopwatch,
  onToggleStopwatch,
  onResetStopwatch,
  onLogStopwatch,
  onOpenActivity,
  onOpenMobileSidebar,
  onToggleTheme,
  onUpdateProfile,
  onExportJson,
  onImportJson,
  onNotify,
}) {
  const [now, setNow] = useState(() => new Date())
  const photoInputRef = useRef(null)
  const importInputRef = useRef(null)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Live stopwatch readout derived from persisted elapsedSeconds + startedAt
  const liveElapsed = stopwatch.running && stopwatch.startedAt
    ? stopwatch.elapsedSeconds + Math.max(0, Math.floor((now.getTime() - stopwatch.startedAt) / 1000))
    : stopwatch.elapsedSeconds

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      onNotify('Please select a valid image file.', 'error')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      onNotify('Image must be under 5 MB.', 'error')
      return
    }
    try {
      const dataUrl = await compressImageToDataUrl(file)
      onUpdateProfile({ avatar: dataUrl })
      onNotify('Profile photo updated.', 'success')
    } catch (err) {
      onNotify(err.message || 'Could not process image.', 'error')
    }
  }

  const handleImportFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onerror = () => onNotify('Could not read the selected file.', 'error')
    reader.onload = () => onImportJson(String(reader.result || ''))
    reader.readAsText(file)
  }

  const initials =
    (profile.fullName || 'AM')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'AM'

  const stopwatchControls = (
    <div className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] bg-[#F2F3F5] px-2.5 py-1 dark:border-white/[0.08] dark:bg-[#0C0C0F]">
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
          stopwatch.running ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400 dark:bg-zinc-600'
        }`}
      />
      <span className="font-mono text-xs font-medium tabular-nums tracking-tight text-zinc-900 dark:text-zinc-100">
        {formatStopwatch(liveElapsed)}
      </span>

      <div className="flex items-center gap-0.5 border-l border-[#E4E4E7] pl-1.5 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={onToggleStopwatch}
          className={`inline-flex h-6 w-6 items-center justify-center rounded transition ${
            stopwatch.running
              ? 'bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 dark:text-amber-400'
              : 'text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-white/[0.08]'
          }`}
          title={stopwatch.running ? 'Pause stopwatch' : 'Start stopwatch'}
          aria-label={stopwatch.running ? 'Pause stopwatch' : 'Start stopwatch'}
        >
          {stopwatch.running ? (
            <Pause className="h-3 w-3" strokeWidth={2} />
          ) : (
            <Play className="h-3 w-3 translate-x-[0.5px]" strokeWidth={2} />
          )}
        </button>
        <button
          type="button"
          onClick={onResetStopwatch}
          disabled={liveElapsed === 0 && !stopwatch.running}
          className="inline-flex h-6 w-6 items-center justify-center rounded text-zinc-500 transition hover:bg-zinc-200/70 hover:text-zinc-900 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-white/[0.08]"
          title="Reset stopwatch"
          aria-label="Reset stopwatch"
        >
          <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={() => onLogStopwatch(liveElapsed)}
          disabled={liveElapsed === 0}
          className="ml-0.5 inline-flex h-6 items-center gap-1 rounded bg-emerald-500/15 px-2 text-[11px] font-medium text-emerald-700 transition hover:bg-emerald-500/25 disabled:opacity-30 dark:text-emerald-400"
          title="Log session to today's study time & streak"
        >
          <Check className="h-3 w-3" strokeWidth={2} />
          Log
        </button>
      </div>

      <div className="hidden items-center gap-1 border-l border-[#E4E4E7] pl-2 text-[11px] text-zinc-500 sm:flex dark:border-white/[0.08] dark:text-zinc-400">
        <span>Today</span>
        <span className="font-mono font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
          {formatStudyDuration(todayStudiedSeconds)}
        </span>
      </div>
    </div>
  )

  return (
    <header className="shrink-0 border-b border-[#E4E4E7] bg-white dark:border-white/[0.08] dark:bg-[#111114]">
      <div className="flex h-14 items-center justify-between gap-3 px-3 sm:px-5">
        {/* Left: Mobile toggle + Avatar + Name */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zinc-600 transition hover:bg-zinc-100 lg:hidden dark:text-zinc-300 dark:hover:bg-white/[0.06]"
            aria-label="Open categories menu"
          >
            <Menu className="h-4 w-4" strokeWidth={1.75} />
          </button>

          <div className="group relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#F2F3F5] dark:border-white/[0.1] dark:bg-[#0C0C0F]">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-display text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                {initials}
              </div>
            )}
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center bg-black/60 text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100"
              title="Upload or replace photo"
              aria-label="Upload or replace photo"
            >
              <Camera className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>

          <div className="min-w-0">
            <h1 className="truncate font-display text-sm font-semibold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50">
              {profile.fullName}
            </h1>
            <p className="hidden truncate text-[11px] leading-tight text-zinc-500 sm:block dark:text-zinc-400">
              {profile.subtitle}
            </p>
          </div>
        </div>

        {/* Center: Compact Study Stopwatch (Desktop xl+) */}
        <div className="hidden xl:flex">{stopwatchControls}</div>

        {/* Right: Clock + Streak/Activity pill + Theme + Export/Import */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="hidden flex-col items-end pr-2 md:flex border-r border-[#E4E4E7] dark:border-white/[0.08]">
            <span className="font-mono text-xs font-medium tabular-nums leading-tight text-zinc-900 dark:text-zinc-100">
              {formatClock(now)}
            </span>
            <span className="font-mono text-[10px] tabular-nums leading-tight text-zinc-500 dark:text-zinc-400">
              {formatCompactDate(now)}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenActivity}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#F2F3F5] px-2.5 text-xs font-medium text-zinc-700 transition hover:border-amber-500/40 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-200 dark:hover:border-amber-500/40"
            title="Open Activity Heatmap & Study Stats"
          >
            <Flame className="h-3.5 w-3.5 text-amber-500" strokeWidth={1.75} />
            <span className="font-mono tabular-nums">{streak}</span>
            <span className="hidden text-zinc-500 sm:inline dark:text-zinc-400">Activity</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-400 dark:hover:border-white/[0.16] dark:hover:text-white"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" strokeWidth={1.5} />
            ) : (
              <Moon className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
          </button>

          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900 sm:w-auto sm:gap-1.5 sm:px-2.5 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-300 dark:hover:border-white/[0.16] dark:hover:text-white"
            title="Export JSON backup"
            aria-label="Export JSON backup"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden text-xs font-medium md:inline">Export</span>
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-zinc-600 transition hover:border-zinc-300 hover:text-zinc-900 sm:w-auto sm:gap-1.5 sm:px-2.5 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-300 dark:hover:border-white/[0.16] dark:hover:text-white"
            title="Import JSON backup"
            aria-label="Import JSON backup"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden text-xs font-medium md:inline">Import</span>
          </button>
        </div>
      </div>

      {/* Compact Stopwatch row on < xl screens */}
      <div className="flex items-center justify-between gap-2 border-t border-[#E4E4E7] px-3 py-1.5 xl:hidden sm:px-5 dark:border-white/[0.06]">
        {stopwatchControls}
        <span className="font-mono text-[11px] tabular-nums text-zinc-500 sm:hidden dark:text-zinc-400">
          {formatStudyDuration(todayStudiedSeconds)} today
        </span>
      </div>
    </header>
  )
}
