'use client'

// Shared narration engine: ONE audio element for every voice clip in the game
// (Hotaru guide, dialogues, passages, demo). Browsers block sound before the
// first user interaction, so:
//  - the splash screen is a start gate: the tap that dismisses it unlocks audio;
//  - any clip requested while still locked becomes "pending" and plays on the
//    very first pointerdown/keydown anywhere (no silent failures);
//  - after unlock, every screen's narration autoplays through the same element.

type NarrationCallbacks = {
  onEnded?: () => void
  onPlaying?: () => void
  onBlocked?: () => void
}

let element: HTMLAudioElement | null = null
let unlocked = false
let muted = false
let pending: { src: string; callbacks: NarrationCallbacks } | null = null
let listenersInstalled = false
let currentCallbacks: NarrationCallbacks = {}

function ensureElement(): HTMLAudioElement {
  if (!element) {
    element = new Audio()
    element.preload = 'auto'
    element.onended = () => { const cb = currentCallbacks; currentCallbacks = {}; cb.onEnded?.() }
  }
  return element
}

function attemptPlay(src: string, callbacks: NarrationCallbacks): void {
  const audio = ensureElement()
  currentCallbacks = callbacks
  if (audio.src !== src) audio.src = src
  audio.currentTime = 0
  audio.play().then(() => {
    unlocked = true
    if (pending?.src === src) pending = null
    callbacks.onPlaying?.()
  }).catch(() => {
    // Blocked by autoplay policy (or interrupted): keep it pending and let the
    // first interaction start it. Never fail silently.
    pending = { src, callbacks }
    installNarrationUnlock()
    callbacks.onBlocked?.()
  })
}

/** Install one-time global listeners that unlock audio on first interaction. */
export function installNarrationUnlock(): void {
  if (listenersInstalled || typeof window === 'undefined') return
  listenersInstalled = true
  const unlock = () => {
    unlocked = true
    if (pending && !muted) {
      const { src, callbacks } = pending
      pending = null
      attemptPlay(src, callbacks)
    }
  }
  window.addEventListener('pointerdown', unlock, { capture: true })
  window.addEventListener('keydown', unlock, { capture: true })
}

/** Call inside a user gesture (e.g. splash tap) to unlock audio immediately. */
export function unlockNarration(): void {
  unlocked = true
  installNarrationUnlock()
  if (pending && !muted) {
    const { src, callbacks } = pending
    pending = null
    attemptPlay(src, callbacks)
  }
}

export function isNarrationUnlocked(): boolean { return unlocked }

export function setNarrationMuted(on: boolean): void {
  muted = on
  if (on) {
    pending = null
    if (element) element.pause()
  }
}

export function playNarration(src: string, callbacks: NarrationCallbacks = {}): HTMLAudioElement {
  const audio = ensureElement()
  if (muted) {
    // Respect mute, but keep sequenced flows (demo) moving.
    currentCallbacks = {}
    window.setTimeout(() => callbacks.onEnded?.(), 400)
    return audio
  }
  attemptPlay(src, callbacks)
  return audio
}

export function stopNarration(): void {
  pending = null
  currentCallbacks = {}
  if (element) { element.pause(); element.currentTime = 0 }
}

export function narrationElement(): HTMLAudioElement | null { return element }
