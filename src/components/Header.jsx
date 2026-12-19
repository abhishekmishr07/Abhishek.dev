import { useEffect, useRef, useState } from 'react'
import {
  Camera,
  Check,
  Download,
  Github,
  Linkedin,
  Moon,
  Pencil,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { formatClock, formatFullDate, getGreeting } from '../utils/dateUtils'
import { getLinkedInHref, normalizeUrl } from '../utils/storage'

function compressImageToDataUrl(file, maxDim = 320, quality = 0.85) {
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

export default function Header({
  profile,
  theme,
  onToggleTheme,
  onUpdateProfile,
  onExportJson,
  onImportJson,
  onRequestReset,
  onNotify,
}) {
  const [now, setNow] = useState(() => new Date())
  const [editingSocials, setEditingSocials] = useState(false)
  const [githubDraft, setGithubDraft] = useState(profile.githubUrl || '')
  const [linkedinDraft, setLinkedinDraft] = useState(profile.linkedinHandle || '')
  const photoInputRef = useRef(null)
  const importInputRef = useRef(null)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    setGithubDraft(profile.githubUrl || '')
    setLinkedinDraft(profile.linkedinHandle || '')
  }, [profile.githubUrl, profile.linkedinHandle])

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      onNotify('Please choose a valid image file (PNG, JPG, WebP, etc.).', 'error')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      onNotify('Image is too large. Please pick an image under 5 MB.', 'error')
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

  const handleRemovePhoto = () => {
    onUpdateProfile({ avatar: null })
    onNotify('Profile photo removed.', 'info')
  }

  const handleSaveSocials = (e) => {
    e.preventDefault()
    const rawGit = githubDraft.trim()
    if (rawGit && !normalizeUrl(rawGit)) {
      onNotify('Please enter a valid GitHub URL.', 'error')
      return
    }
    onUpdateProfile({
      githubUrl: rawGit ? normalizeUrl(rawGit) : '',
      linkedinHandle: linkedinDraft.trim(),
    })
    setEditingSocials(false)
    onNotify('Social links updated.', 'success')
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

  const githubHref = normalizeUrl(profile.githubUrl)
  const displayGithub = githubHref
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/\/+$/, '')

  const linkedinHref = getLinkedInHref(profile.linkedinHandle)
  const displayLinkedIn = (profile.linkedinHandle || '')
    .replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, '')
    .replace(/\/+$/, '')

  return (
    <header className="space-y-6">
      {/* Slim single-row top bar */}
      <div className="flex items-center justify-between gap-3 border-b border-[#E4E4E7] pb-3.5 dark:border-white/[0.08]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-display text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            ABHISHEK.OS
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" title="Online" />
          <span className="hidden text-xs text-zinc-400 sm:inline dark:text-zinc-500">
            Dev &amp; AI workspace
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-300 dark:hover:border-white/[0.16] dark:hover:text-white"
            title="Export backup JSON"
          >
            <Download className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
            <span className="hidden sm:inline">Export</span>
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
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-300 dark:hover:border-white/[0.16] dark:hover:text-white"
            title="Import backup JSON"
          >
            <Upload className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
            <span className="hidden sm:inline">Import</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-zinc-600 transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-[#111114] dark:text-zinc-400 dark:hover:border-white/[0.16] dark:hover:text-white"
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
            onClick={onRequestReset}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
            title="Reset all data"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Identity + Live Clock row */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Avatar + Name + Subtitle + Links */}
        <div className="flex items-start gap-4 min-w-0 sm:items-center">
          <div className="relative shrink-0">
            <div className="group relative h-16 w-16 overflow-hidden rounded-lg border border-[#E4E4E7] bg-white dark:border-white/[0.08] dark:bg-[#111114]">
              {profile.avatar ? (
                <img
                  src={profile.avatar}
                  alt={profile.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-lg font-semibold text-zinc-700 dark:text-zinc-200">
                  {initials}
                </div>
              )}

              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 bg-black/60 text-[10px] font-medium text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100"
                title={profile.avatar ? 'Replace photo' : 'Upload photo'}
                aria-label={profile.avatar ? 'Replace photo' : 'Upload photo'}
              >
                <Camera className="h-4 w-4" strokeWidth={1.5} />
                <span>{profile.avatar ? 'Replace' : 'Upload'}</span>
              </button>
            </div>

            {profile.avatar && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="mt-1 flex w-full items-center justify-center gap-1 text-[11px] text-zinc-400 transition hover:text-rose-500"
                title="Remove photo"
              >
                <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                <span>Remove</span>
              </button>
            )}

            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-zinc-900 sm:text-[26px] dark:text-zinc-50">
                {profile.fullName}
              </h1>
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                {getGreeting(now)}
              </span>
            </div>

            <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
              {profile.subtitle}
            </p>

            {/* Social links */}
            {!editingSocials ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                {githubHref && (
                  <a
                    href={githubHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    <Github className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span className="truncate max-w-[180px]">{displayGithub || 'GitHub'}</span>
                  </a>
                )}

                {linkedinHref && (
                  <a
                    href={linkedinHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    <Linkedin className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span className="truncate max-w-[180px]">{displayLinkedIn || 'LinkedIn'}</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setEditingSocials(true)}
                  className="inline-flex items-center gap-1 text-zinc-400 transition hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300"
                  title="Edit social links"
                >
                  <Pencil className="h-3 w-3" strokeWidth={1.5} />
                  <span>Edit</span>
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSaveSocials}
                className="mt-2.5 flex flex-col gap-2 rounded-lg border border-[#E4E4E7] bg-white p-2 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#111114]"
              >
                <input
                  type="text"
                  value={githubDraft}
                  onChange={(e) => setGithubDraft(e.target.value)}
                  placeholder="https://github.com/username"
                  className="flex-1 rounded-md border border-[#E4E4E7] bg-[#F4F5F7] px-2.5 py-1.5 text-xs text-zinc-900 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                />
                <input
                  type="text"
                  value={linkedinDraft}
                  onChange={(e) => setLinkedinDraft(e.target.value)}
                  placeholder="LinkedIn handle or URL"
                  className="flex-1 rounded-md border border-[#E4E4E7] bg-[#F4F5F7] px-2.5 py-1.5 text-xs text-zinc-900 outline-none focus:border-cyan-500 dark:border-white/[0.08] dark:bg-[#0C0C0F] dark:text-zinc-100"
                />
                <div className="flex items-center gap-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                  >
                    <Check className="h-3 w-3" strokeWidth={1.75} />
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGithubDraft(profile.githubUrl || '')
                      setLinkedinDraft(profile.linkedinHandle || '')
                      setEditingSocials(false)
                    }}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E4E4E7] text-zinc-500 transition hover:text-zinc-900 dark:border-white/[0.08] dark:hover:text-zinc-100"
                    aria-label="Cancel editing links"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right: Balanced Live Clock & Date */}
        <div className="flex shrink-0 flex-col items-start sm:items-end">
          <div className="font-mono text-2xl font-medium tabular-nums tracking-tight text-zinc-900 sm:text-[28px] dark:text-zinc-100">
            {formatClock(now)}
          </div>
          <div className="mt-0.5 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {formatFullDate(now)}
          </div>
        </div>
      </div>
    </header>
  )
}
