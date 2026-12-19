/* NAWA | نواة — plan generator
   A deterministic, rule-based 30-day plan built only from the answers the
   person already gave in the seven stations. No AI, no server, no scoring.
   Every week says which answer it came from. When an answer a rule needs is
   missing, the plan lists it as missing instead of inventing it. */
(function (global) {
  'use strict';

  var K = global.NAWA_CORE, C = global.NAWA;

  /* ------------------------------ inputs ------------------------------ */

  function ids(modId, qId) {
    var a = K.answerOf(modId, qId);
    return a && a.selected ? (Array.isArray(a.selected) ? a.selected : [a.selected]) : [];
  }
  function labels(list, idList) {
    return idList.map(function (id) { return K.labelFrom(list, id); });
  }
  function order(modId, qId) {
    var a = K.answerOf(modId, qId);
    return a && a.order ? a.order : [];
  }
  function rating(modId, qId) {
    var a = K.answerOf(modId, qId);
    return a && typeof a.value === 'number' ? a.value : null;
  }
  function scales(modId, qId) {
    var a = K.answerOf(modId, qId);
    return a && a.values ? a.values : {};
  }

  function readAnswers() {
    var obstacles = ids('path', 'g3');
    var skills = ids('path', 'g2');
    var valuesRanked = order('values', 'v2');
    var dirsRanked = order('directions', 'd2');
    var p1 = ids('patterns', 'p1');
    var p3 = ids('patterns', 'p3')[0] || null;
    var p2 = scales('patterns', 'p2');
    return {
      goal: K.textOf('path', 'g1'),
      step: K.textOf('path', 'g4'),
      obstacles: obstacles,
      obstacleLabels: labels(C.obstacles, obstacles),
      skills: skills,
      skillLabels: labels(C.skills, skills),
      readiness: rating('path', 'g5'),
      valuesRanked: valuesRanked,
      valueLabels: labels(C.values, valuesRanked),
      strengths: labels(C.strengths, ids('strengths', 's1')),
      interests: labels(C.interests, ids('interests', 'i1')),
      dirsRanked: dirsRanked,
      dirLabels: labels(C.directions, dirsRanked),
      decisionIds: p1,
      failure: p3,
      patternPlan: p2.plan || null,
      patternStart: p2.startfirst || null,
      patternAlone: p2.alone || null,
      patternCompare: p2.compare || null
    };
  }

  /* ---------------------------- rule tables ----------------------------
     Fixed order, fixed text. Same answers in, same plan out.            */

  var WEEK1 = {
    start: {
      focus: 'تحديد أول خطوة صغيرة',
      tasks: ['كتبت أول خطوة في جملة واحدة', 'عملتها في أقل من ٢٠ دقيقة', 'كتبت إيه اللي حصل بعدها'],
      why: 'لأنك اخترت «مش عارف أبدأ منين» في العقبات.'
    },
    scatter: {
      focus: 'حاجة واحدة في المرة',
      tasks: ['اخترت حاجة واحدة بس للشهر ده', 'قفلت المشتتات ٢٠ دقيقة كل يوم', 'كتبت: كملت ولا اتشتتت'],
      why: 'لأنك اخترت «التشتت» في العقبات.'
    },
    time: {
      focus: 'وقت ثابت كل يوم',
      tasks: ['حددت وقت ومكان ثابت للخطوة', 'عملت الخطوة ٣ أيام ورا بعض', 'راجعت: الوقت ده نفع ولا لأ'],
      why: 'لأنك اخترت «مفيش وقت» في العقبات.'
    },
    fear: {
      focus: 'تجربة صغيرة من غير التزام',
      tasks: ['جربت الخطوة مرة واحدة بس', 'كتبت إيه اللي خفت منه فعلا', 'جربت تاني بعدها'],
      why: 'لأنك اخترت «الخوف من الفشل» في العقبات.'
    },
    followthrough: {
      focus: 'التكرار قبل الحجم',
      tasks: ['كررت الخطوة ٣ مرات', 'صغرت الخطوة لو حسيت إنها تقلت', 'كتبت إيه اللي خلاك تكمل'],
      why: 'لأنك اخترت «ببدأ ومكملش» في العقبات.'
    },
    money: {
      focus: 'خطوة من غير فلوس',
      tasks: ['عملت نسخة من الخطوة مجانية', 'كتبت إيه اللي محتاج فلوس فعلا', 'جربت النسخة المجانية'],
      why: 'لأنك اخترت «مفيش فلوس» في العقبات.'
    },
    support: {
      focus: 'حد يشوف خطوتك',
      tasks: ['قولت لحد على الخطوة', 'شاركت معاه إيه اللي حصل', 'سألته سؤال واحد'],
      why: 'لأنك اخترت «مفيش تشجيع» في العقبات.'
    }
  };

  var WEEK3 = {
    start: {
      focus: 'تفكيك الخطوة',
      tasks: ['قسمت الخطوة لـ٣ أجزاء', 'عملت الجزء الأول بس', 'حددت الجزء اللي وقفت عنده']
    },
    followthrough: {
      focus: 'قاعدة «أقل نسخة»',
      tasks: ['حددت أقل نسخة من الخطوة', 'عملت أقل نسخة في يوم وحش', 'راجعت: أقل نسخة كفاية؟']
    },
    fear: {
      focus: 'تجربة منخفضة المخاطر',
      tasks: ['حددت أسوأ حاجة ممكن تحصل', 'جربت الخطوة مع حد تاني', 'كتبت إيه اللي حصل فعلا']
    },
    time: {
      focus: 'موعد في التقويم',
      tasks: ['حطيت الخطوة في التقويم', 'قللت زمن الخطوة لـ١٥ دقيقة', 'راجعت الأسبوع: اتعملت ولا لأ']
    },
    money: {
      focus: 'بدائل من غير فلوس',
      tasks: ['كتبت ٣ بدائل مجانية', 'جربت بديل واحد', 'قررت البديل اللي هتكمل بيه']
    },
    support: {
      focus: 'طلب مساعدة محددة',
      tasks: ['حددت إيه اللي محتاج مساعدة فيه بالظبط', 'طلبتها من حد واحد', 'كتبت الرد']
    },
    scatter: {
      focus: 'قائمة واحدة بس',
      tasks: ['كتبت كل حاجة في قائمة واحدة', 'اختارت منها حاجة واحدة للأسبوع', 'شلت الباقي من قدامك']
    }
  };

  var FAILURE_TASKS = {
    analyse: 'كتبت سبب واحد لللي حصل، من غير أحكام',
    retry: 'جربت تاني في نفس الأسبوع',
    pause: 'حددت يوم ترجع فيه للخطوة',
    talk: 'اتكلمت مع حد عن اللي حصل',
    close: 'كتبت إيه اللي اتعلمته، من غير ما تحكم على نفسك'
  };

  var FAILURE_WHY = {
    analyse: 'ولأنك قلت إنك بتحلل اللي حصل لما خطة تفشل.',
    retry: 'ولأنك قلت إنك بتحاول تاني بسرعة لما خطة تفشل.',
    pause: 'ولأنك قلت إنك بتسيبها فترة وترجع لها.',
    talk: 'ولأنك قلت إنك بتتكلم مع حد عنها.',
    close: 'ولأنك قلت إنك بتحس إنك فشلت وتقفل الموضوع، فالأسبوع ده بيفصل بين اللي حصل والحكم على نفسك.'
  };

  var DECISION_WHY = {
    research: 'وإنت بتجمع معلومات قبل القرار، فالأسبوع ده بيخليك تجرب بدل ما تجمع أكتر.',
    consult: 'وإنت بتستشير ناس بتثق فيهم، فحددت مين هتسأله بدل ما تسأل كتير.',
    feel: 'وإنت بتحس وبعدين تبرر، فالأسبوع ده بيخليك تكتب الإحساس قبل التبرير.',
    try: 'وإنت بتجرب وتشوف، فالأسبوع ده بيحول التجربة لخطوة مكتوبة.',
    delay: 'وإنت بتأجل لحد ما القرار يتاخد لوحده، فالأسبوع ده بيحدد موعد للقرار.'
  };

  /* ------------------------------ builder ------------------------------ */

  function taskList(prefix, items) {
    return items.map(function (label, i) {
      return { id: prefix + 't' + i, label: label, done: false };
    });
  }

  function pickWeek1(a) {
    for (var i = 0; i < a.obstacles.length; i++) {
      var rule = WEEK1[a.obstacles[i]];
      if (rule) return { focus: rule.focus, tasks: rule.tasks.slice(), why: rule.why };
    }
    if (a.step) {
      return {
        focus: 'تثبيت الخطوة اللي كتبتها',
        tasks: ['عملت الخطوة اللي كتبتها ٣ مرات', 'كتبت إيه اللي كان سهل فيها', 'كتبت إيه اللي كان صعب'],
        why: 'لأنك كتبت أصغر خطوة، ومحددتش عقبة معينة في المحطة السابعة.'
      };
    }
    return null;
  }

  function pickWeek2(a) {
    if (a.skillLabels.length) {
      var s = a.skillLabels[0];
      return {
        focus: 'ممارسة «' + s + '»',
        tasks: ['استخدمت «' + s + '» في حاجة صغيرة', 'جربتها في موقف حقيقي مش تدريب', 'كتبت إيه اللي اتحسن'],
        why: 'لأنك اخترت «' + s + '» من المهارات اللي عايز تطورها.'
      };
    }
    if (a.interests.length) {
      var it = a.interests[0];
      return {
        focus: 'تجربة في «' + it + '»',
        tasks: ['عملت حاجة صغيرة في «' + it + '»', 'خصصت لها ساعة واحدة', 'كتبت: عايز تكمل ولا لأ'],
        why: 'لأنك اخترت «' + it + '» من المجالات اللي بتشدك، ومحددتش مهارة معينة.'
      };
    }
    return null;
  }

  function pickWeek3(a) {
    var second = a.obstacles.length > 1 ? a.obstacles[1] : a.obstacles[0];
    var rule = second ? WEEK3[second] : null;
    var out = rule
      ? { focus: rule.focus, tasks: rule.tasks.slice(), why: 'لأن «' + K.labelFrom(C.obstacles, second) + '» من العقبات اللي اخترتها.' }
      : null;

    if (!out && a.decisionIds.length && DECISION_WHY[a.decisionIds[0]]) {
      out = {
        focus: 'قرار واحد الأسبوع ده',
        tasks: ['كتبت القرار في جملة واحدة', 'حددت آخر موعد للقرار', 'قررت، أو أجلت بموعد واضح'],
        why: DECISION_WHY[a.decisionIds[0]]
      };
    }
    if (!out) return null;

    /* pattern answers add to the week, they do not replace the obstacle rule */
    var extra = [];
    if (a.patternPlan !== null && a.patternPlan >= 4) extra.push('خططت الأسبوع قبل ما يبدأ');
    if (a.patternStart !== null && a.patternStart >= 4) extra.push('بدأت من غير خطة كاملة وظبطت في الطريق');
    if (a.patternAlone !== null && a.patternAlone >= 4) extra.push('حجزت وقت لوحدك ترتب أفكارك');
    if (a.patternCompare !== null && a.patternCompare >= 4) extra.push('لاحظت لما قارنت نفسك، وكتبت مع مين');
    if (a.failure && FAILURE_TASKS[a.failure]) extra.push(FAILURE_TASKS[a.failure]);

    if (extra.length) {
      out.tasks = out.tasks.concat(extra.slice(0, 2));
      if (a.failure && FAILURE_WHY[a.failure]) out.why += ' ' + FAILURE_WHY[a.failure];
    }
    return out;
  }

  function pickWeek4(a) {
    var tasks = ['راجعت الأربع أسابيع: إيه اللي اتعمل فعلا', 'قررت: تكمل، تغير، أو توقف', 'حددت الخطوة الجاية'];
    var why = [];
    var focus = 'مراجعة الشهر';

    if (a.readiness !== null && a.readiness <= 2) {
      focus = 'تصغير الخطة';
      tasks = ['شلت أي حاجة مش ضرورية من الخطة', 'اختارت أصغر خطوة واحدة', 'جربت الخطوة الصغيرة دي'];
      why.push('لأنك قيمت جاهزيتك ' + K.arNum(a.readiness) + ' من ٥، فالخطة بتصغر مش بتكبر.');
    } else if (a.readiness !== null && a.readiness >= 4) {
      focus = 'توسيع الخطوة';
      tasks = ['كبرت الخطوة شوية', 'كررتها ٣ مرات في الأسبوع', 'قررت الخطوة الجاية'];
      why.push('لأنك قيمت جاهزيتك ' + K.arNum(a.readiness) + ' من ٥.');
    } else if (a.readiness === null) {
      why.push('محددتش جاهزيتك في المحطة السابعة، فالمراجعة هنا عامة.');
    }

    if (a.valueLabels.length) {
      var v = a.valueLabels[0];
      tasks.push('راجعت: الخطوة دي بتسيب مساحة لـ«' + v + '»؟');
      why.push('لأن «' + v + '» أول قيمة في ترتيبك.');
    }
    if (a.dirLabels.length) {
      why.push('وأول اتجاه في ترتيبك هو «' + a.dirLabels[0] + '»، فالسؤال آخر الشهر: الخطوة دي قربتك منه ولا لأ؟');
    }
    return { focus: focus, tasks: tasks, why: why.join(' ') };
  }

  function missingFor(a) {
    var out = [];
    if (!a.goal) out.push({ what: 'الهدف الواحد', where: 'المحطة ٧، سؤال ١', href: '#/module/path' });
    if (!a.step) out.push({ what: 'أصغر خطوة لبكرة', where: 'المحطة ٧، سؤال ٤', href: '#/module/path' });
    if (!a.obstacles.length) out.push({ what: 'العقبات المتوقعة', where: 'المحطة ٧، سؤال ٣', href: '#/module/path' });
    if (!a.skills.length) out.push({ what: 'المهارات اللي هتشتغل عليها', where: 'المحطة ٧، سؤال ٢', href: '#/module/path' });
    if (a.readiness === null) out.push({ what: 'جاهزيتك للبداية', where: 'المحطة ٧، سؤال ٥', href: '#/module/path' });
    if (!a.valuesRanked.length) out.push({ what: 'ترتيب قيمك', where: 'المحطة ٢، سؤال ٢', href: '#/module/values' });
    return out;
  }

  function basisFor(a) {
    var out = [];
    if (a.goal) out.push('هدفك: ' + K.textOf('path', 'g1'));
    if (a.step) out.push('أصغر خطوة: ' + K.textOf('path', 'g4'));
    if (a.obstacleLabels.length) out.push('العقبات: ' + K.joinAr(a.obstacleLabels));
    if (a.skillLabels.length) out.push('المهارات: ' + K.joinAr(a.skillLabels));
    if (a.readiness !== null) out.push('جاهزيتك: ' + K.arNum(a.readiness) + ' من ٥');
    if (a.valueLabels.length) out.push('ترتيب قيمك: ' + a.valueLabels.slice(0, 3).join('، '));
    if (a.dirLabels.length) out.push('اتجاهاتك: ' + a.dirLabels.slice(0, 2).join('، '));
    return out;
  }

  function build(previous) {
    var a = readAnswers();
    var weeks = [];

    var w1 = pickWeek1(a);
    weeks.push(w1
      ? { n: 1, focus: w1.focus, why: w1.why, tasks: taskList('w0', w1.tasks) }
      : { n: 1, focus: '', why: '', tasks: [], gap: 'محتاج إجابة في المحطة ٧ علشان أقولك تبدأ منين.' });

    var w2 = pickWeek2(a);
    weeks.push(w2
      ? { n: 2, focus: w2.focus, why: w2.why, tasks: taskList('w1', w2.tasks) }
      : { n: 2, focus: '', why: '', tasks: [], gap: 'محتاج مهارة أو اهتمام في إجاباتك علشان الأسبوع ده يبقى من عندك.' });

    var w3 = pickWeek3(a);
    weeks.push(w3
      ? { n: 3, focus: w3.focus, why: w3.why, tasks: taskList('w2', w3.tasks) }
      : { n: 3, focus: '', why: '', tasks: [], gap: 'محتاج عقبة أو طريقة قرار في إجاباتك علشان الأسبوع ده يبقى من عندك.' });

    var w4 = pickWeek4(a);
    weeks.push({ n: 4, focus: w4.focus, why: w4.why, tasks: taskList('w3', w4.tasks) });

    weeks.forEach(function (w) {
      w.activities = '';
      w.reflection = '';
      w.tasks.forEach(function (t) { t.done = false; });
    });

    var plan = {
      version: 2,
      generatedAt: new Date().toISOString(),
      fingerprint: fingerprint(),
      goal: a.goal || '',
      step: a.step || '',
      skills: a.skillLabels.slice(),
      obstacles: a.obstacleLabels.slice(),
      missing: missingFor(a),
      basis: basisFor(a),
      weeks: weeks
    };
    return carryOver(plan, previous);
  }

  /* keep what the person already ticked or wrote, when the label is the same */
  function carryOver(plan, previous) {
    if (!previous || !previous.weeks) return plan;
    var doneLabels = {};
    var oldWeeks = previous.weeks || [];
    oldWeeks.forEach(function (w, wi) {
      (w.tasks || []).forEach(function (t) {
        if (t.done) doneLabels[w.n + '|' + t.label] = true;
      });
    });
    plan.weeks.forEach(function (w, wi) {
      w.tasks.forEach(function (t) {
        if (doneLabels[w.n + '|' + t.label]) t.done = true;
      });
      var old = oldWeeks[wi];
      if (old) {
        if (old.activities) w.activities = old.activities;
        if (old.reflection) w.reflection = old.reflection;
      }
    });
    if (!plan.goal && previous.goal) plan.goal = previous.goal;
    if (previous.goalEdited && previous.goal) plan.goal = previous.goal;
    if (previous.stepEdited && previous.step) plan.step = previous.step;
    return plan;
  }

  /* --------------------------- fingerprint ---------------------------
     A stable string of every answer the rules read. If it changes, the
     page offers to regenerate instead of overwriting edits silently.   */

  function fingerprint() {
    var a = readAnswers();
    var parts = [
      a.goal, a.step,
      a.obstacles.join('+'), a.skills.join('+'),
      a.readiness === null ? 'n' : a.readiness,
      a.valuesRanked.join('+'), a.dirsRanked.join('+'),
      a.decisionIds.join('+'), a.failure || '',
      a.patternPlan, a.patternStart, a.patternAlone, a.patternCompare,
      a.interests.join('+'), a.strengths.join('+')
    ].join('|');
    var h = 5381;
    for (var i = 0; i < parts.length; i++) {
      h = ((h * 33) ^ parts.charCodeAt(i)) >>> 0;
    }
    return h.toString(36);
  }

  global.NAWA_PLAN = { build: build, fingerprint: fingerprint, readAnswers: readAnswers };
})(window);
