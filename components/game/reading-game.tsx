'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, CircleHelp, Clock3, Download, Expand, Eye, FileUp, KeyRound, ListChecks, Menu, Pause, Play, Presentation, RotateCcw, Settings2, Sparkles, Users, Volume2, VolumeX, X } from 'lucide-react'
import { chapters, debriefQuestions, epilogue, prologue, rubricDimensions } from '@/src/data/chapters'
import { guideClips, type GuideClipId } from '@/src/lib/voice-clips'
import { extraClips } from '@/src/lib/extra-voice-clips'
import { DoorProgress, LockCelebration, Padlock, SpeakerButton, TeamRolesBar, TestRunner, CertificateButton, exportLockLogCsv, playClip, stopClipAudio } from '@/components/game/features'
import { preTest, postTest, type TestResult } from '@/src/data/tests'
import { playSfx, setMusicEnabled, setSoundEnabled, startAmbient, stopAmbient } from '@/src/lib/audio-engine'
import { coverArt } from '@/src/lib/cover-art'
import { brandLogo } from '@/src/lib/brand-logo'
import { installNarrationUnlock, playNarration, setNarrationMuted, stopNarration, unlockNarration } from '@/src/lib/narration'
import { createEmptySave, defaultSettings, gameDB, isValidSave, type GameSave, type GameSettings } from '@/src/lib/save-system'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const HOTARU_IMAGE = `${BASE_PATH}/assets/characters/hotaru.webp`
const INTRO_KEY = 'reading-escape-intro-seen'
const ACHIEVEMENT_LABELS: Record<string, string> = {
  journey: 'بداية الرحلة', careful: 'قارئ متأنٍ', clues: 'مكتشف الأدلة', context: 'سيد السياق', detective: 'عين المحقق', guardian: 'حارس الذكريات',
}

type Screen = 'intro' | 'menu' | 'prologue' | 'chapters' | 'chapter' | 'bridge' | 'epilogue' | 'results' | 'settings' | 'credits' | 'pretest' | 'posttest'

function BrandMark({ small = false }: { small?: boolean }) {
  return <span className={`brand-mark${small ? ' brand-mark-small' : ''}`}>
    <img src={brandLogo} alt="شعار عبدالرحمن هشام" />
  </span>
}

function Hotaru({ compact = false }: { compact?: boolean }) {
  return <div className={`hotaru-frame${compact ? ' hotaru-compact' : ''}`}>
    <img src={HOTARU_IMAGE} alt="هوتارو، حارسة مكتبة الحكايات المنسية" />
    <span className="hotaru-name">هوتارو <span>حارسة المكتبة</span></span>
  </div>
}

function stopGuideAudio() { stopNarration() }

function HotaruGuide({ clipId, extraClipId }: { clipId?: GuideClipId; extraClipId?: string }) {
  const clip = extraClipId ? extraClips[extraClipId] : guideClips[clipId as GuideClipId]
  const [typed, setTyped] = useState(0)
  const [speaking, setSpeaking] = useState(false)
  const [needsTap, setNeedsTap] = useState(false)
  const [bouncing, setBouncing] = useState(false)

  const play = useCallback(() => {
    setTyped(0)
    setNeedsTap(false)
    playNarration(clip.audio, {
      onPlaying: () => { setSpeaking(true); setNeedsTap(false) },
      onEnded: () => setSpeaking(false),
      onBlocked: () => { setSpeaking(false); setNeedsTap(true) },
    })
  }, [clip])

  // Speak automatically as soon as the screen appears. The splash tap unlocks
  // audio, so this plays immediately; if the browser still blocks it (e.g.
  // landing straight on the menu), the clip stays pending in the narration
  // engine and starts on the first tap/keypress anywhere.
  useEffect(() => {
    play()
    return () => { stopNarration(); setSpeaking(false) }
  }, [play])

  useEffect(() => {
    if (typed >= clip.text.length) return
    const timer = window.setTimeout(() => setTyped((value) => Math.min(clip.text.length, value + 1)), 26)
    return () => window.clearTimeout(timer)
  }, [typed, clip])

  return <div className="hotaru-guide">
    <button type="button" className={`guide-character${speaking ? ' is-speaking' : ''}${bouncing ? ' is-bouncing' : ''}`}
      onDoubleClick={play}
      onClick={() => { setBouncing(true); window.setTimeout(() => setBouncing(false), 450) }}
      aria-label="هوتارو — اضغط مرتين لسماعها" title="اضغط عليّ مرتين عشان تسمعني">
      <img src={HOTARU_IMAGE} alt="هوتارو، حارسة مكتبة الحكايات المنسية" />
      <span className="guide-sparkles" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i></span><span className="guide-nameplate">هوتارو <small>حارسة المكتبة</small></span>
    </button>
    <div className="guide-bubble" onClick={() => setTyped(clip.text.length)} title="اضغط لإظهار النص كاملًا">
      <span className="speaker-label">هوتارو</span>
      <p className="bubble-text">
        <span className="bubble-ghost" aria-hidden="true">{clip.text}</span>
        <span className="bubble-typed">{clip.text.slice(0, typed)}{typed < clip.text.length && <span className="type-cursor">▍</span>}</span>
      </p>
      <div className="guide-actions">
        <button type="button" className="quiet-button" onClick={(event) => { event.stopPropagation(); play() }}><Volume2 size={15} /> اسمع هوتارو</button>
        <small>{needsTap ? 'اضغط في أي مكان عشان تسمعني' : 'اضغط عليّ مرتين عشان تسمعني'}</small>
      </div>
    </div>
  </div>
}

function formatDate(value?: number) {
  if (!value) return 'لا يوجد حفظ بعد'
  return new Intl.DateTimeFormat('ar', { dateStyle: 'medium', timeStyle: 'short' }).format(value)
}

function getCompletion(save: GameSave) {
  return Math.round((save.completedChapters.length / chapters.length) * 100)
}

export default function ReadingGame() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [save, setSave] = useState<GameSave | null>(null)
  const [slots, setSlots] = useState<(GameSave | undefined)[]>([undefined, undefined, undefined])
  const [activeSlot, setActiveSlot] = useState<number | null>(null)
  const [chapterIndex, setChapterIndex] = useState(0)
  const [dialogueIndex, setDialogueIndex] = useState(0)
  const [visibleLength, setVisibleLength] = useState(0)
  const [dialogueHistory, setDialogueHistory] = useState<string[]>([])
  const [historyOpen, setHistoryOpen] = useState(false)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [selectedEvidence, setSelectedEvidence] = useState<string[]>([])
  const [explanation, setExplanation] = useState('')
  const [extraAnswer, setExtraAnswer] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [fullTextReviewed, setFullTextReviewed] = useState(false)
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [modal, setModal] = useState<'slots' | 'reset' | 'import' | 'demo-password' | null>(null)
  const [demoPassword, setDemoPassword] = useState('')
  const [demoPasswordError, setDemoPasswordError] = useState('')
  const [startedAt, setStartedAt] = useState(Date.now())
  const [hintLevel, setHintLevel] = useState(0)
  const [chapterStartedAt, setChapterStartedAt] = useState(Date.now())
  const [shake, setShake] = useState(false)
  const [teacherOpen, setTeacherOpen] = useState(false)
  const [rubric, setRubric] = useState<number[]>([0, 0, 0, 0])
  const [bridgeFrom, setBridgeFrom] = useState(1)
  const [lockCelebration, setLockCelebration] = useState<number | null>(null)
  const [doorReveal, setDoorReveal] = useState(false)
  const [teamNameInput, setTeamNameInput] = useState('')
  const [membersInput, setMembersInput] = useState('')
  const [demo, setDemo] = useState<{ active: boolean; step: number; paused: boolean }>({ active: false, step: 0, paused: false })
  const [demoCompleted, setDemoCompleted] = useState<number[]>([])
  const demoTimer = useRef<number | null>(null)
  const demoAudio = useRef<HTMLAudioElement | null>(null)

  const dialogLines = screen === 'prologue' ? prologue : epilogue
  const activeChapter = chapters[chapterIndex]
  const completed = demo.active ? demoCompleted : (save?.completedChapters ?? [])
  const bestUnlocked = save ? Math.min(4, completed.length + 1) : 1
  const matchesExpectedTerms = (value: string, groups?: string[][]) => Boolean(value.trim()) && (!groups || groups.every((group) => group.some((term) => value.toLowerCase().includes(term))))
  const answerCorrect = activeChapter ? (activeChapter.options
    ? selectedAnswer === activeChapter.correctOption
    : matchesExpectedTerms(selectedAnswer, activeChapter.expectedInterpretation)) : false
  const extraCorrect = activeChapter ? matchesExpectedTerms(extraAnswer, activeChapter.expectedExtraInterpretation) : false
  const evidenceRelevant = activeChapter ? selectedEvidence.every((item) => activeChapter.relevantEvidenceIds.includes(item)) : false
  const isReviewCorrect = answerCorrect && evidenceRelevant && (!activeChapter?.expectedExtraInterpretation || extraCorrect)
  const isChapterComplete = activeChapter && completed.includes(activeChapter.id)
  const selectedDistinctSentences = useMemo(() => selectedEvidence.length === new Set(selectedEvidence).size, [selectedEvidence])

  useEffect(() => {
    setSoundEnabled(save?.settings.soundEnabled ?? true)
    setMusicEnabled(save?.settings.musicEnabled ?? true)
    setNarrationMuted(!(save?.settings.soundEnabled ?? true))
  }, [save?.settings.soundEnabled, save?.settings.musicEnabled])

  useEffect(() => { installNarrationUnlock() }, [])

  useEffect(() => {
    if (lockCelebration === null) return
    const timer = window.setTimeout(() => setLockCelebration(null), 2100)
    return () => window.clearTimeout(timer)
  }, [lockCelebration])

  useEffect(() => {
    if (screen !== 'chapters') return
    setDoorReveal(true)
    const timer = window.setTimeout(() => setDoorReveal(false), 1850)
    return () => window.clearTimeout(timer)
  }, [screen])

  useEffect(() => {
    const begin = () => { if (save?.settings.musicEnabled ?? true) startAmbient() }
    window.addEventListener('pointerdown', begin, { once: true })
    return () => window.removeEventListener('pointerdown', begin)
  }, [save?.settings.musicEnabled])

  const refreshSlots = useCallback(async () => {
    const records = await gameDB.saves.toArray()
    setSlots([1, 2, 3].map((id) => records.find((record) => record.id === id)))
  }, [])

  useEffect(() => {
    let active = true
    gameDB.saves.toArray().then((records) => {
      if (!active) return
      setSlots([1, 2, 3].map((id) => records.find((record) => record.id === id)))
      const current = records.find((entry) => entry.id === Number(localStorage.getItem('reading-escape-active-slot')))
      if (current) { setSave(current); setActiveSlot(current.id) }
      const seen = sessionStorage.getItem(INTRO_KEY)
      if (!seen) setScreen('intro')
      if ('serviceWorker' in navigator) {
        void navigator.serviceWorker.register(`${BASE_PATH}/sw.js`, { scope: `${BASE_PATH || ''}/` }).catch(() => setNotice('تعذر تفعيل التخزين دون اتصال؛ سيظل بإمكانك اللعب مع الاتصال.'))
      }
    }).catch(() => setNotice('تعذّر فتح الحفظ المحلي في هذا المتصفح. يمكنك متابعة اللعب، لكن الحفظ قد لا يعمل.'))
    return () => { active = false }
  }, [])

  // Splash is a start gate: it waits for his tap, which is the interaction
  // browsers require before any sound. No auto-advance into a silent menu.

  const persist = useCallback(async (next: GameSave) => {
    setSaving(true)
    const updated = { ...next, updatedAt: Date.now() }
    try {
      await gameDB.saves.put(updated)
      setSave(updated)
      setSlots((previous) => previous.map((item) => item?.id === updated.id ? updated : item))
      localStorage.setItem('reading-escape-active-slot', String(updated.id))
    } catch {
      setNotice('تعذّر الحفظ على هذا الجهاز. تأكد من توفر مساحة في المتصفح.')
    } finally {
      window.setTimeout(() => setSaving(false), 550)
    }
  }, [])

  const skipIntro = () => {
    unlockNarration()
    if (save?.settings.musicEnabled ?? true) startAmbient()
    sessionStorage.setItem(INTRO_KEY, '1')
    setScreen('menu')
  }

  const startNewGame = async (slotId: number) => {
    if (slots[slotId - 1] && !window.confirm(`ستستبدل الرحلة الموجودة في الخانة ${slotId}. هل تريد المتابعة؟`)) return
    const next = createEmptySave(slotId)
    next.achievements = ['journey']
    const members = membersInput.split(/[\n,،]/).map((name) => name.trim()).filter(Boolean).slice(0, 5)
    if (teamNameInput.trim()) next.teamName = teamNameInput.trim()
    if (members.length) next.teamMembers = members
    setSave(next); setActiveSlot(slotId); setStartedAt(Date.now())
    localStorage.setItem('reading-escape-active-slot', String(slotId))
    await persist(next)
    setDialogueIndex(0); setVisibleLength(0); setDialogueHistory([]); setScreen('pretest'); setModal(null); playSfx('paper')
  }

  const continueGame = (item: GameSave) => {
    setSave(item); setActiveSlot(item.id); localStorage.setItem('reading-escape-active-slot', String(item.id))
    setStartedAt(Date.now()); setModal(null)
    if (item.completedChapters.length === 4) setScreen('results')
    else if (!item.prologueComplete) { setDialogueIndex(item.sceneProgress); setScreen('prologue') }
    else if (item.currentChapter > 0 && !item.completedChapters.includes(item.currentChapter)) {
      setChapterIndex(item.currentChapter - 1); setScreen('chapter')
    } else setScreen('chapters')
  }

  const advanceDialogue = async () => {
    if (visibleLength < dialogLines[dialogueIndex].length) { setVisibleLength(dialogLines[dialogueIndex].length); return }
    setDialogueHistory((all) => [...all, dialogLines[dialogueIndex]])
    if (dialogueIndex < dialogLines.length - 1) {
      const nextIndex = dialogueIndex + 1
      setDialogueIndex(nextIndex); setVisibleLength(0)
      if (save && screen === 'prologue') await persist({ ...save, sceneProgress: nextIndex })
      return
    }
    if (screen === 'prologue' && save) {
      const next = { ...save, prologueComplete: true, currentChapter: 1, sceneProgress: 0 }
      await persist(next); setScreen('chapters')
    } else if (screen === 'epilogue') setScreen(save && !save.postTest ? 'posttest' : 'results')
    setDialogueIndex(0); setVisibleLength(0)
  }

  useEffect(() => {
    if (!['prologue', 'epilogue'].includes(screen)) return
    const line = dialogLines[dialogueIndex]
    if (!line || visibleLength >= line.length || save?.settings.reducedMotion) return
    const timer = window.setTimeout(() => setVisibleLength((length) => Math.min(line.length, length + 1)), Math.max(12, 90 - (save?.settings.dialogueSpeed ?? 36)))
    return () => window.clearTimeout(timer)
  }, [dialogueIndex, dialogLines, screen, visibleLength, save?.settings.reducedMotion])

  useEffect(() => {
    if (!['prologue', 'epilogue'].includes(screen)) return
    const clipId = screen === 'prologue' ? `pro${dialogueIndex}` : `epi${dialogueIndex}`
    const audio = playClip(clipId)
    return () => { audio?.pause() }
  }, [screen, dialogueIndex])

  useEffect(() => {
    if (!['prologue', 'epilogue'].includes(screen) || !save?.settings.autoAdvance) return
    const line = dialogLines[dialogueIndex]
    if (!line || visibleLength < line.length) return
    const timer = window.setTimeout(() => { void advanceDialogue() }, 1600)
    return () => window.clearTimeout(timer)
  }, [dialogueIndex, dialogLines, screen, visibleLength, save?.settings.autoAdvance])

  const openChapter = (index: number) => {
    const chapter = chapters[index]
    if (!chapter || chapter.id > bestUnlocked) return
    const chapterKey = String(chapter.id)
    setChapterIndex(index)
    setSelectedAnswer(save?.submittedAnswers[chapterKey] ?? '')
    setSelectedEvidence(save?.selectedEvidence[chapterKey] ?? [])
    setExplanation(save?.explanations[chapterKey] ?? '')
    setExtraAnswer(save?.extraAnswers[chapterKey] ?? '')
    setAttempted(Boolean(save?.submittedAnswers[chapterKey])); setFullTextReviewed(false)
    setHintLevel(0); setChapterStartedAt(Date.now())
    setNotice(''); setScreen('chapter')
    if (save) {
      const returning = (save.attemptCounts[chapterKey] ?? 0) > 0 && !save.completedChapters.includes(chapter.id)
      void persist({ ...save, currentChapter: chapter.id, returnCounts: { ...(save.returnCounts ?? {}), [chapterKey]: (save.returnCounts?.[chapterKey] ?? 0) + (returning ? 1 : 0) } })
    }
  }

  const toggleEvidence = (id: string) => {
    playSfx('clue')
    setSelectedEvidence((selected) => selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id])
  }

  const submitAnswer = async () => {
    if (!activeChapter || !save) return
    setAttempted(true)
    const tooMany = selectedEvidence.length !== activeChapter.requiredEvidence
    const needsExtra = Boolean(activeChapter.extraPrompt)
    const missingExtra = needsExtra && extraAnswer.trim().length < 8
    const returnCard = (message: string) => { setNotice(message); playSfx('returned'); setShake(true); window.setTimeout(() => setShake(false), 550) }
    if (!selectedAnswer) { returnCard('اختر استنتاجك أولًا، ثم ادعمه بالشواهد.'); return }
    if (selectedEvidence.length === 0) { returnCard('هذا تخمين: إجابة بلا أي شاهد من النص. القفل لا يفتح بالتخمين، بل بالدليل.'); return }
    if (selectedEvidence.length < activeChapter.requiredEvidence) { returnCard(`شاهد واحد لا يكفي؛ اختر ${activeChapter.requiredEvidence} شواهد من جمل مختلفة.`); return }
    if (tooMany) { returnCard(`اختر ${activeChapter.requiredEvidence} شواهد بالضبط من جمل مختلفة.`); return }
    if (explanation.trim().length < 12) { returnCard('أكمل إطار الشرح: اذكر الاقتباسات وبيّن كيف يقودان معًا إلى استنتاجك.'); return }
    if (missingExtra) { returnCard('أكمل سؤال فحص التناقض أيضًا قبل تقديم البطاقة.'); return }
    if (!fullTextReviewed) { returnCard('راجع النص كاملًا وابحث عن تفصيل قد يناقض استنتاجك، ثم علّم خانة المراجعة.'); return }
    if (!evidenceRelevant) {
      const tempting = selectedEvidence.find((item) => activeChapter.temptingNotes[item])
      returnCard(tempting ? `بطاقتك رجعت: ${activeChapter.temptingNotes[tempting]}` : 'بعض الشواهد المختارة لا تسند استنتاجك مباشرة. اختر الجمل التي ترتبط بالمعنى الذي استنتجته.')
      return
    }
    const chapterKey = String(activeChapter.id)
    const answerMap = { ...save.submittedAnswers, [chapterKey]: selectedAnswer }
    const evidenceMap = { ...save.selectedEvidence, [chapterKey]: selectedEvidence }
    const draft: GameSave = {
      ...save, currentChapter: activeChapter.id, submittedAnswers: answerMap, selectedEvidence: evidenceMap,
      explanations: { ...save.explanations, [chapterKey]: explanation },
      extraAnswers: { ...save.extraAnswers, [chapterKey]: extraAnswer },
      attemptCounts: { ...save.attemptCounts, [chapterKey]: (save.attemptCounts[chapterKey] ?? 0) + 1 },
    }
    if (!answerCorrect || (activeChapter.expectedExtraInterpretation && !extraCorrect)) {
      await persist(draft)
      playSfx('returned')
      setShake(true); window.setTimeout(() => setShake(false), 550)
      setNotice(answerCorrect
        ? 'استنتاجك مدعوم، لكن راجع التفصيل الذي يناقض الرأي الآخر، واربطه بما يقوله النص فعلًا.'
        : 'هذا الاستنتاج لا تدعمه الشواهد بعد. أعد قراءة المقطع، وابحث عن تفصيل يؤيد اختيارك أو يناقضه، ثم حاول مرة أخرى.')
      return
    }
    const isNew = !save.completedChapters.includes(activeChapter.id)
    const nextCompleted = isNew ? [...save.completedChapters, activeChapter.id].sort() : save.completedChapters
    const achievements = new Set(save.achievements)
    if (selectedEvidence.length >= 2) achievements.add('clues')
    if (nextCompleted.length >= 2) achievements.add('careful')
    if (activeChapter.id === 3) achievements.add('context')
    if (activeChapter.id === 4) achievements.add('detective')
    if (nextCompleted.length === 4) achievements.add('guardian')
    const elapsed = Math.max(1, Math.round((Date.now() - chapterStartedAt) / 1000))
    const next: GameSave = { ...draft, completedChapters: nextCompleted, achievements: [...achievements], score: nextCompleted.length, sceneProgress: 0, chapterTimes: { ...(save.chapterTimes ?? {}), [chapterKey]: (save.chapterTimes?.[chapterKey] ?? 0) + elapsed } }
    await persist(next)
    playSfx('lock'); window.setTimeout(() => playSfx('door'), 650)
    if (isNew) setLockCelebration(activeChapter.id)
    setNotice(activeChapter.correctFeedback)
  }

  const finishChapter = async () => {
    if (!activeChapter || !save || !completed.includes(activeChapter.id)) return
    playSfx('door')
    setBridgeFrom(activeChapter.id); setScreen('bridge')
  }

  const setSetting = async <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    if (!save) return
    const next = { ...save, settings: { ...save.settings, [key]: value } }
    await persist(next)
  }

  const exportSave = () => {
    if (!save) return
    const blob = new Blob([JSON.stringify({ app: 'reading-escape-room', version: 1, exportedAt: Date.now(), save }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a'); link.href = url; link.download = `reading-escape-save-${save.id}.json`; link.click()
    URL.revokeObjectURL(url)
  }

  const importSave = async (file?: File) => {
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as { app?: string; version?: number; save?: unknown }
      const candidate = parsed?.save ?? parsed
      if (parsed.app !== undefined && parsed.app !== 'reading-escape-room') throw new Error('app')
      if (!isValidSave(candidate)) throw new Error('invalid')
      if (slots[candidate.id - 1] && !window.confirm('ستحل بيانات الملف محل الحفظ الموجود في هذه الخانة. هل تريد المتابعة؟')) return
      const normalized = { ...candidate, settings: { ...defaultSettings, ...candidate.settings } }
      await gameDB.saves.put(normalized)
      await refreshSlots(); setSave(normalized); setActiveSlot(normalized.id); localStorage.setItem('reading-escape-active-slot', String(normalized.id))
      setNotice('تم استيراد الحفظ والتحقق من بنيته بنجاح.'); setModal(null)
    } catch { setNotice('ملف الحفظ غير صالح أو لا يتوافق مع إصدار اللعبة الحالي.') }
  }

  const resetProgress = async () => {
    if (activeSlot !== null) await gameDB.saves.delete(activeSlot)
    localStorage.removeItem('reading-escape-active-slot')
    setSave(null); setActiveSlot(null); setSlots((items) => items.map((item) => item?.id === activeSlot ? undefined : item))
    setModal(null); setScreen('menu'); setNotice('حُذف الحفظ من هذا الجهاز.')
  }

  const enterFullscreen = async () => {
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); else await document.exitFullscreen() } catch { setNotice('ملء الشاشة غير مدعوم في هذا المتصفح.') }
  }

  const replayIntro = () => { setScreen('intro') }


  // ---- Presentation / demo mode: the game solves itself for the committee ----
  const demoSolved: Record<number, { answer: string; evidence: string[]; explanation: string; extra: string }> = {
    1: { answer: 'b', evidence: [chapters[0].evidenceIds[0], chapters[0].evidenceIds[4]], explanation: 'I infer that Hotaru is eager and determined because the text says “arrived at the library before the doors opened” and “I need the next book before the weekend”. Together, these details suggest that she planned her reading and could not wait to continue.', extra: '' },
    2: { answer: 'The club could identify the rows because their teacher sketched the beds with the row names in her notebook on Monday.', evidence: [chapters[1].evidenceIds[1], chapters[1].evidenceIds[5]], explanation: 'I infer that the rows could be identified because the text says “sketched the beds in her notebook and wrote the row names beside the drawing” and “Good thing I sketched the beds on Monday”. Together, these details suggest that the notebook preserved the layout after the labels were lost.', extra: 'The labels were floating in a puddle and the rows were impossible to tell apart, so the sticks had not floated back.' },
    3: { answer: 'b', evidence: [chapters[2].evidenceIds[0], chapters[2].evidenceIds[1]], explanation: 'I infer that “rickety” means weak and unsteady because the text says “its boards bent under every step” and “Walk slowly,” said the guide. Together, these details suggest that the bridge gives way under weight and is unsafe, not merely noisy.', extra: '' },
    4: { answer: 'Samir is a deeply engaged, curious and focused reader.', evidence: [chapters[3].evidenceIds[0], chapters[3].evidenceIds[3], chapters[3].evidenceIds[4]], explanation: 'I infer that Samir is a deeply engaged reader because the text says “did not look up from his book”, “a notebook filled with questions in the margins”, and “One more chapter would have answered everything”. Together, these details suggest that he protects his reading time because he is absorbed in ideas.', extra: 'His notebook filled with questions shows engagement with ideas, so avoiding people is only part of the picture.' },
  }

  const demoSteps: { clip: string; apply: () => void }[] = [
    { clip: 'demo0', apply: () => { setScreen('menu'); setDemoCompleted([]) } },
    { clip: 'demo1', apply: () => setScreen('chapters') },
    ...[1, 2, 3, 4].flatMap((id) => [
      { clip: `demoCh${id}a`, apply: () => { setChapterIndex(id - 1); setSelectedAnswer(''); setSelectedEvidence([]); setExplanation(''); setExtraAnswer(''); setFullTextReviewed(false); setAttempted(false); setHintLevel(0); setNotice(''); setScreen('chapter'); playSfx('paper') } },
      { clip: `demoCh${id}b`, apply: () => { const solved = demoSolved[id]; setSelectedAnswer(solved.answer); setSelectedEvidence(solved.evidence); setExplanation(solved.explanation); setExtraAnswer(solved.extra); setFullTextReviewed(true); playSfx('clue') } },
      { clip: `demoCh${id}c`, apply: () => { setDemoCompleted((done) => [...new Set([...done, id])]); setNotice(chapters[id - 1].correctFeedback); setLockCelebration(id); playSfx('lock'); window.setTimeout(() => playSfx('door'), 650) } },
    ]),
    { clip: 'demoEnd', apply: () => { setScreen('results'); playSfx('chime') } },
  ]

  const stopDemoAudio = () => {
    if (demoTimer.current) { window.clearTimeout(demoTimer.current); demoTimer.current = null }
    if (demoAudio.current) { demoAudio.current.pause(); demoAudio.current = null }
    stopClipAudio(); stopGuideAudio()
  }

  const runDemoStep = useCallback((step: number) => {
    const current = demoSteps[step]
    if (!current) return
    current.apply()
    const audio = playClip(current.clip, () => {
      demoTimer.current = window.setTimeout(() => {
        setDemo((state) => {
          if (!state.active || state.paused) return state
          const next = step + 1
          if (next >= demoSteps.length) return { active: false, step: 0, paused: false }
          window.setTimeout(() => runDemoStep(next), 60)
          return { ...state, step: next }
        })
      }, 1100)
    })
    demoAudio.current = audio
    if (!audio) {
      demoTimer.current = window.setTimeout(() => {
        const next = step + 1
        if (next < demoSteps.length) { setDemo((state) => ({ ...state, step: next })); runDemoStep(next) }
        else setDemo({ active: false, step: 0, paused: false })
      }, 6000)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const startDemo = () => {
    stopGuideAudio(); stopClipAudio()
    setDemo({ active: true, step: 0, paused: false })
    setDemoCompleted([])
    window.setTimeout(() => runDemoStep(0), 80)
  }

  const openDemoPassword = () => { setDemoPassword(''); setDemoPasswordError(''); setModal('demo-password') }

  const submitDemoPassword = (event: React.FormEvent) => {
    event.preventDefault()
    if (demoPassword === 'abdo') { setModal(null); setDemoPassword(''); setDemoPasswordError(''); startDemo() }
    else setDemoPasswordError('كلمة السر غير صحيحة، حاول مرة أخرى.')
  }

  const toggleDemoPause = () => {
    if (demo.paused) {
      setDemo((state) => ({ ...state, paused: false }))
      if (demoAudio.current && demoAudio.current.paused && !demoAudio.current.ended) void demoAudio.current.play()
      else runDemoStep(demo.step)
    } else {
      setDemo((state) => ({ ...state, paused: true }))
      if (demoTimer.current) window.clearTimeout(demoTimer.current)
      demoAudio.current?.pause()
    }
  }

  const exitDemo = () => {
    stopDemoAudio()
    setDemo({ active: false, step: 0, paused: false })
    setDemoCompleted([]); setNotice(''); setScreen('menu')
  }

  if (screen === 'intro') return <main className="intro-screen" dir="rtl" onClick={skipIntro} onKeyDown={skipIntro} tabIndex={0} role="button" aria-label="شاشة البداية — اضغط للتخطي">
    <div className="intro-stars" aria-hidden="true" />
    <div className="intro-sparkles" aria-hidden="true">{['✦', '✧', '✦', '✧', '✦', '✧', '✦', '✧'].map((star, index) => <span key={index} className={`intro-sparkle intro-sparkle-${index + 1}`}>{star}</span>)}</div>
    <div className="intro-content"><BrandMark /><p className="eyebrow">ABD AL-RAHMAN HISHAM</p><h1 className="intro-name">عبدالرحمن هشام</h1><p className="intro-title">THE READING ESCAPE ROOM</p><h2>غرفة الهروب القرائية</h2><p className="intro-press">اضغط في أي مكان للبدء</p></div>
    <button className="intro-skip" onClick={skipIntro}>تخطَّ المقدمة <ChevronLeft size={16} /></button>
  </main>

  return <main className={`game-shell${save?.settings.reducedMotion ? ' reduced-motion' : ''}${demo.active ? ' demo-mode' : ''}`} dir="rtl" style={{ '--reading-scale': save?.settings.textScale ?? 1 } as React.CSSProperties}>
    <div className="ambient-lights" aria-hidden="true" />
    <header className="topbar">
      <button className="brand-button" onClick={() => setScreen('menu')} aria-label="العودة للقائمة الرئيسية"><BrandMark small /><span><strong dir="ltr">Abd Al-Rahman Hisham</strong><small>غرفة الهروب القرائية · THE READING ESCAPE ROOM</small></span></button>
      <div className="topbar-actions">
        <span className={`save-status${saving ? ' is-saving' : ''}`} role="status"><span className="status-dot" />{saving ? 'جارٍ الحفظ' : 'حفظ محلي'}</span>
        <button className="icon-button" aria-label={(save?.settings.soundEnabled ?? true) ? 'كتم الصوت والموسيقى' : 'تشغيل الصوت والموسيقى'} onClick={() => { const on = !(save?.settings.soundEnabled ?? true); setSoundEnabled(on); setMusicEnabled(on); if (on) startAmbient(); else stopAmbient(); if (save) void persist({ ...save, settings: { ...save.settings, soundEnabled: on, musicEnabled: on } }) }}>{(save?.settings.soundEnabled ?? true) ? <Volume2 /> : <VolumeX />}</button>
        <button className="icon-button" onClick={() => setScreen('settings')} aria-label="الإعدادات"><Settings2 /></button>
      </div>
    </header>

    {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="إغلاق التنبيه"><X size={16} /></button></div>}

    {screen === 'menu' && <section className="landing-scene">
      <div className="library-scenery" aria-hidden="true"><div className="shelf shelf-left" /><div className="shelf shelf-right" /><div className="window-glow" /><div className="floating-page page-one" /><div className="floating-page page-two" /><div className="sparkle sparkle-one">✦</div><div className="sparkle sparkle-two">✧</div></div>
      <div className="menu-copy"><p className="eyebrow"><Sparkles size={14} /> مغامرة قراءة تفاعلية</p><h1>غرفة الهروب<br /><em>القرائية</em></h1><p className="menu-subtitle">مكتبة الحكايات المنسية</p><p className="menu-description">أربع حكايات تنتظر من يعيد إليها معناها.<br />اقرأ، استدلّ، وأثبت إجابتك بالشواهد.</p>
        <div className="menu-buttons"><button className="button-primary" onClick={() => save ? setModal('slots') : setModal('slots')}><KeyRound size={19} />{save ? 'لعبة جديدة' : 'ابدأ المغامرة'}<ChevronLeft size={17} /></button><button className="button-secondary" disabled={!save} onClick={() => save && continueGame(save)}><RotateCcw size={17} /> متابعة الرحلة</button><button className="text-button" onClick={() => setScreen('chapters')}>اختيار فصل <ChevronLeft size={15} /></button></div>
        <button className="demo-cta" onClick={openDemoPassword} aria-label="الحل التلقائي"><span className="demo-cta-icon"><Presentation size={24} /></span><span className="demo-cta-copy"><strong>الحل التلقائي</strong><small>هوتارو تحل اللعبة بنفسها وتشرح كل خطوة</small></span><ChevronLeft size={20} className="demo-cta-arrow" /></button>
        <div className="menu-links"><button onClick={() => setScreen('settings')}>الإعدادات</button><i /> <button onClick={() => setScreen('credits')}>عن اللعبة</button></div>
        <div className="chapters-door menu-door"><DoorProgress opened={completed.length} hero /></div>
      </div>
      <div className="menu-character"><div className="character-halo" /><HotaruGuide clipId="intro" /></div>
      <div className="menu-footer"><span>لعبة تعليمية مجانية · تعمل محليًا</span><span>تصميم وتطوير عبدالرحمن هشام</span></div>
      {save && <div className="continue-card"><div><span>رحلتك الحالية</span><strong>{save.currentChapter ? `الفصل ${save.currentChapter} · ${chapters[save.currentChapter - 1]?.title ?? 'المكتبة'}` : 'المقدمة'}</strong></div><b>{getCompletion(save)}%</b><span className="continue-date">آخر حفظ {formatDate(save.updatedAt)}</span></div>}
    </section>}

    {screen === 'prologue' && <section className="story-screen"><div className="scene-heading"><span className="eyebrow">مقدمة الحكاية</span><h1>مكتبة الحكايات المنسية</h1><p>قبل أن يبدأ اللغز، اكتشف قوانين المكتبة.</p></div><div className="story-stage"><div className="cover-stage"><img className="cover-art" src={coverArt} alt="غلاف غرفة الهروب القرائية: مكتبة مقفلة ومفتاح ذهبي وعدسة مكبرة" /><span className="cover-art-caption">مكتبة الحكايات المنسية</span></div><div className="dialogue-card"><Hotaru compact /><div className="dialogue-content"><span className="speaker-label">هوتارو</span><p className="dialogue-text" onClick={advanceDialogue}>{dialogLines[dialogueIndex]?.slice(0, visibleLength)}{visibleLength < (dialogLines[dialogueIndex]?.length ?? 0) && <span className="type-cursor">▍</span>}</p><div className="dialogue-controls"><SpeakerButton clipId={`pro${dialogueIndex}`} label="اسمع هوتارو" /><button className="quiet-button" onClick={() => setHistoryOpen((open) => !open)}><ListChecks size={15} /> سجل الحوار</button><button className="button-primary button-small" onClick={advanceDialogue}>{visibleLength < (dialogLines[dialogueIndex]?.length ?? 0) ? 'إظهار النص' : dialogueIndex === dialogLines.length - 1 ? 'إلى المكتبة' : 'التالي'} <ChevronLeft size={15} /></button></div></div></div></div><div className="story-progress"><span>المشهد {dialogueIndex + 1} من {dialogLines.length}</span><div><i style={{ width: `${((dialogueIndex + 1) / dialogLines.length) * 100}%` }} /></div></div></section>}

    {screen === 'chapters' && <section className="chapter-selection"><div className="page-heading"><div><span className="eyebrow">اختر ذاكرة</span><h1>رفوف الذكريات</h1><p>كل قفل يحتاج إلى استنتاج وشواهد من النص وشرح يربط بينهما.</p></div><button className="button-secondary" onClick={() => setScreen('menu')}><Menu size={17} /> القائمة</button></div><div className="memory-banner"><div className="memory-icon"><Sparkles /></div><div><strong>{completed.length === 4 ? 'اكتملت استعادة الذكريات' : `${4 - completed.length} ذكريات تنتظر العودة`}</strong><span>تقدّمك محفوظ على هذا الجهاز</span></div><div className="memory-track"><div style={{ width: `${getCompletion(save ?? createEmptySave(1))}%` }} /></div></div><div className="chapters-door"><DoorProgress opened={completed.length} hero /></div><div className={`door-reveal-stage${doorReveal ? ' is-revealing' : ''}`} onClick={() => doorReveal && setDoorReveal(false)}>{doorReveal && <div className="door-reveal" aria-hidden="true"><div className="door-reveal-light" /><div className="door-reveal-leaf leaf-right" /><div className="door-reveal-leaf leaf-left" /><span className="door-reveal-sparkles">✦ ✧ ✦</span></div>}<div className="chapter-grid">{chapters.map((chapter, index) => {
      const unlocked = chapter.id <= bestUnlocked
      const done = completed.includes(chapter.id)
      return <button key={chapter.id} className={`chapter-card chapter-card-${chapter.id}${unlocked ? '' : ' is-locked'}${done ? ' is-complete' : ''}`} disabled={!unlocked} onClick={() => openChapter(index)}>
        <div className="memory-cover"><img className="memory-cover-art" src={coverArt} alt="" aria-hidden="true" /><div className="cover-emblem"><Padlock open={done} size={34} /></div><span>الذاكرة {['الأولى', 'الثانية', 'الثالثة', 'الرابعة'][index]}</span><small>رقم {String(chapter.id).padStart(2, '0')}</small></div>
        <div className="chapter-card-copy"><span className="chapter-status">{done ? 'اكتمل الفصل' : unlocked ? 'متاح للقراءة' : 'مغلق حتى استعادة السابق'}</span><h2>{chapter.title}</h2><p>{chapter.subtitle}</p><span className="chapter-skill">{chapter.objective}</span></div><ChevronLeft className="card-arrow" size={18} />
      </button>
    })}</div></div><div className="evidence-rule"><KeyRound size={19} /><span>لا يُفتح أي قفل بإجابة وحدها. اختر شواهد من جمل مختلفة واشرح كيف تسند استنتاجك.</span></div></section>}

    {screen === 'chapter' && activeChapter && <section className={`play-screen chapter-environment-${activeChapter.id}`}>
      <div className="play-topline"><button className="quiet-button" onClick={() => setScreen('chapters')}><ChevronRight size={17} /> رفوف الذكريات</button><span>الفصل {String(activeChapter.id).padStart(2, '0')} <i /> {activeChapter.environment}</span><span className="chapter-counter">{completed.filter((item) => item < activeChapter.id).length} / 4 ذكريات</span></div>
      <div className="play-heading"><div><span className="eyebrow">{activeChapter.subtitle}</span><h1>{activeChapter.title}</h1><p>{activeChapter.objective}</p></div><div className={`lock-token ${isChapterComplete ? 'restored' : ''}`}><Padlock open={Boolean(isChapterComplete)} size={40} /><span>{isChapterComplete ? 'ذاكرة مستعادة' : 'قفل الذاكرة'}</span></div></div>
      <TeamRolesBar members={save?.teamMembers ?? []} chapterId={activeChapter.id} />
      <div className="play-columns"><article className="reading-scroll"><div className="reading-head"><span className="reading-label"><Sparkles size={16} /> النص الأصلي</span><span className="reading-head-actions"><SpeakerButton clipId={`passage${activeChapter.id}`} label="اسمع القطعة" /><SpeakerButton clipId={`question${activeChapter.id}`} label="اسمع السؤال" /></span><span className="reading-language">ENGLISH · READ CAREFULLY</span></div><div className="passage" lang="en" dir="ltr">{activeChapter.passage.map((sentence, index) => <p key={index}><span className="sentence-number">{index + 1}</span>{sentence}</p>)}</div><div className="reading-note"><Eye size={15} /><span>يمكنك العودة إلى النص في أي وقت. ابحث عن شواهد من جمل مختلفة.</span></div></article>
        <div className="puzzle-column"><HotaruGuide clipId={`stage${activeChapter.id}` as GuideClipId} /><div className="hotaru-prompt"><Hotaru compact /><div><span>هوتارو تسأل</span><strong>{activeChapter.question}</strong></div></div><section className={`puzzle-panel${shake ? ' is-shaking' : ''}`}><div className="puzzle-step"><span>١</span><div><h2>{activeChapter.options ? 'اختر استنتاجك' : 'اكتب استنتاجك'}</h2><p>لا يكفي الاستنتاج وحده لفتح القفل.</p></div></div><div className="answer-options" role={activeChapter.options ? 'radiogroup' : undefined} aria-label={activeChapter.options ? 'خيارات الإجابة' : undefined}>{activeChapter.options ? activeChapter.options.map((option) => <button key={option.id} role="radio" aria-checked={selectedAnswer === option.id} className={`answer-option${selectedAnswer === option.id ? ' is-selected' : ''}`} onClick={() => { setSelectedAnswer(option.id); setNotice('') }}><span className="option-letter">{option.id.toUpperCase()}</span><span dir="auto">{option.text}</span><span className="radio-dot" /></button>) : <label className="free-answer"><span>اكتب استنتاجك بجملة واحدة باللغة الإنجليزية، كما يطلب التمرين الأصلي.</span><textarea value={selectedAnswer} onChange={(event) => { setSelectedAnswer(event.target.value); setNotice('') }} rows={2} dir="ltr" lang="en" placeholder="Write your inference here…" /></label>}</div>
          <div className="puzzle-step"><span>٢</span><div><h2>اجمع الشواهد</h2><p>اختر {activeChapter.requiredEvidence} شواهد من جمل مختلفة. <b>{selectedEvidence.length}/{activeChapter.requiredEvidence}</b></p></div></div><div className="evidence-options">{activeChapter.evidenceIds.map((evidence, index) => { const selected = selectedEvidence.includes(evidence); return <button key={evidence} className={`evidence-option${selected ? ' is-selected' : ''}`} onClick={() => toggleEvidence(evidence)} aria-pressed={selected}><span className="evidence-check">{selected ? <Check size={14} /> : index + 1}</span><span dir="ltr" lang="en">{evidence}</span></button> })}</div>
          <div className="puzzle-step"><span>٣</span><div><h2>اشرح الرابط</h2><p>اكتب لماذا تقودك الشواهد إلى استنتاجك.</p></div></div><label className="sr-only" htmlFor="explanation">تفسير العلاقة بين الشواهد والاستنتاج</label><textarea id="explanation" className="explanation-input" value={explanation} onChange={(event) => setExplanation(event.target.value)} placeholder={activeChapter.explanationPrompt} rows={4} dir="auto" />
          {activeChapter.extraPrompt && <div className="extra-question"><label htmlFor="extra-answer">{activeChapter.extraPrompt}</label><textarea id="extra-answer" value={extraAnswer} onChange={(event) => setExtraAnswer(event.target.value)} rows={2} placeholder="أشر إلى التفصيل الذي وجدته في النص…" dir="auto" /></div>}
          <div className="full-text-check"><label><input type="checkbox" checked={fullTextReviewed} onChange={(event) => setFullTextReviewed(event.target.checked)} /> راجعت النص كاملًا وبحثت عن تفصيل قد يناقض استنتاجي.</label></div>
          {!isChapterComplete ? <button className="button-primary submit-answer" onClick={submitAnswer}><KeyRound size={17} /> قدّم الدليل وافتح القفل <ChevronLeft size={16} /></button> : <div className="success-panel"><div className="success-icon"><Check /></div><div><strong>أُعيدت هذه الذاكرة</strong><p>{activeChapter.correctFeedback}</p><button className="button-primary button-small" onClick={finishChapter}>{activeChapter.id === 4 ? 'متابعة إلى الخاتمة' : 'العودة إلى الرفوف'} <ChevronLeft size={15} /></button></div></div>}
          {notice && <div className={`feedback-panel${isReviewCorrect ? ' feedback-positive' : ''}`} role="status"><Sparkles size={17} /><span>{notice}</span></div>}
          {attempted && selectedAnswer && <div className="hint-box"><button className="text-button hint-button" disabled={hintLevel >= 3} onClick={() => {
            if (!save?.settings.hintsEnabled) { setNotice('التلميحات متوقفة في الإعدادات.'); return }
            const nextLevel = Math.min(3, hintLevel + 1)
            setHintLevel(nextLevel)
            setNotice(activeChapter.hints[nextLevel - 1])
            if (save) { const key = String(activeChapter.id); void persist({ ...save, hintCounts: { ...(save.hintCounts ?? {}), [key]: (save.hintCounts?.[key] ?? 0) + 1 } }) }
          }}><CircleHelp size={16} /> {hintLevel === 0 ? 'تلميح يوجّهك إلى النص' : hintLevel < 3 ? `تلميح أقوى (${hintLevel}/3)` : 'استخدمت التلميحات الثلاثة'}</button>{hintLevel > 0 && <span className="hint-count">تلميحات مستخدمة في هذا القفل: {save?.hintCounts?.[String(activeChapter.id)] ?? hintLevel} · تُسجَّل ولا تُعاقَب</span>}</div>}
        </section><div className="chapter-guardian"><Hotaru compact /><p>اقرأ كل النص، ثم قرر. <em>الدليل هو مفتاح القفل.</em></p><button className="quiet-button" onClick={() => setHistoryOpen(true)}><ListChecks size={15} /> سجل الحوار</button></div></div>
      </div>
    </section>}

    {screen === 'pretest' && <TestRunner title="الاختبار القبلي" intro="قبل أن تبدأ المغامرة، جرّب ثلاثة أسئلة استنتاج قصيرة." items={preTest} onDone={async (result: TestResult) => { if (save) await persist({ ...save, preTest: result }); setDialogueIndex(0); setVisibleLength(0); setScreen('prologue') }} />}
    {screen === 'posttest' && <TestRunner title="الاختبار البعدي" intro="بعد الهروب من المكتبة، جرّب ثلاثة أسئلة موازية وقارن نتيجتك." items={postTest} onDone={async (result: TestResult) => { if (save) await persist({ ...save, postTest: result }); setScreen('results') }} />}
    {screen === 'bridge' && <section className="bridge-screen"><span className="eyebrow">بين الفصول</span><h1>{bridgeFrom >= 4 ? 'عودة النور' : 'ذاكرة عادت إلى مكانها'}</h1><div className="chapters-door"><DoorProgress opened={completed.length} large /></div><HotaruGuide extraClipId={`bridge${bridgeFrom}`} /><button className="button-primary" onClick={() => { playSfx('paper'); if (bridgeFrom >= 4) { setDialogueIndex(0); setVisibleLength(0); setScreen('epilogue') } else setScreen('chapters') }}>{bridgeFrom >= 4 ? 'إلى الخاتمة' : 'إلى رفوف الذكريات'} <ChevronLeft size={16} /></button></section>}
    {screen === 'epilogue' && <section className="story-screen epilogue-screen"><div className="scene-heading"><span className="eyebrow">نهاية الحكاية</span><h1>عودة النور</h1><p>أربع ذكريات عادت إلى مواضعها.</p></div><div className="restored-memories">{chapters.map((chapter) => <span key={chapter.id} className="restored-memory"><Sparkles /><small>{chapter.title}</small></span>)}</div><HotaruGuide clipId="escape" /><div className="dialogue-card"><Hotaru compact /><div className="dialogue-content"><span className="speaker-label">هوتارو</span><p className="dialogue-text" onClick={advanceDialogue}>{dialogLines[dialogueIndex]?.slice(0, visibleLength)}{visibleLength < (dialogLines[dialogueIndex]?.length ?? 0) && <span className="type-cursor">▍</span>}</p><div className="dialogue-controls"><SpeakerButton clipId={`epi${dialogueIndex}`} label="اسمع هوتارو" /><button className="button-primary button-small" onClick={advanceDialogue}>{visibleLength < (dialogLines[dialogueIndex]?.length ?? 0) ? 'إظهار النص' : dialogueIndex === dialogLines.length - 1 ? 'عرض النتائج' : 'التالي'} <ChevronLeft size={15} /></button></div></div></div></section>}

    {screen === 'results' && <section className="results-screen"><div className="chapters-door"><DoorProgress opened={completed.length} large /></div><div className="results-seal"><BrandMark /></div><span className="eyebrow">اكتملت المغامرة</span><h1>لقد عادت الحكايات المنسية!</h1><p>أعدت الذكريات الأربع إلى المكتبة، وجعلت من الشواهد مفتاحًا لكل استنتاج.</p><div className="results-grid"><article><span>الفصول المكتملة</span><strong>{completed.length} / 4</strong></article><article><span>الإجابات الصحيحة</span><strong>{save?.score ?? 0}</strong></article><article><span>إنجازاتك</span><strong>{save?.achievements.length ?? 0}</strong></article><article><span>زمن الجلسة</span><strong>{Math.max(1, Math.round((Date.now() - startedAt) / 60000))} د</strong></article></div><div className="result-evidence"><h2>الشواهد التي اخترتها</h2>{chapters.map((chapter) => <details key={chapter.id}><summary>{chapter.title} <span>{save?.selectedEvidence[String(chapter.id)]?.length ?? 0} شواهد</span></summary><ul>{(save?.selectedEvidence[String(chapter.id)] ?? []).map((item) => <li key={item} dir="ltr">{item}</li>)}</ul></details>)}</div><div className="lock-log"><h2>سجل الأقفال</h2><table><thead><tr><th>القفل</th><th>الوقت</th><th>المحاولات</th><th>التلميحات</th><th>العودة إلى النص</th></tr></thead><tbody>{chapters.map((chapter) => { const key = String(chapter.id); const seconds = save?.chapterTimes?.[key] ?? 0; return <tr key={chapter.id}><td>{chapter.title}</td><td>{seconds ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : '—'}</td><td>{save?.attemptCounts[key] ?? 0}</td><td>{save?.hintCounts?.[key] ?? 0}</td><td>{save?.returnCounts?.[key] ?? 0}</td></tr> })}</tbody></table></div>
      <div className="debrief-box"><h2>أسئلة النقاش</h2><ol>{debriefQuestions.map((question) => <li key={question}>{question}</li>)}</ol></div>
      <div className="rubric-box"><h2>قيّم نفسك (٠–٣ لكل بُعد)</h2>{rubricDimensions.map((dimension, index) => <div className="rubric-row" key={dimension}><span>{dimension}</span><div className="rubric-scores">{[0, 1, 2, 3].map((score) => <button key={score} className={rubric[index] === score ? 'is-selected' : ''} onClick={() => setRubric((values) => values.map((value, i) => i === index ? score : value))} aria-pressed={rubric[index] === score}>{score}</button>)}</div></div>)}</div>
      <div className="teacher-box"><button className="text-button" onClick={() => setTeacherOpen((open) => !open)}><KeyRound size={16} /> وضع المعلم: مفتاح الإجابات</button><button className="text-button" onClick={() => exportLockLogCsv(chapters.map((chapter) => { const key = String(chapter.id); return { team: save?.teamName ?? save?.playerName ?? 'فريق القراء', lock: chapter.title, seconds: save?.chapterTimes?.[key] ?? 0, attempts: save?.attemptCounts[key] ?? 0, hints: save?.hintCounts?.[key] ?? 0, returns: save?.returnCounts?.[key] ?? 0, result: completed.includes(chapter.id) ? chapter.teacherKey.inference : 'not completed' } }))}><Download size={16} /> تصدير سجل الأقفال CSV</button>{teacherOpen && <div className="teacher-key">{chapters.map((chapter) => <article key={chapter.id}><h3>{chapter.title} — {chapter.subtitle}</h3><p><strong>الاستنتاج الصحيح:</strong> <span dir="auto">{chapter.teacherKey.inference}</span></p><p><strong>شواهد نموذجية:</strong> <span dir="auto">{chapter.teacherKey.modelEvidence}</span></p><p><strong>الخطأ الشائع:</strong> <span dir="auto">{chapter.teacherKey.commonMistake}</span></p></article>)}</div>}</div>
      {(save?.preTest || save?.postTest) && <div className="prepost-box"><h2>القياس التدريبي قبل اللعب وبعده</h2><table><thead><tr><th>البُعد</th><th>قبلي</th><th>بعدي</th></tr></thead><tbody>
        {[['دقة الاستنتاج', save?.preTest?.inference, save?.postTest?.inference], ['ملاءمة الشواهد', save?.preTest?.evidence, save?.postTest?.evidence], ['شرح الرابط', save?.preTest?.explanation, save?.postTest?.explanation], ['الاتساق الكامل', save?.preTest?.consistency, save?.postTest?.consistency], ['المجموع', save?.preTest?.total, save?.postTest?.total]].map(([label, pre, post]) => <tr key={label as string}><td>{label}</td><td>{pre ?? '—'}</td><td>{post ?? '—'}</td></tr>)}
      </tbody></table><p className="honest-note">قياس تدريبي داخل الموقع فقط، وليس نتيجة بحثية.</p>
      {!save?.postTest && <button className="button-secondary" onClick={() => setScreen('posttest')}>إجراء الاختبار البعدي</button>}</div>}
      {completed.length === 4 && <div className="certificate-zone"><CertificateButton stats={{ teamName: save?.teamName ?? save?.playerName ?? 'فريق القراء', members: save?.teamMembers ?? [], totalSeconds: chapters.reduce((sum, chapter) => sum + (save?.chapterTimes?.[String(chapter.id)] ?? 0), 0), totalHints: chapters.reduce((sum, chapter) => sum + (save?.hintCounts?.[String(chapter.id)] ?? 0), 0), totalAttempts: chapters.reduce((sum, chapter) => sum + (save?.attemptCounts[String(chapter.id)] ?? 0), 0) }} /></div>}
      <div className="results-actions"><button className="button-primary" onClick={() => setScreen('chapters')}>مراجعة الفصول</button><button className="button-secondary" onClick={() => setModal('slots')}>بدء رحلة جديدة</button><button className="text-button" onClick={exportSave}><Download size={16} /> تصدير الحفظ</button><button className="text-button" onClick={() => setScreen('menu')}>القائمة الرئيسية</button></div></section>}

    {screen === 'settings' && <section className="settings-screen"><div className="page-heading"><div><span className="eyebrow">تجربتك، على طريقتك</span><h1>الإعدادات</h1><p>تُحفظ تفضيلاتك محليًا على هذا الجهاز.</p></div><button className="button-secondary" onClick={() => setScreen('menu')}><ChevronRight size={17} /> رجوع</button></div><div className="settings-layout"><section className="settings-group"><h2><Eye /> العرض والقراءة</h2><label className="setting-row"><span><strong>حجم النص</strong><small>تغيير حجم النصوص في اللعبة</small></span><select value={save?.settings.textScale ?? 1} onChange={(event) => void setSetting('textScale', Number(event.target.value))}><option value="0.9">صغير</option><option value="1">عادي</option><option value="1.15">كبير</option><option value="1.3">أكبر</option></select></label><label className="setting-row"><span><strong>تقليل الحركة</strong><small>تقليل الحركات والانتقالات</small></span><input type="checkbox" checked={save?.settings.reducedMotion ?? false} onChange={(event) => void setSetting('reducedMotion', event.target.checked)} /></label><button className="setting-row setting-button" onClick={() => void enterFullscreen()}><span><strong>ملء الشاشة</strong><small>التبديل إلى عرض ملء الشاشة</small></span><Expand /></button><button className="setting-row setting-button" onClick={replayIntro}><span><strong>إعادة المقدمة</strong><small>عرض شارة البداية مرة أخرى</small></span><RotateCcw /></button></section><section className="settings-group"><h2><Settings2 /> طريقة اللعب</h2><label className="setting-row"><span><strong>سرعة ظهور الحوار</strong><small>سرعة تأثير الكتابة</small></span><input type="range" min="10" max="70" step="10" value={save?.settings.dialogueSpeed ?? 36} onChange={(event) => void setSetting('dialogueSpeed', Number(event.target.value))} /></label><label className="setting-row"><span><strong>التقدم التلقائي</strong><small>يتقدم الحوار تلقائيًا بعد اكتمال السطر</small></span><input type="checkbox" checked={save?.settings.autoAdvance ?? false} onChange={(event) => void setSetting('autoAdvance', event.target.checked)} /></label><label className="setting-row"><span><strong>المؤثرات الصوتية</strong><small>أصوات الأقفال والورق والأدلة</small></span><input type="checkbox" checked={save?.settings.soundEnabled ?? true} onChange={(event) => void setSetting('soundEnabled', event.target.checked)} /></label><label className="setting-row"><span><strong>موسيقى المكتبة</strong><small>خلفية هادئة أثناء اللعب</small></span><input type="checkbox" checked={save?.settings.musicEnabled ?? true} onChange={(event) => { void setSetting('musicEnabled', event.target.checked); if (event.target.checked) startAmbient(); else stopAmbient() }} /></label><label className="setting-row"><span><strong>إتاحة التلميحات</strong><small>تلميح يوجهك نحو الدليل دون كشف الحل</small></span><input type="checkbox" checked={save?.settings.hintsEnabled ?? true} onChange={(event) => void setSetting('hintsEnabled', event.target.checked)} /></label></section><section className="settings-group save-management"><h2><KeyRound /> إدارة الحفظ</h2><p className="local-save-warning">يتم حفظ التقدم على هذا الجهاز والمتصفح فقط. لن تتم مزامنة التقدم تلقائيًا بين الأجهزة، ويمكنك تصدير ملف الحفظ للاحتفاظ بنسخة احتياطية.</p><div className="setting-actions"><button className="button-secondary" onClick={exportSave} disabled={!save}><Download size={16} /> تصدير ملف الحفظ</button><label className="button-secondary file-import"><FileUp size={16} /> استيراد ملف JSON<input type="file" accept="application/json,.json" onChange={(event) => void importSave(event.target.files?.[0])} /></label><button className="button-danger" onClick={() => setModal('reset')} disabled={!save}>مسح التقدم</button></div></section><section className="settings-group achievements-group"><h2><Sparkles /> الإنجازات</h2><div className="achievement-list">{Object.entries(ACHIEVEMENT_LABELS).map(([id, label]) => <span key={id} className={(save?.achievements.includes(id) ? 'achievement unlocked' : 'achievement')}><span>{save?.achievements.includes(id) ? <Check size={14} /> : <KeyRound size={14} />}</span>{label}</span>)}</div></section></div></section>}

    {screen === 'credits' && <section className="credits-screen"><div className="page-heading"><div><span className="eyebrow">عن المشروع</span><h1>حكاية صُنعت من أجل القراءة</h1></div><button className="button-secondary" onClick={() => setScreen('menu')}><ChevronRight size={17} /> رجوع</button></div><div className="credits-card"><BrandMark /><p>لعبة مغامرة تعليمية تفاعلية، مبنية على مشروع البحث الأصلي حول تشجيع الطلاب على دعم الاستنتاجات بالشواهد النصية.</p><h2>المطور</h2><strong>عبدالرحمن هشام</strong><span>Abd Al-Rahman Hisham</span><p className="credits-rule">اقرأ بعناية · فكّر بعمق · أثبت إجابتك</p><button className="text-button" onClick={() => setScreen('settings')}>الإعدادات <ChevronLeft size={15} /></button></div></section>}

    {lockCelebration !== null && <LockCelebration title={chapters[lockCelebration - 1]?.title ?? ''} onDone={() => setLockCelebration(null)} />}

    {demo.active && <div className="demo-bar" role="status" aria-label="وضع العرض للجنة">
      <span className="demo-label"><Presentation size={16} /> وضع العرض</span>
      <span className="demo-text">{extraClips[demoSteps[demo.step]?.clip]?.text}</span>
      <span className="demo-progress"><small>خطوة {demo.step + 1} من {demoSteps.length}</small><div><i style={{ width: `${((demo.step + 1) / demoSteps.length) * 100}%` }} /></div></span>
      <button onClick={toggleDemoPause}>{demo.paused ? <Play size={15} /> : <Pause size={15} />} {demo.paused ? 'استئناف' : 'إيقاف مؤقت'}</button>
      <button onClick={exitDemo}><X size={15} /> إنهاء العرض</button>
    </div>}
    <footer className="global-footer"><span>غرفة الهروب القرائية</span><span>لعبة مجانية · بصوت هوتارو المرشدة</span></footer>

    {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}><section className="game-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={() => setModal(null)} aria-label="إغلاق"><X /></button>{modal === 'slots' ? <><span className="eyebrow">حفظ محلي · ثلاث خانات</span><h2 id="modal-title">اختر خانة الرحلة</h2><p>يمكنك متابعة حفظ موجود أو بدء رحلة جديدة في خانة فارغة.</p><div className="team-setup"><label><span><Users size={15} /> اسم الفريق (اختياري)</span><input value={teamNameInput} onChange={(event) => setTeamNameInput(event.target.value)} placeholder="مثال: فريق المكتبة المقفولة" maxLength={60} /></label><label><span>أسماء الأعضاء (اختياري، حتى خمسة)</span><textarea value={membersInput} onChange={(event) => setMembersInput(event.target.value)} rows={2} placeholder="اسم في كل سطر، أو افصل بين الأسماء بفاصلة" /><small>تتبدل أدوار الفريق الأربعة عند كل قفل. اتركها فارغة للعب الفردي.</small></label></div><div className="slot-list">{[1, 2, 3].map((id) => { const item = slots[id - 1]; return <div className="slot-row" key={id}><div className="slot-icon"><KeyRound /></div><div className="slot-details"><strong>الخانة {id}</strong><span>{item ? `${item.completedChapters.length}/4 فصول · آخر حفظ ${formatDate(item.updatedAt)}` : 'فارغة · جاهزة لرحلة جديدة'}</span></div>{item ? <><button className="button-primary button-small" onClick={() => continueGame(item)}>متابعة</button><button className="icon-button" onClick={() => startNewGame(id)} aria-label={`بدء لعبة جديدة في الخانة ${id}`}><RotateCcw /></button></> : <button className="button-primary button-small" onClick={() => void startNewGame(id)}>ابدأ هنا</button>}</div> })}</div></> : modal === 'demo-password' ? <><span className="eyebrow">وضع العرض للجنة</span><h2 id="modal-title">الحل التلقائي</h2><p>أدخل كلمة السر لبدء العرض، وستحل هوتارو اللعبة بنفسها وتشرح كل خطوة.</p><form className="demo-password-form" onSubmit={submitDemoPassword}><label><span>كلمة السر</span><input type="password" dir="ltr" autoFocus autoComplete="off" value={demoPassword} onChange={(event) => { setDemoPassword(event.target.value); setDemoPasswordError('') }} placeholder="••••" aria-invalid={Boolean(demoPasswordError)} /></label>{demoPasswordError && <p className="demo-password-error" role="alert">{demoPasswordError}</p>}<div className="modal-actions"><button type="button" className="button-secondary" onClick={() => setModal(null)}>إلغاء</button><button type="submit" className="button-primary"><Presentation size={17} /> بدء العرض</button></div></form></> : modal === 'reset' ? <><span className="eyebrow">إجراء لا يمكن التراجع عنه</span><h2 id="modal-title">مسح التقدم؟</h2><p>سيُحذف الحفظ الحالي من هذا المتصفح. يمكنك تصدير نسخة احتياطية أولًا.</p><div className="modal-actions"><button className="button-secondary" onClick={() => setModal(null)}>إلغاء</button><button className="button-danger" onClick={() => void resetProgress()}>نعم، امسح الحفظ</button></div></> : <><h2 id="modal-title">استيراد ملف حفظ</h2><p>اختر ملف JSON صالحًا. ستطلب اللعبة تأكيدًا قبل استبدال أي تقدم محفوظ.</p></>}</section></div>}

    {historyOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setHistoryOpen(false)}><section className="game-modal history-modal" role="dialog" aria-modal="true" aria-labelledby="history-title"><button className="modal-close" onClick={() => setHistoryOpen(false)} aria-label="إغلاق"><X /></button><span className="eyebrow">الحوار السابق</span><h2 id="history-title">سجل الحكاية</h2><div className="history-list">{dialogueHistory.length ? dialogueHistory.map((line, index) => <p key={`${index}-${line}`}>{line}</p>) : <p>سيظهر الحوار هنا بعد تقدّمك في القصة.</p>}</div></section></div>}
  </main>
}
