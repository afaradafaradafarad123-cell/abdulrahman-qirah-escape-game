'use client'

import { useId, useRef, useState } from 'react'
import { Award, Check, Download, Volume2 } from 'lucide-react'
import { extraClips } from '@/src/lib/extra-voice-clips'
import { coverArt } from '@/src/lib/cover-art'
import { brandLogo } from '@/src/lib/brand-logo'
import { playNarration, stopNarration } from '@/src/lib/narration'
import { scoreTest, type TestItem, type TestResult } from '@/src/data/tests'
import { playSfx } from '@/src/lib/audio-engine'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
export const HOTARU_IMAGE = `${BASE_PATH}/assets/characters/hotaru.webp`

export function stopClipAudio() { stopNarration() }
export function playClip(id: string, onEnded?: () => void): HTMLAudioElement | null {
  const clip = extraClips[id]
  if (!clip) { onEnded?.(); return null }
  return playNarration(clip.audio, { onEnded })
}

export function SpeakerButton({ clipId, label }: { clipId: string; label: string }) {
  const [playing, setPlaying] = useState(false)
  if (!extraClips[clipId]) return null
  return <button type="button" className={`speaker-button${playing ? ' is-playing' : ''}`} aria-label={label} title={label}
    onClick={() => { setPlaying(true); playClip(clipId, () => setPlaying(false)) }}>
    <Volume2 size={16} /><span>{label}</span>
  </button>
}

/** Grand royal library double door; opens further with golden light after each lock. */
export function DoorProgress({ opened, total = 4, large = false, hero = false }: { opened: number; total?: number; large?: boolean; hero?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const fraction = Math.min(1, opened / total)
  const angle = fraction * 68
  const leaf = (side: 'left' | 'right') => {
    const left = side === 'left'
    const x0 = left ? 52 : 160
    const gems = [0, 1, 2, 3].map((i) => <circle key={i} cx={left ? 76 : 244} cy={118 + i * 42} r="5" fill={i < opened ? '#ffd95e' : '#5b3a7d'} stroke="#d4af37" strokeWidth="1.4" />)
    return <g style={{ transform: `perspective(700px) rotateY(${left ? angle : -angle}deg)`, transformOrigin: `${left ? 52 : 268}px 170px`, transition: 'transform 1.6s cubic-bezier(.22,.8,.3,1)' }}>
      <path d={left ? 'M52 286 V118 Q52 44 160 38 V286 Z' : 'M268 286 V118 Q268 44 160 38 V286 Z'} fill={`url(#doorWood${uid})`} stroke="#d4af37" strokeWidth="2.5" />
      {[0, 1, 2].map((i) => <rect key={i} x={x0 + 16} y={92 + i * 62} width="76" height="48" rx="9" fill="#2a0d42" fillOpacity=".55" stroke="#d4af37" strokeOpacity=".55" strokeWidth="1.6" />)}
      {[0, 1, 2].map((i) => <path key={`a${i}`} d={`M${x0 + 24} ${132 + i * 62} Q${x0 + 54} ${104 + i * 62} ${x0 + 84} ${132 + i * 62}`} fill="none" stroke="#d4af37" strokeOpacity=".5" strokeWidth="1.4" />)}
      {gems}
      <circle cx={left ? 140 : 180} cy="196" r="11" fill="none" stroke="#e8c65a" strokeWidth="4" />
      <circle cx={left ? 140 : 180} cy="182" r="5" fill="#e8c65a" />
    </g>
  }
  return <div className={`door-progress${large ? ' door-large' : ''}${hero ? ' door-hero' : ''}`} role="img" aria-label={`باب المكتبة مفتوح بمقدار ${opened} من ${total} أقفال`}>
    <svg viewBox="0 0 320 300" aria-hidden="true">
      <defs>
        <radialGradient id={`doorLight${uid}`} cx=".5" cy=".42" r=".75">
          <stop offset="0%" stopColor="#fff8dc" /><stop offset="55%" stopColor="#ffe9a3" /><stop offset="100%" stopColor="#d4af37" />
        </radialGradient>
        <linearGradient id={`doorWood${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5b1a80" /><stop offset="55%" stopColor="#431465" /><stop offset="100%" stopColor="#2a0d42" />
        </linearGradient>
        <linearGradient id={`doorGold${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6dd8a" /><stop offset="100%" stopColor="#b8860b" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="290" rx="128" ry="9" fill="#d4af37" opacity={0.12 + fraction * 0.4} />
      <path d="M34 288 V116 Q34 22 160 16 Q286 22 286 116 V288" fill="none" stroke={`url(#doorGold${uid})`} strokeWidth="7" />
      <path d="M44 288 V118 Q44 34 160 28 Q276 34 276 118 V288" fill="none" stroke="#d4af37" strokeOpacity=".45" strokeWidth="2" />
      <rect x="24" y="104" width="18" height="184" rx="6" fill="#35104f" stroke="#d4af37" strokeWidth="2" />
      <rect x="278" y="104" width="18" height="184" rx="6" fill="#35104f" stroke="#d4af37" strokeWidth="2" />
      <circle cx="33" cy="96" r="9" fill={`url(#doorGold${uid})`} /><circle cx="287" cy="96" r="9" fill={`url(#doorGold${uid})`} />
      <path d="M52 286 V118 Q52 44 160 38 Q268 44 268 118 V286 Z" fill="#170726" />
      <path d="M52 286 V118 Q52 44 160 38 Q268 44 268 118 V286 Z" fill={`url(#doorLight${uid})`} opacity={0.1 + fraction * 0.9} />
      {fraction > 0 && <g stroke="#fff3c4" strokeWidth="3" strokeLinecap="round" opacity={0.25 + fraction * 0.55}>
        <path d="M160 150 L96 286" /><path d="M160 150 L160 288" /><path d="M160 150 L224 286" />
      </g>}
      {leaf('left')}{leaf('right')}
      <circle cx="160" cy="30" r="10" fill="#35104f" stroke="#d4af37" strokeWidth="2.5" />
      <text x="160" y="36" textAnchor="middle" fontSize="13" fill="#ffe9a3">✦</text>
      {fraction > 0 && <g fill="#ffe9a3" className="door-sparkles">
        <text x="146" y="92" fontSize="20">✦</text><text x="112" y="168" fontSize="14">✧</text><text x="192" y="150" fontSize="16">✦</text><text x="160" y="232" fontSize="13">✧</text>
      </g>}
    </svg>
    <span className="door-caption">{opened >= total ? 'الباب مفتوح على آخره — هربت من المكتبة!' : `باب المكتبة يفتح تدريجيًا: ${opened} من ${total} أقفال`}</span>
  </div>
}

/** Ornate royal padlock; shackle pops open with golden glow when open. */
export function Padlock({ open = false, size = 44, celebrate = false }: { open?: boolean; size?: number; celebrate?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  return <span className={`padlock${open ? ' is-open' : ''}${celebrate ? ' is-celebrating' : ''}`} style={{ width: size, height: size * 1.18 }} role="img" aria-label={open ? 'قفل مفتوح' : 'قفل مغلق'}>
    <svg viewBox="0 0 100 118" aria-hidden="true">
      <defs>
        <linearGradient id={`lockGold${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6dd8a" /><stop offset="55%" stopColor="#d4af37" /><stop offset="100%" stopColor="#9a7208" />
        </linearGradient>
        <linearGradient id={`lockBody${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5b1a80" /><stop offset="100%" stopColor="#2a0d42" />
        </linearGradient>
      </defs>
      {open && <circle cx="50" cy="66" r="42" fill="#ffe9a3" opacity=".35" className="padlock-glow" />}
      <g className="padlock-shackle">
        <path d="M30 58 V40 Q30 14 50 14 Q70 14 70 40 V58" fill="none" stroke={`url(#lockGold${uid})`} strokeWidth="10" strokeLinecap="round" />
      </g>
      <rect x="16" y="54" width="68" height="56" rx="13" fill={`url(#lockBody${uid})`} stroke={`url(#lockGold${uid})`} strokeWidth="4" />
      <rect x="24" y="62" width="52" height="40" rx="9" fill="none" stroke="#d4af37" strokeOpacity=".55" strokeWidth="1.8" />
      <circle cx="50" cy="80" r="8" fill={open ? '#fff3c4' : '#170726'} stroke="#e8c65a" strokeWidth="3" />
      <path d="M50 84 L45 98 H55 Z" fill={open ? '#fff3c4' : '#170726'} stroke="#e8c65a" strokeWidth="2" />
      <circle cx="27" cy="65" r="3" fill="#e8c65a" /><circle cx="73" cy="65" r="3" fill="#e8c65a" />
      <circle cx="27" cy="99" r="3" fill="#e8c65a" /><circle cx="73" cy="99" r="3" fill="#e8c65a" />
      {open && <g fill="#ffe9a3" className="padlock-sparkles">
        <text x="4" y="34" fontSize="17">✦</text><text x="82" y="26" fontSize="14">✧</text><text x="86" y="74" fontSize="15">✦</text><text x="0" y="86" fontSize="13">✧</text>
      </g>}
    </svg>
  </span>
}

/** Celebratory overlay: big padlock pops open when a chapter lock is solved. */
export function LockCelebration({ title, onDone }: { title: string; onDone: () => void }) {
  return <div className="lock-celebration" role="status" aria-label={`فُتح قفل ${title}`} onClick={onDone}>
    <div className="lock-celebration-rays" aria-hidden="true" />
    <Padlock open celebrate size={168} />
    <strong>فُتح القفل!</strong>
    <span>{title}</span>
    <small>اضغط للمتابعة</small>
  </div>
}

export const TEAM_ROLES = [
  { id: 'reader', ar: 'القارئ', en: 'Reader', duty: 'يقرأ القطعة بصوت عالٍ ويعيد قراءتها عند الطلب' },
  { id: 'hunter', ar: 'صياد الأدلة', en: 'Clue Hunter', duty: 'يبحث في النص عن شواهد مرشحة' },
  { id: 'recorder', ar: 'مسجل الأدلة', en: 'Evidence Recorder', duty: 'يكمل بطاقة الأدلة ويسلمها' },
  { id: 'presenter', ar: 'المتحدث', en: 'Presenter', duty: 'يشرح الاستنتاج للمصحح' },
]

export function TeamRolesBar({ members, chapterId }: { members: string[]; chapterId: number }) {
  if (!members.length) return null
  return <div className="team-roles" aria-label="أدوار الفريق في هذا القفل">
    <strong>أدوار الفريق في هذا القفل</strong>
    <div className="team-roles-grid">
      {TEAM_ROLES.map((role, i) => {
        const member = members[(chapterId - 1 + i) % members.length]
        return <span key={role.id} className="team-role" title={role.duty}><b>{role.ar}</b><small dir="ltr">{role.en}</small><em>{member}</em></span>
      })}
    </div>
    <small>تتبدل الأدوار عند كل قفل، فلا يحتكر قارئ واحد الاستنتاج كله.</small>
  </div>
}

export function TestRunner({ title, intro, items, onDone }: {
  title: string
  intro: string
  items: TestItem[]
  onDone: (result: TestResult) => void
}) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, { option: string; evidence: string; explanation: string }>>({})
  const [result, setResult] = useState<TestResult | null>(null)
  const item = items[index]
  const current = answers[item.id] ?? { option: '', evidence: '', explanation: '' }
  const set = (patch: Partial<typeof current>) => setAnswers((all) => ({ ...all, [item.id]: { ...current, ...patch } }))
  const complete = current.option && current.evidence && current.explanation

  if (result) return <section className="test-screen">
    <span className="eyebrow">نتيجة تدريبية داخل الموقع</span>
    <h1>{title} — النتيجة</h1>
    <div className="test-score-grid">
      <article><span>دقة الاستنتاج</span><strong>{result.inference} / {items.length}</strong></article>
      <article><span>ملاءمة الشواهد</span><strong>{result.evidence} / {items.length}</strong></article>
      <article><span>شرح الرابط</span><strong>{result.explanation} / {items.length}</strong></article>
      <article><span>الاتساق الكامل</span><strong>{result.consistency} / {items.length}</strong></article>
      <article className="test-total"><span>المجموع</span><strong>{result.total} / {result.max}</strong></article>
    </div>
    <p className="honest-note">هذه نتيجة تدريبية لقياس تقدمك داخل الموقع فقط، وليست نتيجة بحثية.</p>
    <button className="button-primary" onClick={() => { playSfx('chime'); onDone(result) }}>متابعة</button>
  </section>

  return <section className="test-screen">
    <span className="eyebrow">{title}</span>
    <h1>{title}</h1>
    <p>{intro}</p>
    <p className="honest-note">قياس تدريبي داخل الموقع فقط، وليس نتيجة بحثية. أجب بالاستنتاج والشاهد والشرح، كما في اللعبة.</p>
    <div className="test-progress"><span>السؤال {index + 1} من {items.length}</span><div><i style={{ width: `${((index + 1) / items.length) * 100}%` }} /></div></div>
    <article className="reading-scroll test-passage">
      <div className="passage" lang="en" dir="ltr">{item.passage.map((s, i) => <p key={i}><span className="sentence-number">{i + 1}</span>{s}</p>)}</div>
      <p className="test-question" lang="en" dir="ltr"><strong>{item.question}</strong></p>
    </article>
    <div className="test-block"><h2>١ · اختر الاستنتاج</h2><div className="answer-options" role="radiogroup" aria-label="خيارات الاستنتاج">
      {item.options.map((o) => <button key={o.id} role="radio" aria-checked={current.option === o.id} className={`answer-option${current.option === o.id ? ' is-selected' : ''}`} onClick={() => { set({ option: o.id }); playSfx('click') }}><span className="option-letter">{o.id.toUpperCase()}</span><span dir="ltr" lang="en">{o.text}</span><span className="radio-dot" /></button>)}
    </div></div>
    <div className="test-block"><h2>٢ · اختر أقوى شاهد</h2><div className="evidence-options">
      {item.evidenceOptions.map((o) => <button key={o.id} aria-pressed={current.evidence === o.id} className={`evidence-option${current.evidence === o.id ? ' is-selected' : ''}`} onClick={() => { set({ evidence: o.id }); playSfx('clue') }}><span className="evidence-check">{current.evidence === o.id ? <Check size={14} /> : '؟'}</span><span dir="ltr" lang="en">{o.text}</span></button>)}
    </div></div>
    <div className="test-block"><h2>٣ · اختر الشرح الصحيح</h2><div className="answer-options" role="radiogroup" aria-label="خيارات الشرح">
      {item.explanationOptions.map((o, i) => <button key={o.id} role="radio" aria-checked={current.explanation === o.id} className={`answer-option${current.explanation === o.id ? ' is-selected' : ''}`} onClick={() => { set({ explanation: o.id }); playSfx('click') }}><span className="option-letter">{'ABC'[i]}</span><span dir="ltr" lang="en">{o.text}</span><span className="radio-dot" /></button>)}
    </div></div>
    <button className="button-primary" disabled={!complete} onClick={() => {
      if (index < items.length - 1) { setIndex(index + 1); playSfx('paper') }
      else setResult(scoreTest(items, answers))
    }}>{index < items.length - 1 ? 'السؤال التالي' : 'عرض النتيجة'}</button>
  </section>
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

export type CertificateStats = {
  teamName: string
  members: string[]
  totalSeconds: number
  totalHints: number
  totalAttempts: number
}

export async function downloadCertificate(stats: CertificateStats) {
  const W = 1600, H = 1131
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const c = canvas.getContext('2d')
  if (!c) return
  const grad = c.createLinearGradient(0, 0, W, H)
  grad.addColorStop(0, '#2a0a45'); grad.addColorStop(0.55, '#5b1a80'); grad.addColorStop(1, '#35104f')
  c.fillStyle = grad; c.fillRect(0, 0, W, H)
  // cover art panel on the left with arch mask
  try {
    const cover = await loadImage(coverArt)
    c.save()
    c.beginPath()
    const x = 70, y = 90, w = 430, h = H - 180
    c.moveTo(x, y + h); c.lineTo(x, y + 190); c.quadraticCurveTo(x, y, x + w / 2, y); c.quadraticCurveTo(x + w, y, x + w, y + 190); c.lineTo(x + w, y + h); c.closePath()
    c.clip()
    const scale = Math.max(w / cover.width, h / cover.height)
    c.drawImage(cover, x + (w - cover.width * scale) / 2, y + (h - cover.height * scale) / 2, cover.width * scale, cover.height * scale)
    c.restore()
    c.strokeStyle = '#d4af37'; c.lineWidth = 4
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + 190); c.quadraticCurveTo(x, y, x + w / 2, y); c.quadraticCurveTo(x + w, y, x + w, y + 190); c.lineTo(x + w, y + h); c.stroke()
  } catch { /* certificate still renders without art */ }
  // ornate double frame
  c.strokeStyle = '#d4af37'; c.lineWidth = 6; c.strokeRect(28, 28, W - 56, H - 56)
  c.lineWidth = 2; c.strokeRect(48, 48, W - 96, H - 96)
  c.fillStyle = '#d4af37'
  for (const [cx, cy] of [[28, 28], [W - 28, 28], [28, H - 28], [W - 28, H - 28], [W / 2, 28], [W / 2, H - 28]] as const) {
    c.save(); c.translate(cx, cy); c.rotate(Math.PI / 4); c.fillRect(-11, -11, 22, 22); c.restore()
  }
  // Abdulrahman's real logo medallion, top corner
  try {
    const logo = await loadImage(brandLogo)
    const lx = W - 165, ly = 175, lr = 88
    c.save(); c.beginPath(); c.arc(lx, ly, lr, 0, Math.PI * 2); c.clip()
    c.drawImage(logo, lx - lr, ly - lr, lr * 2, lr * 2)
    c.restore()
    c.strokeStyle = '#d4af37'; c.lineWidth = 4; c.beginPath(); c.arc(lx, ly, lr, 0, Math.PI * 2); c.stroke()
    c.strokeStyle = '#22d3ee'; c.lineWidth = 2; c.beginPath(); c.arc(lx, ly, lr + 7, 0, Math.PI * 2); c.stroke()
  } catch { /* optional */ }
  const cx = 1040
  c.textAlign = 'center'
  c.fillStyle = '#d8c9f0'; c.font = '600 34px Georgia, serif'
  c.fillText('THE READING ESCAPE ROOM', cx, 170)
  c.fillStyle = '#fff9f0'; c.font = 'bold 92px Georgia, serif'
  c.fillText('شهادة الهروب', cx, 285)
  c.fillStyle = '#d4af37'; c.font = 'italic 40px Georgia, serif'
  c.fillText('Escape Certificate — Evidence Is the Key', cx, 350)
  c.fillStyle = '#fff9f0'; c.font = '38px Georgia, serif'
  c.fillText('تشهد مكتبة الحكايات المنسية بأن', cx, 450)
  c.font = 'bold 74px Georgia, serif'; c.fillStyle = '#ffe9a3'
  c.fillText(stats.teamName || 'فريق القراء', cx, 545)
  if (stats.members.length) {
    c.font = '34px Georgia, serif'; c.fillStyle = '#fff9f0'
    c.fillText(stats.members.join(' · '), cx, 605)
  }
  c.font = '36px Georgia, serif'; c.fillStyle = '#fff9f0'
  c.fillText('قد فتح الأقفال الأربعة بالاستنتاج والشواهد والشرح،', cx, 680)
  c.fillText('وأثبت أن القفل يفتح بالدليل، لا بالتخمين.', cx, 735)
  const mins = Math.floor(stats.totalSeconds / 60), secs = stats.totalSeconds % 60
  c.font = '32px Georgia, serif'; c.fillStyle = '#d8c9f0'
  c.fillText(`الأقفال ٤/٤ · الوقت ${mins}:${String(secs).padStart(2, '0')} · المحاولات ${stats.totalAttempts} · التلميحات ${stats.totalHints}`, cx, 815)
  const date = new Intl.DateTimeFormat('ar', { dateStyle: 'long' }).format(new Date())
  c.fillText(date, cx, 875)
  // Hotaru portrait medallion
  try {
    const hotaru = await loadImage(HOTARU_IMAGE)
    const hx = cx - 330, hy = 915, r = 78
    c.save(); c.beginPath(); c.arc(hx, hy, r, 0, Math.PI * 2); c.clip()
    c.drawImage(hotaru, hx - r, hy - r * 1.25, r * 2, r * 2.5)
    c.restore()
    c.strokeStyle = '#d4af37'; c.lineWidth = 4; c.beginPath(); c.arc(hx, hy, r, 0, Math.PI * 2); c.stroke()
    c.fillStyle = '#d8c9f0'; c.font = '26px Georgia, serif'; c.fillText('هوتارو · حارسة المكتبة', hx, hy + r + 38)
  } catch { /* optional */ }
  c.textAlign = 'center'
  c.fillStyle = '#fff9f0'; c.font = 'italic bold 44px Georgia, serif'
  c.fillText('Abd Al-Rahman Hisham', cx + 190, 960)
  c.fillStyle = '#d8c9f0'; c.font = '28px Georgia, serif'
  c.fillText('عبدالرحمن هشام · Read Carefully · Think Critically · Prove Your Answer', cx + 190, 1010)
  const url = canvas.toDataURL('image/png')
  const link = document.createElement('a')
  link.href = url
  link.download = 'escape-certificate.png'
  link.click()
  playSfx('chime')
}

export function CertificateButton({ stats }: { stats: CertificateStats }) {
  const [busy, setBusy] = useState(false)
  const ref = useRef(false)
  return <button className="button-primary certificate-button" disabled={busy} onClick={async () => {
    if (ref.current) return
    ref.current = true; setBusy(true)
    try { await downloadCertificate(stats) } finally { ref.current = false; setBusy(false) }
  }}><Award size={18} /> {busy ? 'جارٍ تجهيز الشهادة…' : 'تنزيل شهادة الهروب'} <Download size={16} /></button>
}

export function exportLockLogCsv(rows: { team: string; lock: string; seconds: number; attempts: number; hints: number; returns: number; result: string }[]) {
  const header = 'team,lock,time_seconds,attempts,hints,returns_to_text,inference_result'
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`
  const lines = rows.map((r) => [escape(r.team), escape(r.lock), r.seconds, r.attempts, r.hints, r.returns, escape(r.result)].join(','))
  const blob = new Blob(['\uFEFF' + header + '\n' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url; link.download = 'reading-escape-lock-log.csv'; link.click()
  URL.revokeObjectURL(url)
}
