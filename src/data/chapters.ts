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
}

export const chapters: Chapter[] = [
  {
    id: 1, title: 'الكتاب المنسي', subtitle: 'الشخصية الخفية', environment: 'قاعة المكتبة القديمة', objective: 'استنتاج شخصية من أفعالها وحوارها',
    passage: [
      'Hotaru arrived at the library before the doors opened.',
      'She read the notice board twice, then copied the opening hours into her notebook in small, careful letters.',
      'When the librarian finally unlocked the door, Hotaru was already holding her library card.',
      '‘I finished the chapter last night,’ she said.',
      '‘I need the next book before the weekend, or I will not sleep properly.’',
      'Then she laughed and walked quickly toward the shelves, straight to the section she wanted.',
    ],
    question: 'What kind of reader is Hotaru? Choose one.',
    options: [
      { id: 'a', text: 'careless' }, { id: 'b', text: 'eager and determined' },
      { id: 'c', text: 'nervous and unsure of herself' }, { id: 'd', text: 'angry with the librarian' },
    ], correctOption: 'b', requiredEvidence: 2, evidenceIds: ['Hotaru arrived at the library before the doors opened.', 'She read the notice board twice, then copied the opening hours into her notebook in small, careful letters.', 'When the librarian finally unlocked the door, Hotaru was already holding her library card.', '“I finished the chapter last night,” she said.', '“‘I need the next book before the weekend, or I will not sleep properly.’”', 'Then she laughed and walked quickly toward the shelves, straight to the section she wanted.'],
    relevantEvidenceIds: ['Hotaru arrived at the library before the doors opened.', '“‘I need the next book before the weekend, or I will not sleep properly.’”'],
    explanationPrompt: 'Complete the frame: I infer that Hotaru is ___ because the text says “___” and “___”. Together, these details suggest that ___.',
    correctFeedback: 'وصول هوتارو قبل فتح المكتبة ورغبتها في متابعة القراءة قبل نهاية الأسبوع يدلان على قارئة متحمسة ومصممة. استنتاجك يستند إلى أكثر من شاهد في النص، لا إلى التخمين.',
  },
  {
    id: 2, title: 'سرّ الحديقة', subtitle: 'الوصلة المفقودة', environment: 'حديقة الحكايات', objective: 'ربط الأحداث ومقارنة تفاصيل النص',
    passage: [
      'On Monday, the school garden club planted rows of bean seeds and labeled each row with a wooden stick.',
      'While the others planted, their teacher sketched the beds in her notebook and wrote the row names beside the drawing.',
      'On Wednesday, heavy rain flooded the path beside the beds.',
      'On Friday, the club found the labels floating in a puddle and the rows impossible to tell apart.',
      '‘The sticks must have floated back to their rows,’ said Omar.',
      'Their teacher smiled and opened her notebook. ‘Good thing I sketched the beds on Monday,’ she said.',
    ],
    question: 'Why could the club still identify the rows on Friday? Explain the connection between Monday and Friday.',
    expectedInterpretation: [['notebook', 'journal', 'notes', 'record', 'دفتر', 'كراسة', 'مفكرة', 'سجل'], ['sketch', 'draw', 'drawing', 'diagram', 'map', 'plan', 'layout', 'رسم', 'رسمت', 'رسمة', 'مخطط', 'خريطة', 'تخطيط']], requiredEvidence: 2,
    evidenceIds: ['“On Monday, the school garden club planted rows of bean seeds and labeled each row with a wooden stick.”', '“While the others planted, their teacher sketched the beds in her notebook and wrote the row names beside the drawing.”', '“On Wednesday, heavy rain flooded the path beside the beds.”', '“On Friday, the club found the labels floating in a puddle and the rows impossible to tell apart.”', '“‘The sticks must have floated back to their rows,’ said Omar.”', '“Their teacher smiled and opened her notebook. ‘Good thing I sketched the beds on Monday,’ she said.”'],
    relevantEvidenceIds: ['“While the others planted, their teacher sketched the beds in her notebook and wrote the row names beside the drawing.”', '“Their teacher smiled and opened her notebook. ‘Good thing I sketched the beds on Monday,’ she said.”'],
    expectedExtraInterpretation: [['label', 'stick', 'marker', 'tag', 'ملصق', 'علامة', 'عصا', 'وتد'], ['puddle', 'float', 'impossible', 'water', 'wash away', 'drift', 'cannot tell apart', 'بركة', 'ماء', 'طاف', 'عائم', 'انجرف', 'اختلط']],
    explanationPrompt: 'Complete the frame: I infer that the rows could be identified because the text says “___” and “___”. Together, these details suggest that ___.',
    extraPrompt: 'Which detail contradicts Omar’s idea that the sticks floated back to their rows?',
    correctFeedback: 'سجّل الرسم في الدفتر يوم الاثنين مواقع الأحواض وأسماء الصفوف؛ لذلك أمكن الرجوع إليه يوم الجمعة بعدما وُجدت الملصقات في البركة. واقتراح عمر يناقض بقاء الملصقات في غير أماكنها.',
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
    evidenceIds: ['“The old bridge was rickety: its boards bent under every step, and it creaked whenever the wind passed.”', '“‘Walk slowly,’ said the guide.”', '“‘This bridge has carried people for fifty years, but it complains about every one of them.’”'],
    relevantEvidenceIds: ['“The old bridge was rickety: its boards bent under every step, and it creaked whenever the wind passed.”', '“‘Walk slowly,’ said the guide.”'],
    explanationPrompt: 'Complete the frame: I infer that “rickety” means ___ because the text says “___” and “___”. Together, these details suggest that ___.',
    correctFeedback: 'انحناء ألواح الجسر وتحذير المرشد يشيران إلى جسر ضعيف وغير ثابت. قد يوحي صريره بأنه صاخب، لكن الصوت وحده لا يفسر خطورة عبوره.',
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
    expectedInterpretation: [['read', 'reader', 'reading', 'book', 'قراءة', 'قارئ', 'قارئة', 'كتاب', 'كتابه', 'يقرأ', 'كتب'], ['focus', 'engage', 'concentrat', 'attentive', 'absorbed', 'immersed', 'تركيز', 'يركز', 'مركز', 'منتبه', 'منهمك', 'مستغرق', 'مهتم', 'شغوف']], requiredEvidence: 3,
    evidenceIds: ['“When the reading room lights flickered, Samir did not look up from his book.”', '“He had chosen the chair nearest the window, where the afternoon light fell across the page.”', '“Earlier, he had moved twice: first away from a group that was whispering, then away from the door, where students kept passing.”', '“On his desk lay three bookmarks, each in a different book, and a notebook filled with questions in the margins.”', '“When the bell rang, he sighed, marked his page, and whispered, ‘One more chapter would have answered everything.’”'],
    relevantEvidenceIds: ['“When the reading room lights flickered, Samir did not look up from his book.”', '“Earlier, he had moved twice: first away from a group that was whispering, then away from the door, where students kept passing.”', '“On his desk lay three bookmarks, each in a different book, and a notebook filled with questions in the margins.”', '“When the bell rang, he sighed, marked his page, and whispered, ‘One more chapter would have answered everything.’”'],
    expectedExtraInterpretation: [['notebook', 'bookmark', 'chapter', 'question', 'margin', 'دفتر', 'علامة', 'فصل', 'سؤال', 'هامش'], ['read', 'book', 'question', 'engage', 'focus', 'study', 'قراءة', 'يقرأ', 'كتاب', 'سؤال', 'تركيز', 'اهتمام']],
    explanationPrompt: 'Complete the frame: I infer that Samir is ___ because the text says “___”, “___”, and “___”. Together, these details suggest that ___.',
    extraPrompt: 'A classmate says Samir is simply avoiding other students. Use one clue to explain why that inference is incomplete.',
    correctFeedback: 'المقعد الهادئ جزء من الصورة فقط. أسئلة سامير في الهوامش، وعلاماته في عدة كتب، ورغبته في قراءة فصل آخر، كلها تُظهر أنه يحمي وقت قراءته، لا أنه يتجنب الآخرين فحسب.',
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
