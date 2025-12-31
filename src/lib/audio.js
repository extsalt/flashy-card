'use client'

let audioCtx = null

const getAudioCtx = () => {
    if (typeof window === 'undefined') return null
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    }
    return audioCtx
}

// Check if sound is muted in localStorage
const isMuted = () => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem('flashy_muted') === 'true'
}

export const playFlip = () => {
    if (isMuted()) return
    const ctx = getAudioCtx()
    if (!ctx) return

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(400, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.1)

    gain.gain.setValueAtTime(0.1, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.1)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.1)
}

export const playSuccess = () => {
    if (isMuted()) return
    const ctx = getAudioCtx()
    if (!ctx) return

    const now = ctx.currentTime

    // Simple chime
    const playNote = (freq, time, duration) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, time)

        gain.gain.setValueAtTime(0, time)
        gain.gain.linearRampToValueAtTime(0.1, time + 0.05)
        gain.gain.linearRampToValueAtTime(0, time + duration)

        osc.connect(gain)
        gain.connect(ctx.destination)

        osc.start(time)
        osc.stop(time + duration)
    }

    playNote(523.25, now, 0.3) // C5
    playNote(659.25, now + 0.1, 0.3) // E5
    playNote(783.99, now + 0.2, 0.4) // G5
}

export const playAction = () => {
    if (isMuted()) return
    const ctx = getAudioCtx()
    if (!ctx) return

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(150, ctx.currentTime)

    gain.gain.setValueAtTime(0.05, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.05)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + 0.05)
}
