import {
  createInitialState,
  DEFAULT_PROFILE,
  DEFAULT_TOP_THREE,
  INITIAL_PHASES,
} from '../data/initialRoadmap'
import { getYouTubeEmbedUrl } from './youtube'

export const STORAGE_KEY = 'abhishek_dev_ai_os_v2'
const LEGACY_STORAGE_KEY = 'abhishek_dev_ai_os_v1'

export function normalizeUrl(raw) {
  const trimmed = (raw || '').trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (trimmed.includes('.') && !trimmed.includes(' ')) {
    return `https://${trimmed}`
  }
  return ''
}

export function getLinkedInHref(value) {
  const trimmed = (value || '').trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (trimmed.includes('linkedin.com')) return `https://${trimmed.replace(/^\/+/, '')}`
  const handle = trimmed.replace(/^@/, '').replace(/^in\//, '')
  return `https://www.linkedin.com/in/${encodeURIComponent(handle)}`
}

export function isValidUrl(value) {
  try {
    const candidate = normalizeUrl(value)
    if (!candidate) return false
    const parsed = new URL(candidate)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function sanitizeState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Invalid backup format: expected a JSON object.')
  }
  if (!Array.isArray(raw.topics)) {
    throw new Error('Invalid backup format: missing "topics" array.')
  }

  const base = createInitialState()
  const initialPhaseById = Object.fromEntries(INITIAL_PHASES.map((p) => [p.id, p]))

  const phases =
    Array.isArray(raw.phases) && raw.phases.length > 0
      ? raw.phases
          .filter((p) => p && typeof p.id === 'string' && typeof p.title === 'string')
          .map((p, idx) => ({
            id: p.id,
            track: p.track === 'dsa' ? 'dsa' : 'fullstack',
            order: Number.isFinite(Number(p.order)) ? Number(p.order) : idx + 1,
            shortLabel:
              typeof p.shortLabel === 'string' && p.shortLabel && !p.shortLabel.startsWith('Phase ')
                ? p.shortLabel
                : initialPhaseById[p.id]?.shortLabel || p.title,
            title: p.title,
            level: typeof p.level === 'string' ? p.level : 'Basic',
          }))
      : INITIAL_PHASES

  const validPhaseIds = new Set(phases.map((p) => p.id))

  const topics = raw.topics
    .filter((t) => t && typeof t.id === 'string' && typeof t.title === 'string')
    .map((t, idx) => {
      const track = t.track === 'dsa' ? 'dsa' : 'fullstack'
      const fallbackPhase = phases.find((p) => p.track === track)?.id || phases[0]?.id || 'fs-p1'
      const phaseId = validPhaseIds.has(t.phaseId) ? t.phaseId : fallbackPhase
      const status =
        t.status === 'completed' || t.status === 'in_progress' || t.status === 'not_started'
          ? t.status
          : 'not_started'

      const resources = Array.isArray(t.resources)
        ? t.resources
            .filter((r) => r && typeof r.url === 'string')
            .map((r) => ({
              id: typeof r.id === 'string' ? r.id : `res-${Math.random().toString(36).slice(2, 9)}`,
              title: typeof r.title === 'string' && r.title.trim() ? r.title.trim() : r.url,
              url: r.url,
              type: typeof r.type === 'string' ? r.type : 'docs',
            }))
        : []

      const videos = Array.isArray(t.videos)
        ? t.videos
            .filter((v) => v && typeof v.url === 'string')
            .map((v) => {
              const safeEmbed = getYouTubeEmbedUrl(v.url) || getYouTubeEmbedUrl(v.embedUrl)
              if (!safeEmbed) return null
              return {
                id: typeof v.id === 'string' ? v.id : `vid-${Math.random().toString(36).slice(2, 9)}`,
                title: typeof v.title === 'string' && v.title.trim() ? v.title.trim() : 'Study video',
                url: v.url.trim(),
                embedUrl: safeEmbed,
                addedAt: typeof v.addedAt === 'string' ? v.addedAt : new Date().toISOString(),
                timestampNote: typeof v.timestampNote === 'string' ? v.timestampNote : '',
              }
            })
            .filter(Boolean)
        : []

      const problems = Array.isArray(t.problems)
        ? t.problems
            .filter((p) => p && typeof p.title === 'string')
            .map((p) => ({
              id: typeof p.id === 'string' ? p.id : `prob-${Math.random().toString(36).slice(2, 9)}`,
              title: p.title.trim(),
              url: typeof p.url === 'string' ? p.url : '',
              difficulty: p.difficulty === 'Easy' || p.difficulty === 'Hard' ? p.difficulty : 'Medium',
              timeTaken: p.timeTaken === '' || p.timeTaken == null ? '' : Number(p.timeTaken) || '',
              approach: typeof p.approach === 'string' ? p.approach : '',
              resolveLater: Boolean(p.resolveLater),
            }))
        : []

      const revisions = Array.isArray(t.revisions)
        ? t.revisions
            .filter((rev) => rev && typeof rev.dueDate === 'string')
            .map((rev) => ({
              intervalDays: Number(rev.intervalDays) || 3,
              label: typeof rev.label === 'string' ? rev.label : `+${Number(rev.intervalDays) || 3}d`,
              dueDate: rev.dueDate,
              revisedAt: typeof rev.revisedAt === 'string' ? rev.revisedAt : null,
            }))
        : []

      return {
        id: t.id,
        track,
        phaseId,
        order: Number.isFinite(Number(t.order)) ? Number(t.order) : idx + 1,
        title: t.title.trim(),
        tag: typeof t.tag === 'string' ? t.tag : '',
        level: typeof t.level === 'string' ? t.level : 'Basic',
        status,
        startDate: typeof t.startDate === 'string' ? t.startDate : null,
        targetDays:
          t.targetDays != null && Number(t.targetDays) >= 1 ? Math.round(Number(t.targetDays)) : null,
        targetEndDate: typeof t.targetEndDate === 'string' ? t.targetEndDate : null,
        completedAt: typeof t.completedAt === 'string' ? t.completedAt : null,
        completedDateKey: typeof t.completedDateKey === 'string' ? t.completedDateKey : null,
        notes: typeof t.notes === 'string' ? t.notes : '',
        codeSnippet: typeof t.codeSnippet === 'string' ? t.codeSnippet : '',
        resources,
        videos,
        problems,
        revisions,
        isCustom: Boolean(t.isCustom),
      }
    })

  if (topics.length === 0) {
    throw new Error('Invalid backup format: "topics" contains no valid items.')
  }

  const heatmap = {}
  if (raw.heatmap && typeof raw.heatmap === 'object' && !Array.isArray(raw.heatmap)) {
    for (const [key, value] of Object.entries(raw.heatmap)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key) && Number(value) > 0) {
        heatmap[key] = Math.round(Number(value))
      }
    }
  }

  const studyTimeByDate = {}
  if (
    raw.studyTimeByDate &&
    typeof raw.studyTimeByDate === 'object' &&
    !Array.isArray(raw.studyTimeByDate)
  ) {
    for (const [key, value] of Object.entries(raw.studyTimeByDate)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key) && Number(value) > 0) {
        studyTimeByDate[key] = Math.round(Number(value))
      }
    }
  }

  const profileInput = raw.profile && typeof raw.profile === 'object' ? raw.profile : {}
  const profile = {
    fullName:
      typeof profileInput.fullName === 'string' && profileInput.fullName.trim()
        ? profileInput.fullName.trim()
        : DEFAULT_PROFILE.fullName,
    subtitle:
      typeof profileInput.subtitle === 'string' && profileInput.subtitle.trim()
        ? profileInput.subtitle.trim()
        : DEFAULT_PROFILE.subtitle,
    avatar: typeof profileInput.avatar === 'string' ? profileInput.avatar : null,
    githubUrl:
      typeof profileInput.githubUrl === 'string'
        ? profileInput.githubUrl.trim()
        : DEFAULT_PROFILE.githubUrl,
    linkedinHandle:
      typeof profileInput.linkedinHandle === 'string'
        ? profileInput.linkedinHandle.trim()
        : DEFAULT_PROFILE.linkedinHandle,
  }

  const topThreeGoals =
    Array.isArray(raw.topThreeGoals) && raw.topThreeGoals.length === 3
      ? raw.topThreeGoals.map((g, idx) => ({
          id: typeof g?.id === 'string' ? g.id : `goal-${idx + 1}`,
          text: typeof g?.text === 'string' ? g.text : '',
          done: Boolean(g?.done),
        }))
      : DEFAULT_TOP_THREE.map((g) => ({ ...g }))

  const sw = raw.stopwatch && typeof raw.stopwatch === 'object' ? raw.stopwatch : {}
  const stopwatch = {
    elapsedSeconds: Number.isFinite(Number(sw.elapsedSeconds))
      ? Math.max(0, Math.floor(Number(sw.elapsedSeconds)))
      : 0,
    startedAt:
      sw.running && Number.isFinite(Number(sw.startedAt)) ? Number(sw.startedAt) : null,
    running: Boolean(sw.running && Number.isFinite(Number(sw.startedAt))),
  }

  const validTopicIds = new Set(topics.map((t) => t.id))
  const activeTopicId =
    typeof raw.activeTopicId === 'string' && validTopicIds.has(raw.activeTopicId)
      ? raw.activeTopicId
      : null
  const lastActiveTopicId =
    typeof raw.lastActiveTopicId === 'string' && validTopicIds.has(raw.lastActiveTopicId)
      ? raw.lastActiveTopicId
      : activeTopicId

  return {
    ...base,
    version: 2,
    theme: raw.theme === 'light' ? 'light' : 'dark',
    profile,
    phases,
    topics,
    activeTopicId,
    lastActiveTopicId,
    heatmap,
    studyTimeByDate,
    stopwatch,
    topThreeGoals,
    lastUpdated: new Date().toISOString(),
  }
}

export function loadState() {
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY)
    if (rawV2) {
      return sanitizeState(JSON.parse(rawV2))
    }
    // Seamless upgrade from v1 if present
    const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY)
    if (rawV1) {
      const migrated = sanitizeState(JSON.parse(rawV1))
      saveState(migrated)
      return migrated
    }
    return createInitialState()
  } catch {
    return createInitialState()
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return { ok: true }
  } catch (err) {
    return {
      ok: false,
      error:
        err?.name === 'QuotaExceededError'
          ? 'Storage quota exceeded. Try a smaller photo or export a backup.'
          : 'Could not save to localStorage.',
    }
  }
}

export function clearState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
    window.localStorage.removeItem(LEGACY_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}

export function exportStateAsJson(state) {
  const payload = JSON.stringify(
    {
      ...state,
      exportedAt: new Date().toISOString(),
      app: "Abhishek's Dev & AI OS",
    },
    null,
    2
  )
  const blob = new Blob([payload], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const dateStamp = new Date().toISOString().slice(0, 10)
  const link = document.createElement('a')
  link.href = url
  link.download = `abhishek-dev-ai-os-backup-${dateStamp}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function parseImportedJson(text) {
  const parsed = JSON.parse(text)
  return sanitizeState(parsed)
}
