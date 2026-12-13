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

function wordForms(word: string) {
  const forms = new Set([word])
  const irregularForms: Record<string, string> = {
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

  if (irregularForms[word]) forms.add(irregularForms[word])

  if (/\p{Script=Arabic}/u.test(word)) {
    const bases = new Set([word])
    if (word.length > 4 && word.startsWith('ال')) bases.add(word.slice(2))
    for (const base of [...bases]) {
      if (base.length > 4 && /^[وفبكل]/u.test(base)) bases.add(base.slice(1))
    }
    for (const base of [...bases]) {
      if (base.length > 4 && base.startsWith('ال')) bases.add(base.slice(2))
    }

    for (const base of bases) {
      forms.add(base)
      if (base.length > 4 && /(?:ها|هم|هن|هما|نا|كم|كن|ه|ي)$/u.test(base)) {
        forms.add(base.replace(/(?:هما|ها|هم|هن|نا|كم|كن|ه|ي)$/u, ''))
      }
      if (base.length > 4 && /ات$/u.test(base)) {
        const singular = base.slice(0, -2)
        forms.add(singular)
        forms.add(`${singular}ة`)
      }
      if (base.length > 4 && /(?:ون|ين)$/u.test(base)) forms.add(base.slice(0, -2))
      if (base.length > 4 && /(?:وا|ت|ن)$/u.test(base)) forms.add(base.replace(/(?:وا|ت|ن)$/u, ''))
      if (base.length > 4 && /ا$/u.test(base)) forms.add(base.slice(0, -1))
      if (base.length > 4 && /ة$/u.test(base)) forms.add(`${base.slice(0, -1)}ه`)
      if (base.length > 4 && /ه$/u.test(base)) forms.add(`${base.slice(0, -1)}ة`)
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

  return answerWords.some((_, start) => expectedWords.every((expectedWord, offset) => {
    const answerWord = answerWords[start + offset]
    if (!answerWord) return false
    const answerForms = wordForms(answerWord)
    return [...wordForms(expectedWord)].some((form) => answerForms.has(form))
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
