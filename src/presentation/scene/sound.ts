let ctx: AudioContext | null = null

const audio = () => {
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/**
 * A soft, rounded "tock" for the wall switch, like pressing a good quality rocker:
 * a short low note that falls away, plus a whisper of filtered air. No audio files needed.
 */
export function playClick(up: boolean) {
  try {
    const c = audio()
    const t = c.currentTime
    const master = c.createGain()
    master.gain.value = 0.55
    master.connect(c.destination)

    // the body of the sound
    const osc = c.createOscillator()
    const og = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(up ? 340 : 260, t)
    osc.frequency.exponentialRampToValueAtTime(120, t + 0.09)
    og.gain.setValueAtTime(0.0001, t)
    og.gain.exponentialRampToValueAtTime(0.16, t + 0.012)
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.13)
    osc.connect(og).connect(master)
    osc.start(t)
    osc.stop(t + 0.15)

    // a tiny breath of plastic, softened with a low-pass filter
    const len = Math.floor(c.sampleRate * 0.05)
    const buf = c.createBuffer(1, len, c.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const noise = c.createBufferSource()
    noise.buffer = buf
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 1400
    const ng = c.createGain()
    ng.gain.setValueAtTime(0.05, t)
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
    noise.connect(lp).connect(ng).connect(master)
    noise.start(t)
  } catch {
    // no audio available: the switch still works
  }
}

/** A quiet two-note chime, started only by the visitor's bell activation. */
export function playBell() {
  try {
    const c = audio()
    const t = c.currentTime
    const master = c.createGain()
    master.gain.value = 0.22
    master.connect(c.destination)

    ;[880, 1174].forEach((frequency, index) => {
      const start = t + index * 0.08
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(frequency, start)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.6)
      osc.connect(gain).connect(master)
      osc.start(start)
      osc.stop(start + 0.62)
    })
  } catch {
    // The entrance still works when audio is unavailable.
  }
}
