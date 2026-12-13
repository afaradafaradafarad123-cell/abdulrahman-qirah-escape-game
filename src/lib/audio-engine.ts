'use client'

// Small synthesized sound effects + ambient library music via WebAudio.
// No audio files needed; everything starts only after a user interaction.

let ctx: AudioContext | null = null
let master: GainNode | null = null
let ambientNodes: { stop: () => void } | null = null
let soundOn = true
let musicOn = true

export function setSoundEnabled(on: boolean) { soundOn = on }
export function setMusicEnabled(on: boolean) {
  musicOn = on
  if (!on) stopAmbient()
}

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.9
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, gain: number, slideTo?: number) {
  if (!ctx || !master) return
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur)
  g.gain.setValueAtTime(0, start)
  g.gain.linearRampToValueAtTime(gain, start + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(g); g.connect(master)
  osc.start(start); osc.stop(start + dur + 0.05)
}

function noiseBurst(start: number, dur: number, gain: number, filterFreq: number, type: BiquadFilterType = 'bandpass') {
  if (!ctx || !master) return
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur))
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = ctx.createBufferSource(); src.buffer = buffer
  const filter = ctx.createBiquadFilter(); filter.type = type; filter.frequency.value = filterFreq; filter.Q.value = 0.8
  const g = ctx.createGain(); g.gain.value = gain
  src.connect(filter); filter.connect(g); g.connect(master)
  src.start(start)
}

export type SfxName = 'lock' | 'returned' | 'paper' | 'clue' | 'chime' | 'click' | 'door'

export function playSfx(name: SfxName) {
  if (!soundOn) return
  const c = ensureCtx(); if (!c) return
  const t = c.currentTime + 0.01
  switch (name) {
    case 'click': tone(660, t, 0.07, 'sine', 0.05); break
    case 'clue': tone(880, t, 0.12, 'sine', 0.07); tone(1318, t + 0.07, 0.16, 'sine', 0.06); break
    case 'paper': noiseBurst(t, 0.28, 0.12, 1800); noiseBurst(t + 0.08, 0.2, 0.07, 2600); break
    case 'returned': tone(220, t, 0.22, 'triangle', 0.1, 174); noiseBurst(t, 0.12, 0.05, 500, 'lowpass'); break
    case 'lock':
      noiseBurst(t, 0.06, 0.16, 3200, 'highpass')
      tone(196, t + 0.05, 0.3, 'triangle', 0.12)
      tone(523, t + 0.14, 0.35, 'sine', 0.09)
      tone(784, t + 0.24, 0.45, 'sine', 0.09)
      tone(1046, t + 0.34, 0.6, 'sine', 0.07)
      break
    case 'chime':
      ;[659, 784, 988, 1318].forEach((f, i) => tone(f, t + i * 0.11, 0.7, 'sine', 0.06))
      break
    case 'door':
      noiseBurst(t, 0.9, 0.05, 300, 'lowpass')
      tone(98, t, 0.9, 'sine', 0.08, 73)
      tone(587, t + 0.55, 0.8, 'sine', 0.05)
      tone(880, t + 0.75, 1.0, 'sine', 0.045)
      break
  }
}

// Gentle ambient pad: slow royal chord progression, very low volume.
export function startAmbient() {
  if (!musicOn || ambientNodes) return
  const c = ensureCtx(); if (!c || !master) return
  const gain = c.createGain(); gain.gain.value = 0
  gain.gain.linearRampToValueAtTime(0.035, c.currentTime + 2.5)
  gain.connect(master)
  const chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 220, 329.6]]
  let step = 0
  let stopped = false
  const oscs: OscillatorNode[] = []
  const playChord = () => {
    if (stopped || !ctx) return
    const chord = chords[step % chords.length]; step++
    const now = ctx.currentTime
    chord.forEach((freq) => {
      const osc = ctx!.createOscillator(); osc.type = 'sine'; osc.frequency.value = freq
      const g = ctx!.createGain()
      g.gain.setValueAtTime(0, now)
      g.gain.linearRampToValueAtTime(0.33, now + 2.2)
      g.gain.linearRampToValueAtTime(0, now + 7.5)
      osc.connect(g); g.connect(gain)
      osc.start(now); osc.stop(now + 7.6)
      oscs.push(osc)
    })
  }
  playChord()
  const timer = window.setInterval(playChord, 6000)
  ambientNodes = {
    stop: () => {
      stopped = true
      window.clearInterval(timer)
      if (ctx) gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6)
      window.setTimeout(() => { oscs.forEach((o) => { try { o.stop() } catch { /* already stopped */ } }); gain.disconnect() }, 800)
    },
  }
}

export function stopAmbient() {
  ambientNodes?.stop()
  ambientNodes = null
}
