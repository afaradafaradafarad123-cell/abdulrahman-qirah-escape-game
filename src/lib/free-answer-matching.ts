function normalizeAnswer(value: string) {
  return value
    .normalize('NFKC')
    .toLocaleLowerCase('en-US')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/[’‘`]/g, "'")
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

const irregularEnglishForms: Record<string, string> = {
  drew: 'draw',
  drawn: 'draw',
  wrote: 'write',
  written: 'write',
  was: 'be',
  were: 'be',
  is: 'be',
  are: 'be',
  has: 'have',
}

const irregularArabicForms: Record<string, string> = {
  دفاتر: 'دفتر', خرائط: 'خريطة', كتب: 'كتاب', قراء: 'قارئ',
  اسئلة: 'سؤال', اقلام: 'قلم', اشجار: 'شجرة', فصول: 'فصل',
  هوامش: 'هامش', اوراق: 'ورقة', رسومات: 'رسم', معلومات: 'معلومة',
}
const arabicPrefixes = ['وال', 'فال', 'بال', 'كال', 'لل', 'ال', 'و', 'ف', 'ب', 'ك', 'ل', 'ي', 'ت', 'ن', 'ا']
const arabicSuffixes = ['كما', 'هما', 'تما', 'ون', 'ين', 'ات', 'ان', 'وا', 'تم', 'تن', 'ها', 'هم', 'هن', 'نا', 'كم', 'كن', 'ه', 'ي', 'ة', 'ت', 'ن', 'ا']

function wordForms(word: string) {
  const forms = new Set([word])

  if (irregularEnglishForms[word]) forms.add(irregularEnglishForms[word])

  if (/\p{Script=Arabic}/u.test(word)) {
    const queue = [{ value: word, depth: 0 }]
    const visited = new Set([word])
    const enqueue = (value: string, depth: number) => {
      if (value.length < 3 || visited.has(value)) return
      visited.add(value)
      forms.add(value)
      queue.push({ value, depth })
    }

    while (queue.length) {
      const { value, depth } = queue.shift()!
      const irregularForm = irregularArabicForms[value]
      if (irregularForm) forms.add(irregularForm)
      if (depth >= 2) continue
      if (/[ؤئ]/u.test(value)) enqueue(value.replace(/[ؤئ]/gu, 'ا'), depth)

      for (const prefix of arabicPrefixes) {
        if (value.startsWith(prefix) && value.length - prefix.length >= 3) {
          enqueue(value.slice(prefix.length), depth + 1)
        }
      }
      for (const suffix of arabicSuffixes) {
        if (value.endsWith(suffix) && value.length - suffix.length >= 3) {
          const base = value.slice(0, -suffix.length)
          enqueue(base, depth + 1)
          if (suffix === 'ات') enqueue(`${base}ة`, depth + 1)
        }
      }
      if (value.endsWith('ة') && value.length > 4) enqueue(`${value.slice(0, -1)}ه`, depth + 1)
      if (value.endsWith('ه') && value.length > 4) enqueue(`${value.slice(0, -1)}ة`, depth + 1)
    }
    return forms
  }

  if (word.length < 4) return forms

  if (word.endsWith('ies') && word.length > 4) forms.add(`${word.slice(0, -3)}y`)
  if (word.endsWith('ing') && word.length > 5) {
    const base = word.slice(0, -3)
    forms.add(base)
    forms.add(`${base}e`)
  }
  if (word.endsWith('ed') && word.length > 4) {
    const base = word.slice(0, -2)
    forms.add(base)
    forms.add(`${base}e`)
  }
  if (word.endsWith('ment') && word.length > 7) forms.add(word.slice(0, -4))
  if (word.endsWith('er') && word.length > 5) forms.add(word.slice(0, -2))
  if (word.endsWith('es') && word.length > 4) forms.add(word.slice(0, -2))
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) forms.add(word.slice(0, -1))

  return forms
}

function termsMatch(answerWords: string[], expectedWords: string[]) {
  if (!expectedWords.length || expectedWords.length > answerWords.length) return false

  const answerForms = answerWords.map(wordForms)
  const expectedForms = expectedWords.map(wordForms)
  return answerForms.some((_, start) => expectedForms.every((expectedWordForms, offset) => {
    const answerWordForms = answerForms[start + offset]
    return answerWordForms ? [...expectedWordForms].some((form) => answerWordForms.has(form)) : false
  }))
}

export function matchesExpectedTerms(value: string, groups?: string[][]) {
  if (!value.trim()) return false
  if (!groups?.length) return true

  const answerWords = normalizeAnswer(value).split(' ').filter(Boolean)
  return groups.every((group) => group.some((term) => {
    const expectedWords = normalizeAnswer(term).split(' ').filter(Boolean)
    return termsMatch(answerWords, expectedWords)
  }))
}
