import { useEffect, useState } from 'react'
import {
  Bookmark,
  ExternalLink,
  ListVideo,
  Maximize2,
  Minimize2,
  Play,
  X,
  Youtube,
} from 'lucide-react'
import { parseYouTubeUrl } from '../utils/youtube'

export default function YouTubePlayerModal({
  topic,
  video,
  minimized,
  onSelectVideo,
  onToggleMinimize,
  onClose,
  onUpdateNotes,
  onUpdateVideoNote,
}) {
  const [notesDraft, setNotesDraft] = useState('')
  const [notesSaved, setNotesSaved] = useState(true)
  const [timestampDraft, setTimestampDraft] = useState('')
  const [timestampSaved, setTimestampSaved] = useState(true)

  useEffect(() => {
    if (!topic) return
    setNotesDraft(topic.notes || '')
    setNotesSaved(true)
  }, [topic?.id])

  useEffect(() => {
    if (!video) return
    setTimestampDraft(video.timestampNote || '')
    setTimestampSaved(true)
  }, [video?.id])

  useEffect(() => {
    if (!topic) return
    if (notesDraft === (topic.notes || '')) return
    setNotesSaved(false)
    const timer = setTimeout(() => {
      onUpdateNotes(topic.id, notesDraft)
      setNotesSaved(true)
    }, 350)
    return () => clearTimeout(timer)
  }, [notesDraft, topic?.id, topic?.notes, onUpdateNotes])

  useEffect(() => {
    if (!topic || !video) return
    if (timestampDraft === (video.timestampNote || '')) return
    setTimestampSaved(false)
    const timer = setTimeout(() => {
      onUpdateVideoNote(topic.id, video.id, timestampDraft)
      setTimestampSaved(true)
    }, 350)
    return () => clearTimeout(timer)
  }, [timestampDraft, topic?.id, video?.id, video?.timestampNote, onUpdateVideoNote])

  useEffect(() => {
    if (!topic || !video || minimized) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [topic, video, minimized, onClose])

  if (!topic || !video) return null

  const parsed = parseYouTubeUrl(video.url)
  const safeEmbedUrl = video.embedUrl || (parsed.ok ? parsed.embedUrl : '')
  const fallbackHref = parsed.ok ? parsed.canonicalUrl : video.url
  const isPlaylist = parsed.ok && parsed.kind === 'playlist'
  const siblingVideos = topic.videos || []

  if (minimized) {
    return (
      <div className="fixed bottom-4 left-4 z-[65] max-w-[calc(100vw-180px)] sm:max-w-sm">
        <div className="animate-fade-in flex items-center gap-2.5 rounded-lg border border-[#E4E4E7] bg-white/95 px-3 py-2 shadow-lg backdrop-blur-md dark:border-white/[0.12] dark:bg-[#111114]/95">
          <button
            type="button"
            onClick={onToggleMinimize}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
            title="Restore player"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-rose-500/10 text-rose-500">
              <Play className="h-3 w-3 translate-x-[0.5px] fill-rose-500" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                {video.title}
              </span>
              <span className="block truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                {topic.title}
              </span>
            </span>
          </button>

          <a
            href={fallbackHref}
            target="_blank"
            rel="noreferrer"
            className="rounded p-1 text-zinc-400 transition hover:text-zinc-900 dark:hover:text-zinc-100"
            title="Open on YouTube"
            aria-label="Open on YouTube"
          >
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
          <button
            type="button"
            onClick={onToggleMinimize}
            className="rounded p-1 text-zinc-400 transition hover:text-zinc-900 dark:hover:text-zinc-100"
            title="Expand player"
            aria-label="Expand player"
          >
            <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-zinc-400 transition hover:text-rose-500"
            title="Close player"
            aria-label="Close player"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/65 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Embedded YouTube player: ${video.title}`}
      onClick={onToggleMinimize}
    >
      <div
        className="animate-modal-in flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-2xl dark:border-white/[0.1] dark:bg-[#09090B]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] px-5 py-3.5 dark:border-white/[0.08]">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-rose-500/10 text-rose-500">
              {isPlaylist ? (
                <ListVideo className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Youtube className="h-4 w-4" strokeWidth={1.5} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="truncate font-display text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                  {video.title}
                </h2>
                {isPlaylist && (
                  <span className="shrink-0 rounded bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-600 dark:text-rose-400">
                    Playlist
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                {topic.title}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href={fallbackHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-300 dark:hover:border-white/[0.16]"
              title="Open on YouTube"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Open on YouTube</span>
            </a>

            <button
              type="button"
              onClick={onToggleMinimize}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-300 dark:hover:border-white/[0.16]"
              title="Minimize player"
            >
              <Minimize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Minimize</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-500 dark:border-white/[0.08] dark:text-zinc-400"
              title="Close player"
              aria-label="Close player"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Split-View Body */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          <div className="flex flex-col gap-3.5 p-5 lg:col-span-8 lg:border-r lg:border-[#E4E4E7] dark:lg:border-white/[0.08]">
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#E4E4E7] bg-black dark:border-white/[0.08]">
              {safeEmbedUrl ? (
                <iframe
                  key={safeEmbedUrl}
                  src={safeEmbedUrl}
                  title={video.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-zinc-400">
                  <Youtube className="h-8 w-8 text-rose-500" strokeWidth={1.5} />
                  <p>Could not load embedded player.</p>
                  <a
                    href={fallbackHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white"
                  >
                    Open on YouTube <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="rounded-lg border border-[#E4E4E7] bg-[#F4F5F7] p-3.5 dark:border-white/[0.07] dark:bg-[#111114]">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="player-timestamp-note"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  <Bookmark className="h-3.5 w-3.5 text-amber-500" strokeWidth={1.5} />
                  Timestamp / revision bookmark
                </label>
                <span className="text-[11px] text-zinc-400">
                  {timestampSaved ? 'Saved' : 'Saving...'}
                </span>
              </div>
              <input
                id="player-timestamp-note"
                type="text"
                value={timestampDraft}
                onChange={(e) => setTimestampDraft(e.target.value)}
                placeholder='e.g., Watch 14:20 for closure example'
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-amber-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
              />
              <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                If a creator disables embedding, use{' '}
                <a
                  href={fallbackHref}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-rose-600 underline decoration-rose-500/30 underline-offset-2 dark:text-rose-400"
                >
                  Open on YouTube
                </a>
                .
              </p>
            </div>

            {siblingVideos.length > 1 && (
              <div>
                <div className="mb-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Saved videos ({siblingVideos.length})
                </div>
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {siblingVideos.map((v) => {
                    const active = v.id === video.id
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => onSelectVideo(topic.id, v.id)}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-400'
                            : 'border-[#E4E4E7] bg-[#F4F5F7] text-zinc-600 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-400 dark:hover:border-white/[0.16]'
                        }`}
                      >
                        <Play className="h-3 w-3" strokeWidth={1.75} />
                        <span className="max-w-[180px] truncate">{v.title}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col bg-[#F6F7F9] p-5 lg:col-span-4 dark:bg-[#0C0C0F]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor="player-key-notes"
                className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Key notes &amp; takeaways
              </label>
              <span className="text-[11px] text-zinc-400">
                {notesSaved ? 'Saved' : 'Saving...'}
              </span>
            </div>
            <textarea
              id="player-key-notes"
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Take notes while watching. Syncs live with the topic drawer."
              className="min-h-[220px] flex-1 resize-none rounded-lg border border-[#E4E4E7] bg-white p-3.5 text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            <p className="mt-2.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              Press Esc to close or click Minimize to keep browsing.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
