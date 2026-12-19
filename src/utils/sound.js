// Subtle Web Audio API chime for Pomodoro completion (zero external audio files needed)

let audioCtx = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  return audioCtx
}

export function playCompletionChime() {
  try {
    const ctx = getAudioContext()
    if (!ctx) return

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }

    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99] // C5 -> E5 -> G5 soft triad

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + idx * 0.14)

      gain.gain.setValueAtTime(0.0001, now + idx * 0.14)
      gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.14 + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.55)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now + idx * 0.14)
      osc.stop(now + idx * 0.14 + 0.6)
    })
  } catch {
    // Ignore audio errors (e.g., restricted autoplay environments)
  }
}
