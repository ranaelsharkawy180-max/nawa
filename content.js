/* NAWA | نواة — content layer
   All Arabic copy, the seven discovery modules, and the option sets
   the dashboard and report read from. No scores, no classifications. */
(function (global) {
  'use strict';

  var brand = {
    ar: 'نَواة',
    en: 'NAWA',
    full: 'NAWA | نَواة',
    tagline: 'اعرف نفسك. اكتشف إمكانياتك. اصنع اتجاهك.',
    taglineEn: 'Understand Yourself. Discover Your Potential. Build Your Direction.',
    reportName: 'خريطتك الداخلية',
    reportNameEn: 'MY INNER MAP',
    journeyName: 'The NAWA Journey',
    partnerName: 'NAWA Reflection Partner',
    statement: 'مش لازم تكون عارف كل الإجابات من البداية. المهم تبدأ تفهم نفسك.'
  };

  /* ---------- option sets (shared between modules, dashboard, report) ---------- */

  var values = [
    { id: 'family', ar: 'العيلة' },
    { id: 'freedom', ar: 'الحرية' },
    { id: 'security', ar: 'الأمان' },
    { id: 'achievement', ar: 'الإنجاز' },
    { id: 'learning', ar: 'التعلّم' },
    { id: 'helping', ar: 'مساعدة الناس' },
    { id: 'money', ar: 'الاستقلال المادي' },
    { id: 'creation', ar: 'الإبداع' },
    { id: 'relationships', ar: 'العلاقات الحقيقية' },
    { id: 'impact', ar: 'الأثر في المجتمع' },
    { id: 'calm', ar: 'الهدوء النفسي' },
    { id: 'honesty', ar: 'الصدق' }
  ];

  var strengths = [
    { id: 'listening', ar: 'الاستماع للناس' },
    { id: 'organising', ar: 'ترتيب وتنظيم' },
    { id: 'explaining', ar: 'الشرح والتبسيط' },
    { id: 'writing', ar: 'الكتابة' },
    { id: 'ideation', ar: 'ابتكار أفكار جديدة' },
    { id: 'pressure', ar: 'الشغل تحت ضغط' },
    { id: 'empathy', ar: 'التعاطف' },
    { id: 'leading', ar: 'قيادة مجموعة' },
    { id: 'analysis', ar: 'التحليل وحل المشاكل' },
    { id: 'making', ar: 'التنفيذ باليد' },
    { id: 'connecting', ar: 'بناء العلاقات' },
    { id: 'fastlearning', ar: 'التعلّم السريع' }
  ];

  var interests = [
    { id: 'design', ar: 'تصميم' },
    { id: 'writing', ar: 'كتابة ومحتوى' },
    { id: 'tech', ar: 'تكنولوجيا وبرمجة' },
    { id: 'health', ar: 'صحة وطب' },
    { id: 'business', ar: 'أعمال وريادة' },
    { id: 'teaching', ar: 'تعليم وشرح' },
    { id: 'visual', ar: 'فنون بصرية' },
    { id: 'music', ar: 'موسيقى وصوت' },
    { id: 'sport', ar: 'رياضة وحركة' },
    { id: 'travel', ar: 'سفر وثقافات' },
    { id: 'community', ar: 'عمل مجتمعي وتطوع' },
    { id: 'research', ar: 'أبحاث وتحليل' }
  ];

  var directions = [
    { id: 'company', ar: 'شغل في شركة أو مؤسسة' },
    { id: 'freelance', ar: 'شغل حر أو مشروع خاص' },
    { id: 'study', ar: 'دراسة أو تخصص جديد' },
    { id: 'abroad', ar: 'سفر أو دراسة برة' },
    { id: 'field', ar: 'شغل مرتبط بمجال دراستي' },
    { id: 'social', ar: 'عمل مجتمعي أو تطوعي' },
    { id: 'unknown', ar: 'مش عارف لسه' }
  ];

  var skills = [
    { id: 'discipline', ar: 'التنظيم والالتزام' },
    { id: 'communication', ar: 'التواصل والكلام' },
    { id: 'technical', ar: 'مهارة تقنية' },
    { id: 'writing', ar: 'الكتابة' },
    { id: 'leadership', ar: 'القيادة' },
    { id: 'time', ar: 'إدارة الوقت' },
    { id: 'selflearning', ar: 'البحث والتعلّم الذاتي' },
    { id: 'confidence', ar: 'الثقة في النفس' }
  ];

  var obstacles = [
    { id: 'time', ar: 'مفيش وقت' },
    { id: 'fear', ar: 'الخوف من الفشل' },
    { id: 'start', ar: 'مش عارف أبدأ منين' },
    { id: 'followthrough', ar: 'ببدأ ومكملش' },
    { id: 'money', ar: 'مفيش فلوس' },
    { id: 'support', ar: 'مفيش تشجيع' },
    { id: 'scatter', ar: 'التشتت' }
  ];

  /* ---------- onboarding ---------- */

  var onboarding = {
    eyebrow: 'قبل ما نبدأ',
    title: 'خلّينا نعرف إنت جاي من فين',
    lead: 'تلات أسئلة بس، ومفيش إجابة غلط. اختار اللي قريب منك، وتقدر تختار أكتر من حاجة.',
    questions: [
      {
        id: 'reason',
        prompt: 'إيه السبب الأساسي اللي خلاك تبدأ الرحلة؟',
        hint: 'اختار لحد ٣',
        type: 'multi',
        max: 3,
        options: [
          { id: 'lost', ar: 'حاسس إني تايه' },
          { id: 'choose', ar: 'محتاج أختار طريق' },
          { id: 'understand', ar: 'عايز أفهم نفسي أكتر' },
          { id: 'changed', ar: 'حياتي اتغيرت ومحتاج أرتّبها' },
          { id: 'pushed', ar: 'حد شجعني أبدأ' },
          { id: 'something', ar: 'عايز أشتغل على حاجة ومش عارف هي إيه' }
        ]
      },
      {
        id: 'understand',
        prompt: 'إيه أكتر حاجة محتاج تفهمها عن نفسك؟',
        hint: 'اختار لحد ٣',
        type: 'multi',
        max: 3,
        options: [
          { id: 'values', ar: 'قيمي: إيه اللي يهمني فعلًا' },
          { id: 'strengths', ar: 'نقاط قوتي' },
          { id: 'interests', ar: 'اهتماماتي' },
          { id: 'patterns', ar: 'أنماطي: ليه بتصرف بالطريقة دي' },
          { id: 'direction', ar: 'اتجاهي' },
          { id: 'blocks', ar: 'إيه اللي بيمنعني' }
        ]
      },
      {
        id: 'stage',
        prompt: 'إيه المرحلة اللي بتمر بيها حاليًا؟',
        hint: 'اختار لحد ٢',
        type: 'multi',
        max: 2,
        options: [
          { id: 'student', ar: 'طالب/ة' },
          { id: 'graduate', ar: 'حديث التخرج' },
          { id: 'working', ar: 'بشتغل وعايز أغيّر' },
          { id: 'between', ar: 'بين مرحلتين' },
          { id: 'started', ar: 'بدأت حاجة جديدة' },
          { id: 'unnamed', ar: 'مش عارف أسمّيها' }
        ]
      }
    ]
  };

  /* ---------- the seven discovery modules ---------- */

  var modules = [
    {
      id: 'know-yourself',
      num: '١',
      ar: 'اعرف نفسك',
      en: 'Know Yourself',
      art: 'seed',
      objective: 'إنك تشوف نفسك من غير أحكام، وتسمّي اللي إنت فيه دلوقتي.',
      intro: [
        'أول خطوة مش إنك تلاقي إجابة، أول خطوة إنك تعرف إنت واقف فين. الموديول ده مش اختبار، هو مساحة تكتب فيها اللي إنت عارفه عن نفسك أصلًا.',
        'هنسألك أسئلة مفتوحة شوية. خد وقتك، ومفيش إجابة صح.'
      ],
      questions: [
        {
          id: 'k1',
          type: 'open',
          prompt: 'لو حد سألك «حكّيلي عن نفسك» في تلات جمل، هتقول إيه؟',
          hint: 'اكتب زي ما بتحكي، مش زي ما بتتكتب في السيرة الذاتية.',
          placeholder: 'أنا حد…'
        },
        {
          id: 'k2',
          type: 'multi',
          prompt: 'إيه أقرب وصف للي إنت فيه دلوقتي؟',
          hint: 'اختار لحد ٣',
          max: 3,
          options: [
            { id: 'many', ar: 'عندي أفكار كتير ومش عارف أرتّبها' },
            { id: 'knowhow', ar: 'عارف اللي عايزه، بس مش عارف أبدأ' },
            { id: 'wrongroad', ar: 'ماشي في طريق مش متأكد إنه طريقي' },
            { id: 'tired', ar: 'تعبان ومحتاج أفهم نفسي قبل أي حاجة' },
            { id: 'excited', ar: 'متحمس وعايز أتحرك بسرعة' },
            { id: 'more', ar: 'مرتاح، بس حاسس إن فيه أكتر من كده' }
          ]
        },
        {
          id: 'k3',
          type: 'rating',
          prompt: 'قد إيه حاسس إنك فاهم نفسك دلوقتي؟',
          hint: 'ده تقييمك لنفسك، مش درجة.',
          low: 'مش فاهم نفسي خالص',
          high: 'فاهم نفسي جدًا'
        },
        {
          id: 'k4',
          type: 'single',
          prompt: 'صحيت الصبح وملقيتش عندك أي التزامات النهاردة. أول حاجة هتعملها إيه؟',
          options: [
            { id: 'plan', ar: 'أرتّب يومي وأعمل قائمة' },
            { id: 'people', ar: 'أخرج أقابل ناس' },
            { id: 'delayed', ar: 'أعمل حاجة كنت مؤجلها' },
            { id: 'alone', ar: 'أقعد مع نفسي وأفكر' },
            { id: 'new', ar: 'أعمل حاجة جديدة ماجربتهاش قبل كده' }
          ]
        },
        {
          id: 'k5',
          type: 'open',
          prompt: 'إيه الحاجة اللي الناس بتلاحظها فيك وإنت مش شايفها في نفسك؟',
          placeholder: 'بيقولوا عليا إني…'
        }
      ],
      closing: 'خلصت أول خطوة. اللي كتبته ده مرجعك، هنرجع له في خريطتك.'
    },

    {
      id: 'values',
      num: '٢',
      ar: 'اكتشف قيمك',
      en: 'Your Values',
      art: 'rings',
      objective: 'تعرّف الحاجات اللي بتوجّه قراراتك، حتى لما مش بتاخد بالك.',
      intro: [
        'قيمك مش الحاجات اللي بتقولها في المقابلات، هي الحاجات اللي بتختار بيها لما محدش شايفك.',
        'في الموديول ده هتختار، وترتّب، وتشوف إيه اللي بياخد الأولوية عندك فعلًا.'
      ],
      questions: [
        {
          id: 'v1',
          type: 'multi',
          prompt: 'اختار لحد ٥ حاجات بتهمك بجد، مش بس بتقولها.',
          hint: 'اختار من ١ لـ ٥',
          max: 5,
          options: values
        },
        {
          id: 'v2',
          type: 'rank',
          prompt: 'رتّب اللي اخترته من الأهم عندك.',
          hint: 'استخدم الأسهم علشان تغيّر الترتيب.',
          fromQuestion: 'v1'
        },
        {
          id: 'v3',
          type: 'single',
          prompt: 'جالك عرض شغل بفلوس أكتر، بس هياخد منك الوقت اللي بتقضيه في حاجة بتحبها. تعمل إيه؟',
          options: [
            { id: 'accept', ar: 'أوافق على طول، الفلوس هتحل حاجات كتير' },
            { id: 'negotiate', ar: 'أفاوض على الوقت' },
            { id: 'refuse', ar: 'أرفض، الوقت أهم' },
            { id: 'think', ar: 'أفكر وأشوف البدائل الأول' }
          ]
        },
        {
          id: 'v4',
          type: 'open',
          prompt: 'امتى آخر مرة حسيت إنك عملت حاجة صح، حتى لو محدش شافها؟',
          placeholder: 'افتكر الموقف…'
        }
      ],
      closing: 'بقى عندك ترتيب واضح. ده مش حكم نهائي، ده صورة اللحظة دي.'
    },

    {
      id: 'strengths',
      num: '٣',
      ar: 'اكتشف نقاط قوتك',
      en: 'Your Strengths',
      art: 'spark',
      objective: 'تسمّي الحاجات اللي بتعملها كويس، من غير تواضع ولا مبالغة.',
      intro: [
        'ناس كتير بتعرف عيوبها بالتفصيل، وصعب عليها تسمّي حاجة واحدة بتعملها كويس. الموديول ده بيعمل العكس.',
        'مش هنقيس قوتك، إنت اللي هتسمّيها وتشوف أمثلتها من حياتك.'
      ],
      questions: [
        {
          id: 's1',
          type: 'multi',
          prompt: 'إيه الحاجات اللي بتلاقي نفسك فيها أحسن من غيرك؟',
          hint: 'اختار لحد ٥',
          max: 5,
          options: strengths
        },
        {
          id: 's2',
          type: 'rating',
          prompt: 'قد إيه واثق إن اللي اخترته ده قوة حقيقية، مش مجرد حاجة بتحبها؟',
          low: 'مش متأكد',
          high: 'واثق جدًا'
        },
        {
          id: 's3',
          type: 'open',
          prompt: 'حد قالك إيه مرة إنك شاطر فيه وإنت مش واخد بالك؟',
          placeholder: 'قالولي إني…'
        },
        {
          id: 's4',
          type: 'single',
          prompt: 'مشروع محتاج يتعمل في يومين ومفيش حد مسؤول. إنت هتعمل إيه؟',
          options: [
            { id: 'lead', ar: 'أمسك الخطة وأوزّع المهام' },
            { id: 'part', ar: 'أشتغل على الجزء اللي بعرفه وأسيب الباقي' },
            { id: 'gather', ar: 'أجمّع الناس وأخلي كل واحد ياخد اللي يحبه' },
            { id: 'alone', ar: 'أبدأ لوحدي وأخلّص' },
            { id: 'wait', ar: 'أستنى حد تاني يبدأ' }
          ]
        }
      ],
      closing: 'اللي اخترته ده مش رأي فيك، ده وصف لحاجة إنت عملتها قبل كده.'
    },

    {
      id: 'interests',
      num: '٤',
      ar: 'افهم اهتماماتك',
      en: 'Your Interests',
      art: 'branch',
      objective: 'تفرّق بين اللي بتحبه فعلًا واللي بتعمله لأن حد قال إنه مفيد.',
      intro: [
        'الاهتمام الحقيقي هو اللي بتعمله وإنت مش مضطر. مش اللي بتبان بيه حلو قدام الناس.',
        'هنسألك عن اللي بيشدك، وعن اللي بيمنعك تجربه.'
      ],
      questions: [
        {
          id: 'i1',
          type: 'multi',
          prompt: 'إيه المجالات اللي بتشدك؟',
          hint: 'اختار لحد ٦',
          max: 6,
          options: interests
        },
        {
          id: 'i2',
          type: 'single',
          prompt: 'لما بيكون عندك وقت فاضي ومش مضطر تعمل حاجة، بتعمل إيه؟',
          options: [
            { id: 'learn', ar: 'أقرأ أو أتفرج على حاجة بتعلمني' },
            { id: 'make', ar: 'أعمل حاجة بإيدي' },
            { id: 'talk', ar: 'أتكلم مع ناس' },
            { id: 'move', ar: 'أخرج وأتحرك' },
            { id: 'organise', ar: 'أرتّب وأخطط' },
            { id: 'rest', ar: 'أرتاح ومش بعمل حاجة' }
          ]
        },
        {
          id: 'i3',
          type: 'open',
          prompt: 'إيه الموضوع اللي بتقرأ عنه أو تتفرج عليه وتنسى الوقت؟',
          placeholder: 'بلاقي نفسي بقرأ عن…'
        },
        {
          id: 'i4',
          type: 'multi',
          prompt: 'إيه اللي بيمنعك تجرب حاجة من دول بجد؟',
          hint: 'اختار لحد ٣',
          max: 3,
          options: [
            { id: 'time', ar: 'الوقت' },
            { id: 'money', ar: 'الفلوس' },
            { id: 'start', ar: 'مش عارف أبدأ منين' },
            { id: 'fear', ar: 'خوف إني مش هعرف' },
            { id: 'support', ar: 'مفيش حد بيشجعني' },
            { id: 'nothing', ar: 'مفيش حاجة بتمنعني' }
          ]
        }
      ],
      closing: 'بقيت شايف الفرق بين الاهتمام والانطباع. الفرق ده هو اللي بيوفر وقتك.'
    },

    {
      id: 'patterns',
      num: '٥',
      ar: 'افهم أنماطك',
      en: 'How You Operate',
      art: 'weave',
      objective: 'تشوف الطريقة اللي بتشتغل بيها في العادي، مش الطريقة اللي تتمنى تشتغل بيها.',
      intro: [
        'الأنماط مش عيوب، هي طرق بتعمل بيها الحاجات بشكل متكرر. لما تشوفها، تقدر تختار تكمّل بيها أو تغيّرها.',
        'الأسئلة هنا عن مواقف حقيقية، جاوب باللي بتعمله فعلًا.'
      ],
      questions: [
        {
          id: 'p1',
          type: 'multi',
          prompt: 'بتاخد قراراتك الكبيرة إزاي؟',
          hint: 'اختار لحد ٢',
          max: 2,
          options: [
            { id: 'research', ar: 'بفكر كتير وبجمع معلومات' },
            { id: 'consult', ar: 'بستشير ناس بثق فيهم' },
            { id: 'feel', ar: 'بحس وبعدين أبرر' },
            { id: 'try', ar: 'بجرّب وأشوف' },
            { id: 'delay', ar: 'بأجّل لحد ما القرار يتاخد لوحده' }
          ]
        },
        {
          id: 'p2',
          type: 'scalegroup',
          prompt: 'قد إيه الجُمل دي قريبة منك؟',
          hint: '١ = مش قريبة مني، ٥ = قريبة جدًا',
          statements: [
            { id: 'plan', ar: 'بفضّل أخطط قبل ما أتحرك' },
            { id: 'startfirst', ar: 'ببدأ وبعدين أظبط التفاصيل في الطريق' },
            { id: 'alone', ar: 'بحتاج وقت لوحدي علشان أرتّب أفكاري' },
            { id: 'compare', ar: 'بقارن نفسي باللي حواليا' }
          ]
        },
        {
          id: 'p3',
          type: 'single',
          prompt: 'خطة عملتها فشلت. أول حاجة بتعملها إيه؟',
          options: [
            { id: 'analyse', ar: 'أحلل إيه اللي حصل' },
            { id: 'retry', ar: 'أحاول تاني بسرعة' },
            { id: 'pause', ar: 'أسيبها فترة وأرجع لها' },
            { id: 'talk', ar: 'أتكلم مع حد عنها' },
            { id: 'close', ar: 'أحس إني فشلت وأقفل الموضوع' }
          ]
        },
        {
          id: 'p4',
          type: 'open',
          prompt: 'إيه الحاجة اللي بتلاحظ إنك بتعملها بنفس الطريقة كل مرة؟',
          placeholder: 'كل مرة بلاقي نفسي…'
        }
      ],
      closing: 'بقيت شايف نمط واحد على الأقل. النمط اللي بتشوفه بيبقى اختيار، مش قدر.'
    },

    {
      id: 'directions',
      num: '٦',
      ar: 'اكتشف اتجاهك',
      en: 'Your Directions',
      art: 'compass',
      objective: 'تشوف الاتجاهات اللي بتفكر فيها بوضوح، من غير ما تحسم حاجة دلوقتي.',
      intro: [
        'مش مطلوب منك تختار دلوقتي. المطلوب إنك تشوف الاتجاهات اللي في دماغك مكتوبة قدامك.',
        'لما الاتجاهات تبان، الاختيار بيبقى أسهل بكتير.'
      ],
      questions: [
        {
          id: 'd1',
          type: 'multi',
          prompt: 'إيه الاتجاهات اللي بتفكر فيها دلوقتي؟',
          hint: 'اختار لحد ٣',
          max: 3,
          options: directions
        },
        {
          id: 'd2',
          type: 'rank',
          prompt: 'رتّبهم حسب اللي بيحمّسك أكتر.',
          hint: 'استخدم الأسهم علشان تغيّر الترتيب.',
          fromQuestion: 'd1'
        },
        {
          id: 'd3',
          type: 'open',
          prompt: 'لو معاك ٦ شهور ومسموح تجرب أي حاجة من غير ما حد يحاسبك، هتعمل إيه؟',
          placeholder: 'هجرب…'
        },
        {
          id: 'd4',
          type: 'open',
          prompt: 'إيه الحاجة اللي لو عملتها السنة الجاي هتحس إن السنة دي كانت تستاهل؟',
          placeholder: 'لو عملت…'
        }
      ],
      closing: 'بقى عندك قائمة اتجاهات مرتّبة. ده مش قرار، ده خريطة أولية.'
    },

    {
      id: 'path',
      num: '٧',
      ar: 'ارسم طريقك',
      en: 'Your Path',
      art: 'path',
      objective: 'تحوّل اللي فهمته عن نفسك لخطوة واحدة تقدر تبدأ بيها بكرة.',
      intro: [
        'آخر موديول هو اللي بيحوّل الكلام لفعل. هدف واحد، ٣٠ يوم، وخطوة صغيرة تبدأ بيها بكرة.',
        'اللي هتكتبه هنا هيتحوّل لخطة قابلة للتعديل في صفحة «خطة الـ٣٠ يوم».'
      ],
      questions: [
        {
          id: 'g1',
          type: 'open',
          prompt: 'إيه الهدف الواحد اللي عايز تشتغل عليه في الـ٣٠ يوم الجاية؟',
          hint: 'حاجة صغيرة تقدر تقيسها، مش حاجة كبيرة.',
          placeholder: 'هدفي إني…'
        },
        {
          id: 'g2',
          type: 'multi',
          prompt: 'إيه المهارات اللي محتاج تطوّرها علشان الهدف ده؟',
          hint: 'اختار لحد ٤',
          max: 4,
          options: skills
        },
        {
          id: 'g3',
          type: 'multi',
          prompt: 'إيه أكتر حاجة ممكن توقفك؟',
          hint: 'اختار لحد ٣',
          max: 3,
          options: obstacles
        },
        {
          id: 'g4',
          type: 'open',
          prompt: 'أصغر خطوة تقدر تعملها بكرة، في أقل من ٢٠ دقيقة؟',
          placeholder: 'بكرة هعمل…'
        },
        {
          id: 'g5',
          type: 'rating',
          prompt: 'قد إيه إنت جاهز تبدأ؟',
          low: 'مش جاهز',
          high: 'جاهز أبدأ'
        }
      ],
      closing: 'خلصت الرحلة. بقى عندك خريطة، وبقى عندك خطة. الباقي خطوة صغيرة كل يوم.'
    }
  ];

  /* ---------- report section shells ---------- */

  var reportSections = [
    { id: 'who', ar: 'مين إنت', en: 'Who You Are', moduleId: 'know-yourself' },
    { id: 'matters', ar: 'إيه اللي يهمك', en: 'What Matters to You', moduleId: 'values' },
    { id: 'bring', ar: 'إيه اللي بتقدمه', en: 'What You Bring', moduleId: 'strengths' },
    { id: 'interests', ar: 'إيه اللي بيشدك', en: 'What Interests You', moduleId: 'interests' },
    { id: 'operate', ar: 'إزاي بتشتغل', en: 'How You Operate', moduleId: 'patterns' },
    { id: 'go', ar: 'فين ممكن تروح', en: 'Where You Could Go', moduleId: 'directions' },
    { id: 'next', ar: 'فصلك الجاي', en: 'Your Next Chapter', moduleId: 'path' }
  ];

  var howItWorks = [
    {
      n: '١',
      ar: 'ابدأ بثلاث أسئلة قصيرة',
      body: 'قبل الرحلة بنسألك إنت جاي من فين، علشان الرحلة تبقى ليها سياق.'
    },
    {
      n: '٢',
      ar: 'امشي في سبع موديولات',
      body: 'سؤال واحد في كل شاشة، بأنواع إجابات مختلفة: كتابة، اختيار، ترتيب، تقييم، ومواقف.'
    },
    {
      n: '٣',
      ar: 'شوف لوحة رحلتك',
      body: 'بتشوف إيه اللي خلّصته، وإيه اللي فاضل، وإيه اللي إجاباتك بتقوله فعلًا.'
    },
    {
      n: '٤',
      ar: 'خد خريطتك وخطتك',
      body: 'خريطة داخلية بسبع أقسام تتعدّل وتتصدّر PDF، وخطة ٣٠ يوم قابلة للتعديل.'
    }
  ];

  var honestyNotes = [
    'النسخة دي شغالة بالكامل على جهازك: كل إجابة بتتسجل في المتصفح اللي إنت فاتح منه الموقع، وبترجع لها لما تفتحه تاني من نفس الجهاز.',
    'الحساب والمزامنة بين الأجهزة (Supabase) لسه مش متوصلين. مش بنقول إن فيه حساب، ومفيش بيانات بتطلع من جهازك.',
    'مفيش هنا أي درجات أو تصنيفات نفسية. اللي بتشوفه هو إجاباتك مرتبة، ونسبة اكتمال بتوضّح قد إيه البيانات مكتملة، مش قد إيه إنت شخص معيّن.',
    'المساعد الذكي (NAWA Reflection Partner) لسه مش مبني، وصفحته بتقول ده بصراحة.'
  ];

  var NAWA = {
    brand: brand,
    values: values,
    strengths: strengths,
    interests: interests,
    directions: directions,
    skills: skills,
    obstacles: obstacles,
    onboarding: onboarding,
    modules: modules,
    reportSections: reportSections,
    howItWorks: howItWorks,
    honestyNotes: honestyNotes
  };

  global.NAWA = NAWA;
  if (typeof module !== 'undefined' && module.exports) module.exports = NAWA;
})(typeof window !== 'undefined' ? window : globalThis);
