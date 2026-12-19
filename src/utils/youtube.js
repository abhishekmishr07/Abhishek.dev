// Safe YouTube URL parser & privacy-enhanced embed URL generator

const VIDEO_ID_RE = /^[a-zA-Z0-9_-]{11}$/
const PLAYLIST_ID_RE = /^[a-zA-Z0-9_-]{10,64}$/

const ALLOWED_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
])

function parseTimestampSeconds(raw) {
  if (!raw) return 0
  const str = String(raw).trim().toLowerCase()
  if (/^\d+$/.test(str)) return Number(str)

  const match = str.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/)
  if (!match) return 0
  const hours = Number(match[1] || 0)
  const mins = Number(match[2] || 0)
  const secs = Number(match[3] || 0)
  return hours * 3600 + mins * 60 + secs
}

export function parseYouTubeUrl(rawInput) {
  const raw = (rawInput || '').trim()
  if (!raw) {
    return { ok: false, error: 'Please paste a YouTube video or playlist URL.' }
  }

  let candidate = raw
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`
  }

  let parsed
  try {
    parsed = new URL(candidate)
  } catch {
    return { ok: false, error: 'That does not look like a valid URL. Try copying the full link from YouTube.' }
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only http/https YouTube links are supported.' }
  }

  const host = parsed.hostname.toLowerCase()
  if (!ALLOWED_HOSTS.has(host)) {
    return {
      ok: false,
      error: 'Please enter a valid YouTube link (youtube.com, youtu.be, shorts, or playlist).',
    }
  }

  const path = parsed.pathname.replace(/\/+$/, '')
  const search = parsed.searchParams
  const listParam = search.get('list')
  const startSeconds = parseTimestampSeconds(search.get('t') || search.get('start'))

  let videoId = null
  let playlistId = listParam && PLAYLIST_ID_RE.test(listParam) ? listParam : null

  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const seg = path.split('/').filter(Boolean)[0]
    if (seg && VIDEO_ID_RE.test(seg)) videoId = seg
  } else if (path === '/watch') {
    const v = search.get('v')
    if (v && VIDEO_ID_RE.test(v)) videoId = v
  } else if (path.startsWith('/shorts/')) {
    const seg = path.split('/')[2]
    if (seg && VIDEO_ID_RE.test(seg)) videoId = seg
  } else if (path.startsWith('/embed/videoseries')) {
    if (!playlistId) {
      return { ok: false, error: 'Playlist link is missing a valid playlist ID.' }
    }
  } else if (path.startsWith('/embed/')) {
    const seg = path.split('/')[2]
    if (seg && VIDEO_ID_RE.test(seg)) videoId = seg
  } else if (path.startsWith('/live/')) {
    const seg = path.split('/')[2]
    if (seg && VIDEO_ID_RE.test(seg)) videoId = seg
  } else if (path === '/playlist') {
    if (!playlistId) {
      return { ok: false, error: 'Please paste a full YouTube playlist URL containing ?list=...' }
    }
  }

  // Build privacy-enhanced embed URL
  if (videoId) {
    const params = new URLSearchParams()
    params.set('rel', '0')
    params.set('modestbranding', '1')
    if (startSeconds > 0) params.set('start', String(startSeconds))
    if (playlistId) params.set('list', playlistId)

    const canonical = playlistId
      ? `https://www.youtube.com/watch?v=${videoId}&list=${playlistId}`
      : `https://www.youtube.com/watch?v=${videoId}`

    return {
      ok: true,
      kind: playlistId ? 'playlist_video' : 'video',
      videoId,
      playlistId,
      startSeconds,
      canonicalUrl: canonical,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
    }
  }

  if (playlistId) {
    const params = new URLSearchParams()
    params.set('list', playlistId)
    params.set('rel', '0')
    return {
      ok: true,
      kind: 'playlist',
      videoId: null,
      playlistId,
      startSeconds: 0,
      canonicalUrl: `https://www.youtube.com/playlist?list=${playlistId}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?${params.toString()}`,
      thumbnailUrl: null,
    }
  }

  return {
    ok: false,
    error: 'Could not find a valid YouTube video or playlist ID in that link.',
  }
}

export function getYouTubeEmbedUrl(url) {
  const result = parseYouTubeUrl(url)
  return result.ok ? result.embedUrl : null
}
