'use client'

import Dexie, { type Table } from 'dexie'

export type GameSettings = {
  textScale: number
  animationIntensity: number
  dialogueSpeed: number
  reducedMotion: boolean
  hintsEnabled: boolean
  autoAdvance: boolean
}

export type GameSave = {
  id: number
  version: 1
  playerName: string
  currentChapter: number
  completedChapters: number[]
  sceneProgress: number
  submittedAnswers: Record<string, string>
  selectedEvidence: Record<string, string[]>
  explanations: Record<string, string>
  extraAnswers: Record<string, string>
  attemptCounts: Record<string, number>
  score: number
  achievements: string[]
  settings: GameSettings
  startedAt: number
  updatedAt: number
  prologueComplete: boolean
}

export const defaultSettings: GameSettings = {
  textScale: 1,
  animationIntensity: 65,
  dialogueSpeed: 40,
  reducedMotion: false,
  hintsEnabled: true,
  autoAdvance: false,
}

export function createEmptySave(id: number): GameSave {
  const now = Date.now()
  return {
    id, version: 1, playerName: 'قارئ المكتبة', currentChapter: 0,
    completedChapters: [],     sceneProgress: 0, submittedAnswers: {}, selectedEvidence: {},
    explanations: {}, extraAnswers: {}, attemptCounts: {},
    score: 0, achievements: [], settings: defaultSettings,
    startedAt: now, updatedAt: now, prologueComplete: false,
  }
}

class ReadingRoomDB extends Dexie {
  saves!: Table<GameSave, number>

  constructor() {
    super('reading-escape-room')
    this.version(1).stores({ saves: 'id, updatedAt' })
  }
}

export const gameDB = new ReadingRoomDB()

export function isValidSave(value: unknown): value is GameSave {
  if (!value || typeof value !== 'object') return false
  const save = value as Partial<GameSave>
  const validRecord = (item: unknown): item is Record<string, unknown> => Boolean(item) && typeof item === 'object' && !Array.isArray(item)
  const validIds = Array.isArray(save.completedChapters) && save.completedChapters.every((n) => Number.isInteger(n) && n >= 1 && n <= 4)
  const settings = save.settings as Partial<GameSettings> | undefined
  const validSettings = Boolean(settings) && typeof settings === 'object'
    && typeof settings.reducedMotion === 'boolean' && typeof settings.hintsEnabled === 'boolean'
    && typeof settings.autoAdvance === 'boolean' && typeof settings.textScale === 'number' && settings.textScale >= 0.8 && settings.textScale <= 1.5
    && typeof settings.animationIntensity === 'number' && settings.animationIntensity >= 0 && settings.animationIntensity <= 100
    && typeof settings.dialogueSpeed === 'number' && settings.dialogueSpeed >= 10 && settings.dialogueSpeed <= 70
  const validEvidence = validRecord(save.selectedEvidence) && Object.values(save.selectedEvidence).every((items) => Array.isArray(items) && items.length <= 5 && items.every((entry) => typeof entry === 'string' && entry.length < 500))
  const validAnswerRecord = validRecord(save.submittedAnswers) && Object.values(save.submittedAnswers).every((entry) => typeof entry === 'string' && entry.length < 2000)
  const validTextRecord = (record: unknown) => validRecord(record) && Object.values(record).every((entry) => typeof entry === 'string' && entry.length < 2000)
  const validAttempts = validRecord(save.attemptCounts) && Object.values(save.attemptCounts).every((entry) => Number.isInteger(entry) && Number(entry) >= 0 && Number(entry) <= 1000)
  return save.version === 1 && Number.isInteger(save.id) && (save.id as number) >= 1 && (save.id as number) <= 3
    && Number.isInteger(save.currentChapter) && (save.currentChapter as number) >= 0 && (save.currentChapter as number) <= 4
    && Number.isInteger(save.sceneProgress) && (save.sceneProgress as number) >= 0 && (save.sceneProgress as number) <= 5
    && validIds && typeof save.prologueComplete === 'boolean'
    && Array.isArray(save.achievements) && save.achievements.length <= 20 && save.achievements.every((item) => typeof item === 'string' && item.length <= 40)
    && Number.isInteger(save.score) && (save.score as number) >= 0 && (save.score as number) <= 4
    && typeof save.updatedAt === 'number' && typeof save.startedAt === 'number'
    && typeof save.playerName === 'string' && save.playerName.length <= 80
    && validSettings && validEvidence && validAnswerRecord && validTextRecord(save.explanations)
    && validTextRecord(save.extraAnswers) && validAttempts
}
