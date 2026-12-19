import { BellRing, Code2, Github, Layers, Linkedin, RotateCcw, X } from 'lucide-react'
import { getLinkedInHref, normalizeUrl } from '../utils/storage'

export default function Sidebar({
  activeTrack,
  onSelectTrack,
  phases,
  topics,
  selectedPhaseId,
  onSelectPhase,
  dueRevisionsCount,
  onOpenActivity,
  onRequestReset,
  profile,
  mobileOpen,
  onCloseMobile,
}) {
  const trackPhases = phases
    .filter((p) => p.track === activeTrack)
    .sort((a, b) => a.order - b.order)

  const trackTopics = topics.filter((t) => t.track === activeTrack)
  const trackDone = trackTopics.filter((t) => t.status === 'completed').length
  const trackTotal = trackTopics.length
  const trackPercent = trackTotal > 0 ? Math.round((trackDone / trackTotal) * 100) : 0

  const overallDone = topics.filter((t) => t.status === 'completed').length
  const overallTotal = topics.length

  const githubHref = normalizeUrl(profile.githubUrl)
  const linkedinHref = getLinkedInHref(profile.linkedinHandle)

  const sidebarContent = (
    <div className="flex h-full w-full flex-col bg-white dark:bg-[#111114]">
      {/* Mobile drawer header */}
      <div className="flex items-center justify-between border-b border-[#E4E4E7] px-4 py-3 lg:hidden dark:border-white/[0.08]">
        <span className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Tracks &amp; phases
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-md p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Track Switcher */}
      <div className="p-3">
        <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#E4E4E7] bg-[#F2F3F5] p-0.5 dark:border-white/[0.08] dark:bg-[#0C0C0F]">
          <button
            type="button"
            onClick={() => onSelectTrack('fullstack')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition ${
              activeTrack === 'fullstack'
                ? 'bg-white text-zinc-900 shadow-xs dark:bg-white/[0.1] dark:text-zinc-50'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            <Layers className="h-3.5 w-3.5" strokeWidth={1.5} />
            Full Stack
          </button>
          <button
            type="button"
            onClick={() => onSelectTrack('dsa')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition ${
              activeTrack === 'dsa'
                ? 'bg-white text-zinc-900 shadow-xs dark:bg-white/[0.1] dark:text-zinc-50'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            DSA
          </button>
        </div>

        {/* Track summary bar */}
        <div className="mt-3 px-1">
          <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
            <span>{activeTrack === 'fullstack' ? 'Full Stack AI' : 'DSA Mastery'}</span>
            <span className="font-mono tabular-nums">
              {trackDone}/{trackTotal} ({trackPercent}%)
            </span>
          </div>
          <div className="mt-1.5 h-[2px] w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${trackPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category / Phase List */}
      <nav aria-label="Categories" className="flex-1 space-y-0.5 overflow-y-auto px-2.5 pb-3">
        <div className="px-2 pb-1 pt-1 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
          Categories
        </div>
        {trackPhases.map((phase) => {
          const phaseTopics = topics.filter((t) => t.phaseId === phase.id)
          const done = phaseTopics.filter((t) => t.status === 'completed').length
          const total = phaseTopics.length
          const isComplete = total > 0 && done === total
          const isSelected = selectedPhaseId === phase.id

          return (
            <button
              key={phase.id}
              type="button"
              onClick={() => {
                onSelectPhase(phase.id)
                onCloseMobile()
              }}
              className={`group flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-[13px] transition ${
                isSelected
                  ? 'bg-zinc-100 font-medium text-zinc-900 dark:bg-white/[0.08] dark:text-zinc-50'
                  : 'text-zinc-600 hover:bg-zinc-100/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-200'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    isComplete
                      ? 'bg-emerald-500'
                      : isSelected
                      ? 'bg-cyan-500'
                      : done > 0
                      ? 'bg-amber-500'
                      : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                />
                <span className="truncate">{phase.shortLabel || phase.title}</span>
              </div>
              <span
                className={`shrink-0 font-mono text-[11px] tabular-nums ${
                  isComplete
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-zinc-400 dark:text-zinc-500'
                }`}
              >
                {done}/{total}
              </span>
            </button>
          )
        })}

        {/* Due revisions shortcut */}
        {dueRevisionsCount > 0 && (
          <div className="pt-3">
            <button
              type="button"
              onClick={() => {
                onOpenActivity()
                onCloseMobile()
              }}
              className="flex w-full items-center justify-between gap-2 rounded-md border border-amber-500/25 bg-amber-500/[0.06] px-2.5 py-2 text-xs font-medium text-amber-700 transition hover:bg-amber-500/10 dark:text-amber-400"
            >
              <span className="inline-flex items-center gap-2">
                <BellRing className="h-3.5 w-3.5" strokeWidth={1.5} />
                Due revisions
              </span>
              <span className="font-mono text-[11px] tabular-nums">{dueRevisionsCount}</span>
            </button>
          </div>
        )}
      </nav>

      {/* Bottom meta & links */}
      <div className="border-t border-[#E4E4E7] px-3.5 py-3 text-xs dark:border-white/[0.08]">
        <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-400 dark:text-zinc-500">
          <span>All tracks</span>
          <span className="font-mono tabular-nums">
            {overallDone}/{overallTotal}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {githubHref && (
              <a
                href={githubHref}
                target="_blank"
                rel="noreferrer"
                className="rounded p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
                title="GitHub"
                aria-label="GitHub"
              >
                <Github className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
            )}
            {linkedinHref && (
              <a
                href={linkedinHref}
                target="_blank"
                rel="noreferrer"
                className="rounded p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
                title="LinkedIn"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500"
            title="Reset all data"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
            Reset
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop fixed 260px sidebar */}
      <aside className="hidden h-full w-[260px] shrink-0 border-r border-[#E4E4E7] lg:block dark:border-white/[0.08]">
        {sidebarContent}
      </aside>

      {/* Mobile slide-in sidebar drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[70] flex bg-black/50 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
        >
          <aside
            className="animate-slide-in-left h-full w-[272px] max-w-[85vw] border-r border-[#E4E4E7] shadow-2xl dark:border-white/[0.08]"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}
