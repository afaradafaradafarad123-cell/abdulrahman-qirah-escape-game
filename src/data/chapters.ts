export type Chapter = {
  id: number
  title: string
  subtitle: string
  environment: string
  objective: string
  passage: string[]
  question: string
  options?: { id: string; text: string }[]
  correctOption?: string
  expectedInterpretation?: string[][]
  expectedExtraInterpretation?: string[][]
  requiredEvidence: number
  evidenceIds: string[]
  relevantEvidenceIds: string[]
  explanationPrompt: string
  extraPrompt?: string
  correctFeedback: string
  hints: [string, string, string]
  temptingNotes: Record<string, string>
  teacherKey: { inference: string; modelEvidence: string; commonMistake: string }
}

export const chapters: Chapter[] = [
  {
    id: 1, title: 'الكتاب المنسي', subtitle: 'الشخصية الخفية', environment: 'قاعة المكتبة القديمة', objective: 'استنتاج شخصية من أفعالها وحوارها',
    passage: [
      'Hotaru arrived at the library before the doors opened.',
      'She read the notice board twice, then copied the opening hours into her notebook in small, careful letters.',
      'When the librarian finally unlocked the door, Hotaru was already holding her library card.',
      '“I finished the chapter last night,” she said.',
      '“I need the next book before the weekend, or I will not sleep properly.”',
      'Then she laughed and walked quickly toward the shelves, straight to the section she wanted.',
    ],
    question: 'What kind of reader is Hotaru? Choose one.',
    options: [
      { id: 'a', text: 'careless' }, { id: 'b', text: 'eager and determined' },
      { id: 'c', text: 'nervous and unsure of herself' }, { id: 'd', text: 'angry with the librarian' },
    ], correctOption: 'b', requiredEvidence: 2,
    evidenceIds: [
      'Hotaru arrived at the library before the doors opened.',
      'She read the notice board twice, then copied the opening hours into her notebook in small, careful letters.',
      'When the librarian finally unlocked the door, Hotaru was already holding her library card.',
      '“I finished the chapter last night,” she said.',
      '“I need the next book before the weekend, or I will not sleep properly.”',
      'Then she laughed and walked quickly toward the shelves, straight to the section she wanted.',
    ],
    relevantEvidenceIds: [
      'Hotaru arrived at the library before the doors opened.',
      'When the librarian finally unlocked the door, Hotaru was already holding her library card.',
      '“I finished the chapter last night,” she said.',
      '“I need the next book before the weekend, or I will not sleep properly.”',
      'Then she laughed and walked quickly toward the shelves, straight to the section she wanted.',
    ],
    explanationPrompt: 'Complete the frame: I infer that Hotaru is ___ because the text says “___” and “___”. Together, these details suggest that ___.',
    correctFeedback: 'The opening-time arrival and her wish to continue before the weekend show a reader who is eager and determined. The full passage gives us more than one clue, so your conclusion rests on the text—not a guess.',
    hints: [
      'تلميح الاتجاه: ركّز على أفعال هوتارو وكلامها، لا على أول انطباع.',
      'تلميح المكان: انظر إلى بداية القطعة ونهايتها؛ هناك يظهر استعدادها وهدفها.',
      'تلميح جزئي: وصولها قبل فتح الأبواب وحاجتها إلى الكتاب التالي قبل عطلة نهاية الأسبوع دليلان قويان.',
    ],
    temptingNotes: {
      'She read the notice board twice, then copied the opening hours into her notebook in small, careful letters.': 'قراءة اللوحة مرتين قد تبدو توترًا، لكنها وحدها لا تثبت أنها غير واثقة؛ النص الكامل يرسم صورة أخرى.',
    },
    teacherKey: {
      inference: '(b) eager and determined',
      modelEvidence: '“arrived at the library before the doors opened” + “I need the next book before the weekend” (also: card ready, finished the chapter, laughed and walked straight to her section).',
      commonMistake: '(c) nervous and unsure — early arrival, reading the board twice and “not sleep properly” look like anxiety, but the full text contradicts it.',
    },
  },
  {
    id: 2, title: 'سرّ الحديقة', subtitle: 'الحلقة المفقودة', environment: 'حديقة الحكايات', objective: 'ربط الأحداث ومقارنة تفاصيل النص',
    passage: [
      'On Monday, the school garden club planted rows of bean seeds and labeled each row with a wooden stick.',
      'While the others planted, their teacher sketched the beds in her notebook and wrote the row names beside the drawing.',
      'On Wednesday, heavy rain flooded the path beside the beds.',
      'On Friday, the club found the labels floating in a puddle and the rows impossible to tell apart.',
      '‘The sticks must have floated back to their rows,’ said Omar.',
      'Their teacher smiled and opened her notebook. ‘Good thing I sketched the beds on Monday,’ she said.',
    ],
    question: 'Why could the club still identify the rows on Friday? Explain the connection between Monday and Friday.',
    expectedInterpretation: [['notebook'], ['sketch', 'draw', 'drawing']], requiredEvidence: 2,
    evidenceIds: [
      'On Monday, the school garden club planted rows of bean seeds and labeled each row with a wooden stick.',
      'While the others planted, their teacher sketched the beds in her notebook and wrote the row names beside the drawing.',
      'On Wednesday, heavy rain flooded the path beside the beds.',
      'On Friday, the club found the labels floating in a puddle and the rows impossible to tell apart.',
      '‘The sticks must have floated back to their rows,’ said Omar.',
      'Their teacher smiled and opened her notebook. ‘Good thing I sketched the beds on Monday,’ she said.',
    ],
    relevantEvidenceIds: [
      'While the others planted, their teacher sketched the beds in her notebook and wrote the row names beside the drawing.',
      'Their teacher smiled and opened her notebook. ‘Good thing I sketched the beds on Monday,’ she said.',
    ],
    expectedExtraInterpretation: [['label', 'stick'], ['puddle', 'float', 'impossible']],
    explanationPrompt: 'Complete the frame: I infer that the rows could be identified because the text says “___” and “___”. Together, these details suggest that ___.',
    extraPrompt: 'Which detail contradicts Omar’s idea that the sticks floated back to their rows?',
    correctFeedback: 'The Monday notebook sketch records the bed layout and row names, so it helps identify them after Friday’s labels are found in a puddle. Omar’s suggestion conflicts with the labels still being displaced.',
    hints: [
      'تلميح الاتجاه: السر في الربط بين يوم الاثنين ويوم الجمعة.',
      'تلميح المكان: ابحث عمّا فعلته المعلمة بينما كان الآخرون يزرعون، وعمّا قالته يوم الجمعة.',
      'تلميح جزئي: رسم الأحواض في الدفتر يوم الاثنين، ثم فتح الدفتر نفسه يوم الجمعة.',
    ],
    temptingNotes: {
      '‘The sticks must have floated back to their rows,’ said Omar.': 'هذا كلام عمر، وهو الادعاء الذي يكذّبه النص؛ لا يصلح دليلًا على الحل.',
      'On Friday, the club found the labels floating in a puddle and the rows impossible to tell apart.': 'هذا الدليل يردّ على عمر ويثبت المشكلة، لكنه لا يشرح وحده كيف عُرفت الصفوف.',
    },
    teacherKey: {
      inference: 'The club could identify the rows because their teacher had sketched the beds, with the row names, in her notebook on Monday.',
      modelEvidence: 'Monday: “their teacher sketched the beds in her notebook and wrote the row names beside the drawing”; Friday: “Good thing I sketched the beds on Monday.” Omar is contradicted by “the labels floating in a puddle and the rows impossible to tell apart.”',
      commonMistake: 'Accepting Omar’s claim that the sticks floated back, or saying the teacher simply remembered.',
    },
  },
  {
    id: 3, title: 'جسر الكلمات', subtitle: 'مفكّك السياق', environment: 'الجسر بين البرجين', objective: 'استنتاج معنى مفردة من قرائن السياق',
    passage: [
      'The old bridge was rickety: its boards bent under every step, and it creaked whenever the wind passed.',
      '‘Walk slowly,’ said the guide.',
      '‘This bridge has carried people for fifty years, but it complains about every one of them.’',
    ],
    question: 'What does “rickety” most likely mean here? Choose one.',
    options: [
      { id: 'a', text: 'old and strong' }, { id: 'b', text: 'weak and unsteady' },
      { id: 'c', text: 'noisy' }, { id: 'd', text: 'made of stone' },
    ], correctOption: 'b', requiredEvidence: 2,
    evidenceIds: [
      'The old bridge was rickety: its boards bent under every step, and it creaked whenever the wind passed.',
      '‘Walk slowly,’ said the guide.',
      '‘This bridge has carried people for fifty years, but it complains about every one of them.’',
    ],
    relevantEvidenceIds: [
      'The old bridge was rickety: its boards bent under every step, and it creaked whenever the wind passed.',
      '‘Walk slowly,’ said the guide.',
    ],
    explanationPrompt: 'Complete the frame: I infer that “rickety” means ___ because the text says “___” and “___”. Together, these details suggest that ___.',
    correctFeedback: 'The boards bending under every step show the structure giving way under weight, and the guide’s “Walk slowly” treats crossing as unsafe unless you are careful. Together they point to a bridge that is weak and unsteady; the creaking alone would only prove it is noisy.',
    hints: [
      'تلميح الاتجاه: السياق حول الكلمة الغريبة هو المفتاح؛ ماذا يحدث للجسر نفسه؟',
      'تلميح المكان: انظر إلى ما تفعله الألواح تحت الأقدام، وإلى تحذير المرشد.',
      'تلميح جزئي: انحناء الألواح وقول المرشد «امشِ ببطء» يصفان الخطر، لا الصوت فقط.',
    ],
    temptingNotes: {
      '‘This bridge has carried people for fifty years, but it complains about every one of them.’': '«يشتكي» صورة مجازية عن الصوت والقدم؛ لا تثبت أن الجسر قوي، ولا تشرح وحدها معنى الكلمة.',
    },
    teacherKey: {
      inference: '(b) weak and unsteady',
      modelEvidence: '“its boards bent under every step” + “‘Walk slowly,’ said the guide.”',
      commonMistake: '(c) noisy — creaking/complaining describe sound; bending boards and the safety warning describe weakness.',
    },
  },
  {
    id: 4, title: 'الصفحة الأخيرة', subtitle: 'الاستنتاج النهائي', environment: 'قاعة المطالعة الملكية', objective: 'دمج ثلاثة شواهد ومراجعة استنتاج غير مكتمل',
    passage: [
      'When the reading room lights flickered, Samir did not look up from his book.',
      'He had chosen the chair nearest the window, where the afternoon light fell across the page.',
      'Earlier, he had moved twice: first away from a group that was whispering, then away from the door, where students kept passing.',
      'On his desk lay three bookmarks, each in a different book, and a notebook filled with questions in the margins.',
      'When the bell rang, he sighed, marked his page, and whispered, ‘One more chapter would have answered everything.’',
    ],
    question: 'What can you infer about Samir as a reader? Write your inference in one sentence.',
    expectedInterpretation: [['read', 'reader', 'reading'], ['focus', 'engag', 'concentrat', 'curious', 'absorbed', 'determined', 'eager']], requiredEvidence: 3,
    evidenceIds: [
      'When the reading room lights flickered, Samir did not look up from his book.',
      'He had chosen the chair nearest the window, where the afternoon light fell across the page.',
      'Earlier, he had moved twice: first away from a group that was whispering, then away from the door, where students kept passing.',
      'On his desk lay three bookmarks, each in a different book, and a notebook filled with questions in the margins.',
      'When the bell rang, he sighed, marked his page, and whispered, ‘One more chapter would have answered everything.’',
    ],
    relevantEvidenceIds: [
      'When the reading room lights flickered, Samir did not look up from his book.',
      'He had chosen the chair nearest the window, where the afternoon light fell across the page.',
      'On his desk lay three bookmarks, each in a different book, and a notebook filled with questions in the margins.',
      'When the bell rang, he sighed, marked his page, and whispered, ‘One more chapter would have answered everything.’',
    ],
    expectedExtraInterpretation: [['notebook', 'bookmark', 'chapter', 'question'], ['read', 'book', 'question', 'engag', 'curious', 'idea']],
    explanationPrompt: 'Complete the frame: I infer that Samir is ___ because the text says “___”, “___”, and “___”. Together, these details suggest that ___.',
    extraPrompt: 'A classmate says Samir is simply avoiding other students. Use one clue to explain why that inference is incomplete.',
    correctFeedback: 'The quiet seat is only part of the story. His notes, several marked books and wish for another chapter show a deeply engaged, curious reader protecting time to read, not simply withdrawing from others.',
    hints: [
      'تلميح الاتجاه: اجمع صورة سمير كاملة من القطعة كلها، لا من تصرف واحد.',
      'تلميح المكان: انظر إلى أفعاله، والأشياء على مكتبه، وكلماته الأخيرة.',
      'تلميح جزئي: دفتر الأسئلة وثلاث علامات كتب و«فصل واحد آخر» تكشف اندماجه في القراءة.',
    ],
    temptingNotes: {
      'Earlier, he had moved twice: first away from a group that was whispering, then away from the door, where students kept passing.': 'الابتعاد عن الإزعاج وحده يدعم رأي الزميل الناقص؛ ابحث عمّا يفعله سمير بالكتب نفسها.',
    },
    teacherKey: {
      inference: 'Samir is a deeply engaged, curious, focused reader.',
      modelEvidence: 'Any three of: “did not look up from his book”; chair by the window light; “three bookmarks, each in a different book, and a notebook filled with questions”; “One more chapter would have answered everything.”',
      commonMistake: '“Simply avoiding other students” — moving seats is partial evidence; the notebook, bookmarks and final wish show engagement with ideas.',
    },
  },
]

export const prologue = [
  'مرحبًا بك في مكتبة الحكايات المنسية.',
  'أربع ذكريات تاهت بين صفحات هذه الكتب، وبقيت حكاياتها بلا اكتمال.',
  'لن يفتح أي قفل بإجابة وحدها؛ ستحتاج إلى شواهد من جمل مختلفة، ثم تشرح كيف تقودك إلى استنتاجك.',
  'في الألغاز الثلاثة الأولى، ابحث عن شاهدين. وفي اللغز الأخير، اجمع ثلاثة شواهد. اقرأ النص كاملًا، ولا تنسَ مراجعة ما قد يناقض استنتاجك.',
  'لنبدأ من الكتاب الأول. اقرأ بعناية، وفكّر بعمق، وأثبت إجابتك.',
]

export const epilogue = [
  'عادت الحكايات المنسية!',
  'اجتمعت الذكريات الأربع من جديد، وعاد النور إلى المكتبة.',
  'شكرًا لأنك عدت إلى النص، وجمعت الشواهد، وشرحت كيف تسند استنتاجك.',
]

export const debriefQuestions = [
  'أي شاهد غيّر رأيك أو قوّى استنتاجك أكثر من غيره؟ ولماذا؟',
  'أين كادت الإجابة المغريّة تضلّلك؟ وما التفصيل الذي كشفها؟',
  'لماذا كان شاهدان من جملتين مختلفتين أقوى من شاهد واحد؟',
  'في المرة القادمة، ماذا ستفعل قبل أن تجيب عن سؤال استنتاج؟',
]

export const rubricDimensions = [
  'دقة الاستنتاج',
  'ملاءمة الشواهد النصية',
  'شرح العلاقة بين الشاهد والاستنتاج',
  'الاتساق المنطقي مع النص الكامل',
]
