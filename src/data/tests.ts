// Original pre/post inference items for in-site practice measurement.
// Honest labelling: these measure practice progress inside the site only;
// they are not research results.

export type TestItem = {
  id: string
  passage: string[]
  question: string
  options: { id: string; text: string }[]
  correctOption: string
  evidenceOptions: { id: string; text: string }[]
  correctEvidence: string
  explanationOptions: { id: string; text: string }[]
  correctExplanation: string
}

export const preTest: TestItem[] = [
  {
    id: 'pre1',
    passage: [
      'Youssef put his alarm clock across the room, far from his bed.',
      'He laid out his running shoes and clothes the night before.',
      'When the alarm rang at five, he stood up at once and smiled.',
    ],
    question: 'What can you infer about Youssef?',
    options: [
      { id: 'a', text: 'He dislikes running in the morning.' },
      { id: 'b', text: 'He planned carefully so he would not stay in bed.' },
      { id: 'c', text: 'His alarm clock is broken.' },
      { id: 'd', text: 'He forgot where his shoes were.' },
    ],
    correctOption: 'b',
    evidenceOptions: [
      { id: 'e1', text: '“put his alarm clock across the room”' },
      { id: 'e2', text: '“When the alarm rang at five”' },
      { id: 'e3', text: '“far from his bed” is about the room, not his plan' },
    ],
    correctEvidence: 'e1',
    explanationOptions: [
      { id: 'x1', text: 'The alarm clock shows he owns a clock.' },
      { id: 'x2', text: 'Placing the alarm far away and preparing his clothes show he planned to get up.' },
      { id: 'x3', text: 'Smiling proves he was still asleep.' },
    ],
    correctExplanation: 'x2',
  },
  {
    id: 'pre2',
    passage: [
      'The little shop had no sign above its door.',
      'Yet every morning, a line of neighbours waited outside before it opened.',
      'The baker greeted each customer by name and remembered their usual order.',
    ],
    question: 'What can you infer about the shop?',
    options: [
      { id: 'a', text: 'Nobody knows the shop exists.' },
      { id: 'b', text: 'It is loved and well known in the neighbourhood.' },
      { id: 'c', text: 'It only sells to strangers.' },
      { id: 'd', text: 'It opens late every day.' },
    ],
    correctOption: 'b',
    evidenceOptions: [
      { id: 'e1', text: '“no sign above its door”' },
      { id: 'e2', text: '“a line of neighbours waited outside before it opened”' },
      { id: 'e3', text: '“every morning” only tells the time' },
    ],
    correctEvidence: 'e2',
    explanationOptions: [
      { id: 'x1', text: 'Waiting neighbours and remembered orders show loyal, happy customers.' },
      { id: 'x2', text: 'Having no sign proves the shop is famous.' },
      { id: 'x3', text: 'Greeting people means the baker is new.' },
    ],
    correctExplanation: 'x1',
  },
  {
    id: 'pre3',
    passage: [
      'Nour watered the small plant every day, even during the school holiday.',
      'She moved it to the window when the room grew dark.',
      'By spring, a single red flower had opened.',
    ],
    question: 'What can you infer about Nour?',
    options: [
      { id: 'a', text: 'She is patient and caring.' },
      { id: 'b', text: 'She wants the plant to die.' },
      { id: 'c', text: 'She only likes red flowers.' },
      { id: 'd', text: 'She forgot the plant all winter.' },
    ],
    correctOption: 'a',
    evidenceOptions: [
      { id: 'e1', text: '“a single red flower had opened”' },
      { id: 'e2', text: '“watered the small plant every day, even during the school holiday”' },
      { id: 'e3', text: '“By spring” only tells the season' },
    ],
    correctEvidence: 'e2',
    explanationOptions: [
      { id: 'x1', text: 'Daily care over a long time shows patience and care.' },
      { id: 'x2', text: 'One flower proves she is a scientist.' },
      { id: 'x3', text: 'Moving the plant means she disliked it.' },
    ],
    correctExplanation: 'x1',
  },
]

export const postTest: TestItem[] = [
  {
    id: 'post1',
    passage: [
      'Karim checked the weather twice before packing his bag.',
      'He added a raincoat, a spare pair of socks, and a waterproof cover for his notebook.',
      'On the trip, when the rain began, he kept walking and laughing with his friends.',
    ],
    question: 'What can you infer about Karim?',
    options: [
      { id: 'a', text: 'He was surprised by the rain.' },
      { id: 'b', text: 'He prepared in advance for bad weather.' },
      { id: 'c', text: 'He does not like trips.' },
      { id: 'd', text: 'He forgot his notebook.' },
    ],
    correctOption: 'b',
    evidenceOptions: [
      { id: 'e1', text: '“checked the weather twice before packing his bag”' },
      { id: 'e2', text: '“when the rain began”' },
      { id: 'e3', text: '“laughing with his friends” only shows mood' },
    ],
    correctEvidence: 'e1',
    explanationOptions: [
      { id: 'x1', text: 'Checking the weather and packing rain gear show he prepared ahead.' },
      { id: 'x2', text: 'Laughing proves it never rained.' },
      { id: 'x3', text: 'A spare pair of socks means he was careless.' },
    ],
    correctExplanation: 'x1',
  },
  {
    id: 'post2',
    passage: [
      'The old lighthouse keeper polished the great lamp every evening.',
      'He wrote the weather in a notebook, page after page, for thirty years.',
      'Sailors said his light had never once gone out.',
    ],
    question: 'What can you infer about the lighthouse keeper?',
    options: [
      { id: 'a', text: 'He was careless about his work.' },
      { id: 'b', text: 'He was devoted and reliable.' },
      { id: 'c', text: 'He wanted to leave the lighthouse.' },
      { id: 'd', text: 'He only worked in summer.' },
    ],
    correctOption: 'b',
    evidenceOptions: [
      { id: 'e1', text: '“polished the great lamp every evening”' },
      { id: 'e2', text: '“page after page” is about paper' },
      { id: 'e3', text: '“Sailors said” only shows who spoke' },
    ],
    correctEvidence: 'e1',
    explanationOptions: [
      { id: 'x1', text: 'Daily polishing and thirty years of records show devotion and reliability.' },
      { id: 'x2', text: 'Writing in a notebook proves he was a poet.' },
      { id: 'x3', text: 'Sailors talking means the lamp was broken.' },
    ],
    correctExplanation: 'x1',
  },
  {
    id: 'post3',
    passage: [
      'Layla read the recipe from beginning to end before touching any ingredient.',
      'She measured everything into small bowls in a neat row.',
      'When her little brother asked to help, she gave him the safest job and watched him kindly.',
    ],
    question: 'What can you infer about Layla?',
    options: [
      { id: 'a', text: 'She cooks without thinking.' },
      { id: 'b', text: 'She is organised and thoughtful.' },
      { id: 'c', text: 'She does not want any help ever.' },
      { id: 'd', text: 'She has never cooked before.' },
    ],
    correctOption: 'b',
    evidenceOptions: [
      { id: 'e1', text: '“read the recipe from beginning to end before touching any ingredient”' },
      { id: 'e2', text: '“small bowls” only describes size' },
      { id: 'e3', text: '“little brother” only tells his age' },
    ],
    correctEvidence: 'e1',
    explanationOptions: [
      { id: 'x1', text: 'Reading first and measuring everything show she is organised; the safe job shows thoughtfulness.' },
      { id: 'x2', text: 'Neat bowls prove the food was delicious.' },
      { id: 'x3', text: 'Watching her brother means she was angry.' },
    ],
    correctExplanation: 'x1',
  },
]

export type TestResult = {
  inference: number
  evidence: number
  explanation: number
  consistency: number
  total: number
  max: number
  takenAt: number
}

export function scoreTest(items: TestItem[], answers: Record<string, { option: string; evidence: string; explanation: string }>): TestResult {
  let inference = 0, evidence = 0, explanation = 0, consistency = 0
  for (const item of items) {
    const a = answers[item.id]
    if (!a) continue
    const inf = a.option === item.correctOption
    const ev = a.evidence === item.correctEvidence
    const ex = a.explanation === item.correctExplanation
    if (inf) inference++
    if (ev) evidence++
    if (ex) explanation++
    if (inf && ev && ex) consistency++
  }
  return { inference, evidence, explanation, consistency, total: inference + evidence + explanation + consistency, max: items.length * 4, takenAt: Date.now() }
}
