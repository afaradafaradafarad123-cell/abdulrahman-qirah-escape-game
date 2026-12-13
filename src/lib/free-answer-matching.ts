function normalizeAnswer(value: string) {
  return value
    .normalize('NFKC')
    .toLocaleLowerCase('en-US')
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
