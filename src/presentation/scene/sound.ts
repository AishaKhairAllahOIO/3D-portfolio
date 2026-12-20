let ctx: AudioContext | null = null
let audioErrorReported = false

const audio = () => {
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume().catch(reportAudioError)
  return ctx
}

function reportAudioError(error: unknown) {
  if (error instanceof DOMException && ['NotAllowedError', 'InvalidStateError'].includes(error.name)) return
  if (audioErrorReported) return
  audioErrorReported = true
  console.warn('Room audio feedback is unavailable.', error)
}

export function playClick(up: boolean) {
  try {
    const c = audio()
    const t = c.currentTime
    const master = c.createGain()
    master.gain.value = 0.55
    master.connect(c.destination)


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
  } catch (error) {
    reportAudioError(error)
  }
}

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
  } catch (error) {
    reportAudioError(error)
  }
}
