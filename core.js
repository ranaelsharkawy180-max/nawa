/* NAWA | نواة — core: state, storage, helpers, shared UI, artwork */
(function (global) {
  'use strict';

  var C = global.NAWA;
  var KEY = 'nawa.v1';

  /* ============================ utilities ============================ */

  function el(tag, props) {
    var node = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k === 'html') node.innerHTML = v;
      else if (k === 'dataset') Object.keys(v).forEach(function (d) { node.dataset[d] = v[d]; });
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
      else if (v === true) node.setAttribute(k, '');
      else node.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) append(node, arguments[i]);
    return node;
  }

  function append(node, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) { child.forEach(function (c) { append(node, c); }); return; }
    if (child.nodeType) node.appendChild(child);
    else node.appendChild(document.createTextNode(String(child)));
  }

  function nowIso() { return new Date().toISOString(); }

  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms || 300);
    };
  }

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ============================ state ============================ */

  function blank() {
    return {
      v: 1,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      onboarding: {},
      onboardingDone: false,
      answers: {},
      cursors: {},
      reportNotes: {},
      plan: null,
      savedQuestions: []
    };
  }

  var state = read();

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      var parsed = JSON.parse(raw);
      var base = blank();
      Object.keys(base).forEach(function (k) {
        if (parsed[k] === undefined || parsed[k] === null) parsed[k] = base[k];
      });
      return parsed;
    } catch (e) {
      return blank();
    }
  }

  var Store = {
    get: function () { return state; },
    save: function () {
      state.updatedAt = nowIso();
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
        setStatus('saved');
      } catch (e) {
        setStatus('error');
      }
      return state;
    },
    reset: function () {
      state = blank();
      try { localStorage.removeItem(KEY); } catch (e) {}
      return state;
    },
    exportJson: function () {
      return JSON.stringify(state, null, 2);
    },
    storageWorks: function () {
      try {
        localStorage.setItem('nawa.test', '1');
        localStorage.removeItem('nawa.test');
        return true;
      } catch (e) { return false; }
    }
  };

  var statusNode = null;
  function setStatus(kind) {
    if (!statusNode) return;
    if (kind === 'saved') {
      statusNode.textContent = 'اتحفظ على جهازك';
      statusNode.dataset.state = 'saved';
    } else {
      statusNode.textContent = 'مش قادر أحفظ على الجهاز ده';
      statusNode.dataset.state = 'error';
    }
  }

  /* ============================ helpers ============================ */

  function moduleById(id) {
    for (var i = 0; i < C.modules.length; i++) if (C.modules[i].id === id) return C.modules[i];
    return null;
  }
  function moduleIndex(id) {
    for (var i = 0; i < C.modules.length; i++) if (C.modules[i].id === id) return i;
    return -1;
  }
  function answerOf(modId, qId) {
    var m = state.answers[modId];
    return m ? m[qId] : undefined;
  }
  function setAnswer(modId, qId, value) {
    if (!state.answers[modId]) state.answers[modId] = {};
    state.answers[modId][qId] = value;
    Store.save();
  }
  function clearAnswer(modId, qId) {
    if (state.answers[modId]) delete state.answers[modId][qId];
    Store.save();
  }

  function hasValue(q, ans) {
    if (!ans) return false;
    if (q.type === 'open') return typeof ans.text === 'string' && ans.text.trim().length > 0;
    if (q.type === 'multi') return Array.isArray(ans.selected) && ans.selected.length > 0;
    if (q.type === 'single') return !!ans.selected;
    if (q.type === 'rating') return typeof ans.value === 'number';
    if (q.type === 'scalegroup') {
      if (!ans.values) return false;
      return q.statements.every(function (s) { return typeof ans.values[s.id] === 'number'; });
    }
    if (q.type === 'rank') return Array.isArray(ans.order) && ans.order.length > 0;
    return false;
  }

  function isAnswered(q, ans) {
    if (!ans) return false;
    if (ans.unsure) return true;
    return hasValue(q, ans);
  }

  function moduleStats(mod) {
    var total = mod.questions.length, done = 0;
    mod.questions.forEach(function (q) {
      if (isAnswered(q, answerOf(mod.id, q.id))) done++;
    });
    return { total: total, done: done, complete: done === total, pct: total ? Math.round(done / total * 100) : 0 };
  }

  function allStats() {
    var total = 0, done = 0, completedModules = 0, startedModules = 0;
    C.modules.forEach(function (m) {
      var s = moduleStats(m);
      total += s.total; done += s.done;
      if (s.complete) completedModules++;
      else if (s.done > 0) startedModules++;
    });
    return {
      total: total,
      done: done,
      pct: total ? Math.round(done / total * 100) : 0,
      completedModules: completedModules,
      startedModules: startedModules,
      remainingModules: C.modules.length - completedModules
    };
  }

  function optionList(q) {
    if (q.options) return q.options;
    if (q.fromQuestion) {
      var modId = q._modId;
      var src = null;
      C.modules.forEach(function (m) {
        m.questions.forEach(function (qq) { if (qq.id === q.fromQuestion) src = qq; });
      });
      if (!src) return [];
      var ans = answerOf(modId, q.fromQuestion);
      var picked = ans && ans.selected ? ans.selected : [];
      var pool = src.options || [];
      return picked.map(function (id) {
        for (var i = 0; i < pool.length; i++) if (pool[i].id === id) return pool[i];
        return { id: id, ar: id };
      });
    }
    return [];
  }

  function labelFrom(list, id) {
    if (!list) return id;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].ar;
    return id;
  }

  function labelsOf(list, ids) {
    return (ids || []).map(function (id) { return labelFrom(list, id); });
  }

  function joinAr(items) {
    if (!items.length) return '';
    if (items.length === 1) return items[0];
    return items.slice(0, -1).join('، ') + ' و' + items[items.length - 1];
  }

  function arNum(n) {
    var d = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(n).replace(/\d/g, function (x) { return d[+x]; });
  }

  function textOf(modId, qId) {
    var ans = answerOf(modId, qId);
    return ans && typeof ans.text === 'string' ? ans.text.trim() : '';
  }

  /* ============================ artwork ============================ */

  function svg(inner, opts) {
    opts = opts || {};
    var vb = opts.vb || '240 240';
    if (vb.split(/\s+/).length === 2) vb = '0 0 ' + vb;
    return '<svg class="art' + (opts.cls ? ' ' + opts.cls : '') + '" viewBox="' + vb +
      '" role="presentation" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }

  var art = {
    mark: '<svg class="mark" viewBox="0 0 40 40" role="presentation" aria-hidden="true" focusable="false">' +
      '<circle cx="20" cy="20" r="5.2" fill="currentColor"/>' +
      '<circle cx="20" cy="20" r="11.5" fill="none" stroke="currentColor" stroke-width="1" opacity=".45"/>' +
      '<circle cx="20" cy="20" r="17.5" fill="none" stroke="currentColor" stroke-width=".9" opacity=".22" stroke-dasharray="2 5"/>' +
      '</svg>',

    /* hero: contour lines with a winding path and a seed at the centre */
    hero: svg(
      '<g fill="none" stroke="#33312F" stroke-width="1" opacity=".13">' +
        '<path d="M20 168C46 132 84 150 108 120 132 90 122 54 96 38"/>' +
        '<path d="M12 196C48 158 96 176 126 138 156 100 146 48 112 26"/>' +
        '<path d="M34 142C56 118 86 130 102 106 118 82 112 60 92 48"/>' +
        '<path d="M6 226C58 194 116 208 152 162 188 116 176 52 132 16"/>' +
      '</g>' +
      '<path d="M52 214C88 196 96 168 74 148 52 128 60 100 92 88 124 76 132 52 112 30" fill="none" stroke="#D7B8B2" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 9"/>' +
      '<circle cx="52" cy="214" r="4.5" fill="#D7B8B2"/>' +
      '<circle cx="112" cy="30" r="6" fill="#33312F"/>' +
      '<circle cx="112" cy="30" r="13" fill="none" stroke="#AAB5A0" stroke-width="1.6"/>' +
      '<circle cx="112" cy="30" r="21" fill="none" stroke="#AAB5A0" stroke-width="1" opacity=".45" stroke-dasharray="2 6"/>' +
      '<circle cx="92" cy="88" r="3" fill="#AAB5A0"/>' +
      '<circle cx="74" cy="148" r="3" fill="#AAB5A0"/>' +
      '<circle cx="196" cy="196" r="2" fill="#33312F" opacity=".35"/>' +
      '<circle cx="40" cy="64" r="2" fill="#33312F" opacity=".25"/>',
      { vb: '0 0 240 240', cls: 'art--hero' }),

    seed: svg(
      '<circle cx="120" cy="120" r="10" fill="#33312F"/>' +
      '<circle cx="120" cy="120" r="34" fill="none" stroke="#D7B8B2" stroke-width="1.8"/>' +
      '<circle cx="120" cy="120" r="58" fill="none" stroke="#AAB5A0" stroke-width="1.4" opacity=".8"/>' +
      '<circle cx="120" cy="120" r="82" fill="none" stroke="#33312F" stroke-width="1" opacity=".18" stroke-dasharray="2 7"/>' +
      '<path d="M120 38v14M120 188v14M38 120h14M188 120h14" stroke="#33312F" stroke-width="1.2" opacity=".3" stroke-linecap="round"/>'),

    rings: svg(
      '<circle cx="120" cy="120" r="66" fill="none" stroke="#33312F" stroke-width="1" opacity=".16"/>' +
      '<circle cx="132" cy="112" r="52" fill="none" stroke="#D7B8B2" stroke-width="1.8"/>' +
      '<circle cx="108" cy="130" r="40" fill="none" stroke="#AAB5A0" stroke-width="1.6"/>' +
      '<circle cx="122" cy="120" r="24" fill="none" stroke="#33312F" stroke-width="1.2" opacity=".55"/>' +
      '<circle cx="122" cy="120" r="7" fill="#33312F"/>'),

    spark: svg(
      '<g stroke="#33312F" stroke-width="1.4" stroke-linecap="round" opacity=".55">' +
        '<path d="M120 44v34M120 162v34M44 120h34M162 120h34"/>' +
      '</g>' +
      '<g stroke="#D7B8B2" stroke-width="1.6" stroke-linecap="round">' +
        '<path d="M66 66l22 22M152 152l22 22M174 66l-22 22M88 152l-22 22"/>' +
      '</g>' +
      '<circle cx="120" cy="120" r="26" fill="none" stroke="#AAB5A0" stroke-width="1.8"/>' +
      '<circle cx="120" cy="120" r="9" fill="#33312F"/>'),

    branch: svg(
      '<path d="M120 200V96" stroke="#33312F" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M120 150c-26-6-40-24-42-46" stroke="#AAB5A0" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<path d="M120 128c24-8 36-26 38-50" stroke="#D7B8B2" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<path d="M120 104c-16-6-24-18-26-34" stroke="#33312F" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".45"/>' +
      '<circle cx="78" cy="104" r="5" fill="#AAB5A0"/>' +
      '<circle cx="158" cy="78" r="5" fill="#D7B8B2"/>' +
      '<circle cx="94" cy="70" r="4" fill="#33312F"/>' +
      '<circle cx="120" cy="200" r="4" fill="#33312F"/>'),

    weave: svg(
      '<g fill="none" stroke-width="1.8" stroke-linecap="round">' +
        '<path d="M40 100c26-30 54-30 80 0s54 30 80 0" stroke="#33312F" opacity=".5"/>' +
        '<path d="M40 140c26 30 54 30 80 0s54-30 80 0" stroke="#D7B8B2"/>' +
        '<path d="M40 180c26-30 54-30 80 0s54 30 80 0" stroke="#AAB5A0"/>' +
        '<path d="M40 60c26 30 54 30 80 0s54-30 80 0" stroke="#33312F" opacity=".2"/>' +
      '</g>' +
      '<circle cx="120" cy="120" r="5" fill="#33312F"/>'),

    compass: svg(
      '<circle cx="120" cy="120" r="72" fill="none" stroke="#33312F" stroke-width="1" opacity=".2"/>' +
      '<circle cx="120" cy="120" r="58" fill="none" stroke="#33312F" stroke-width="1" opacity=".12" stroke-dasharray="2 8"/>' +
      '<path d="M120 62l14 58-14 58-14-58z" fill="none" stroke="#D7B8B2" stroke-width="1.8"/>' +
      '<path d="M120 84v72" stroke="#33312F" stroke-width="1.2" opacity=".35"/>' +
      '<circle cx="120" cy="120" r="7" fill="#33312F"/>' +
      '<g stroke="#AAB5A0" stroke-width="1.6" stroke-linecap="round"><path d="M120 42v10M120 188v10M42 120h10M188 120h10"/></g>'),

    path: svg(
      '<path d="M56 196c30-8 34-38 62-46s34-30 28-52-22-32-44-34" fill="none" stroke="#D7B8B2" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 9"/>' +
      '<circle cx="56" cy="196" r="5" fill="#D7B8B2"/>' +
      '<circle cx="104" cy="146" r="4" fill="#AAB5A0"/>' +
      '<circle cx="146" cy="112" r="4" fill="#AAB5A0"/>' +
      '<circle cx="150" cy="62" r="7" fill="#33312F"/>' +
      '<circle cx="150" cy="62" r="16" fill="none" stroke="#AAB5A0" stroke-width="1.2"/>' +
      '<circle cx="150" cy="62" r="24" fill="none" stroke="#33312F" stroke-width="1" opacity=".16" stroke-dasharray="2 6"/>')
  };

  /* ============================ shared UI ============================ */

  var UI = {
    refresh: function () {},
    navigate: function (href) { window.location.hash = href; },

    btn: function (label, opts) {
      opts = opts || {};
      var cls = 'btn' + (opts.variant ? ' btn--' + opts.variant : '') + (opts.size ? ' btn--' + opts.size : '') + (opts.cls ? ' ' + opts.cls : '');
      if (opts.href) {
        return el('a', { class: cls, href: opts.href, onclick: opts.onClick, 'aria-disabled': opts.disabled ? 'true' : null }, label);
      }
      return el('button', {
        class: cls,
        type: opts.type || 'button',
        onclick: opts.onClick,
        disabled: opts.disabled || false,
        'aria-label': opts.ariaLabel || null
      }, label);
    },

    eyebrow: function (t) { return el('p', { class: 'eyebrow', text: t }); },

    sectionHead: function (eyebrow, title, lead) {
      return el('header', { class: 'section-head' },
        eyebrow ? el('p', { class: 'eyebrow' }, eyebrow) : null,
        el('h2', { class: 'section-title' }, title),
        lead ? el('p', { class: 'section-lead' }, lead) : null
      );
    },

    chip: function (text, opts) {
      opts = opts || {};
      return el('span', { class: 'chip' + (opts.tone ? ' chip--' + opts.tone : '') }, text);
    },

    chips: function (items, opts) {
      if (!items || !items.length) return null;
      return el('ul', { class: 'chips' }, items.map(function (t) { return el('li', {}, UI.chip(t)); }));
    },

    /* ---------------------------- the NAWA core ----------------------------
       One signature element: seven concentric arcs, one per stage, that fill as
       the person answers. At the centre sit their own words. It is the seed
       growing into a map, and it is drawn from real answers only. */
    growth: function (opts) {
      opts = opts || {};
      var size = opts.size || 240;
      var c = size / 2;
      var mods = opts.modules || [];
      var outer = c - (opts.pad || (opts.showLabels ? 24 : 14));
      /* the rings stop short of the core so the person's words get a real disc */
      var innerTarget = opts.core ? size * 0.28 : outer * 0.34;
      var gap = mods.length > 1 ? (outer - innerTarget) / (mods.length - 1) : 0;
      var parts = [];

      mods.forEach(function (m, i) {
        var r = outer - i * gap;
        var circ = 2 * Math.PI * r;
        var pct = Math.min(100, Math.max(0, m.pct || 0));
        parts.push('<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="#EAE2D8" stroke-width="1.4"/>');
        if (pct > 0) {
          parts.push('<circle class="grow-arc" cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="' +
            (m.complete ? '#AAB5A0' : '#D7B8B2') + '" stroke-width="' + (m.complete ? 3 : 2.4) +
            '" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(2) + '" stroke-dashoffset="' + circ.toFixed(2) +
            '" data-sweep="' + (circ * pct / 100).toFixed(2) + '" transform="rotate(-90 ' + c + ' ' + c + ')"/>');
        }
        if (opts.showLabels) {
          /* fan the stage numbers around the dial instead of stacking them on one spoke */
          var angle = (-112 + i * 21) * Math.PI / 180;
          var lx = c + (r + 11) * Math.cos(angle);
          var ly = c + (r + 11) * Math.sin(angle) + 3;
          parts.push('<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" class="grow-label" opacity="' +
            (m.complete ? '.95' : '.5') + '">' + (m.num || arNum(i + 1)) + '</text>');
        }
      });

      if (opts.core) {
        /* the disc sits just inside the innermost ring: room for the words, no collision */
        var disc = Math.max(size * 0.25, innerTarget - 6);
        parts.push('<circle cx="' + c + '" cy="' + c + '" r="' + disc.toFixed(1) + '" fill="#F8F5F0"/>');
        parts.push('<circle cx="' + c + '" cy="' + c + '" r="' + disc.toFixed(1) + '" fill="none" stroke="#AAB5A0" stroke-width="1" opacity=".45"/>');
      } else {
        parts.push('<circle cx="' + c + '" cy="' + c + '" r="' + (gap ? gap * 0.9 : 8) + '" fill="none" stroke="#AAB5A0" stroke-width="1.2" opacity=".7"/>');
        parts.push('<circle cx="' + c + '" cy="' + c + '" r="4" fill="#33312F"/>');
      }

      var discPct = 50 - (Math.max(size * 0.25, innerTarget - 6) / size) * 100;
      var wrap = el('div', { class: 'nawa-map' + (opts.cls ? ' ' + opts.cls : ''), style: { width: 'min(' + size + 'px, 100%)', aspectRatio: '1 / 1' } });
      wrap.innerHTML = '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="' +
        (opts.ariaLabel || 'خريطة نواتك: تقدم المحطات السبع') + '">' + parts.join('') + '</svg>';

      if (opts.core) {
        wrap.appendChild(el('div', { class: 'nawa-map__core', style: { inset: discPct.toFixed(1) + '%' } },
          el('p', { class: 'nawa-map__words' }, opts.core)));
      }

      requestAnimationFrame(function () {
        Array.prototype.forEach.call(wrap.querySelectorAll('.grow-arc'), function (arc) {
          var circ = parseFloat(arc.getAttribute('stroke-dasharray'));
          arc.setAttribute('stroke-dashoffset', String(circ - parseFloat(arc.getAttribute('data-sweep'))));
        });
      });
      return wrap;
    },

    /* the same idea at zero: a seed waiting */
    seedGlyph: function (size) {
      var wrap = el('div', { class: 'seed-glyph', style: { width: (size || 88) + 'px', height: (size || 88) + 'px' }, html: art.seed });
      return wrap;
    },

    ring: function (pct, opts) {
      opts = opts || {};
      var size = opts.size || 132, r = (size - 14) / 2, c = 2 * Math.PI * r;
      var dash = c * Math.min(100, Math.max(0, pct)) / 100;
      var wrap = el('div', { class: 'ring', style: { width: size + 'px', height: size + 'px' } });
      wrap.innerHTML =
        '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="' + (opts.ariaLabel || pct + '%') + '">' +
        '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#EAE2D8" stroke-width="8"/>' +
        '<circle class="ring__value" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#AAB5A0" stroke-width="8" stroke-linecap="round" ' +
        'stroke-dasharray="' + dash + ' ' + c + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' +
        '</svg>';
      wrap.appendChild(el('div', { class: 'ring__label' },
        el('strong', { text: arNum(pct) + '٪' }),
        opts.caption ? el('span', { text: opts.caption }) : null));
      return wrap;
    },

    bar: function (pct, label) {
      return el('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct), 'aria-label': label || 'نسبة الإكمال' },
        el('div', { class: 'bar__fill', style: { width: pct + '%' } }));
    },

    empty: function (title, body, ctaLabel, href) {
      return el('div', { class: 'empty' },
        UI.seedGlyph(72),
        el('p', { class: 'empty__title' }, title),
        body ? el('p', { class: 'empty__body' }, body) : null,
        ctaLabel && href ? UI.btn(ctaLabel, { href: href, variant: 'quiet' }) : null);
    },

    note: function (text) {
      return el('div', { class: 'note' }, el('p', {}, text));
    },

    status: function () {
      statusNode = el('p', { class: 'save-status', 'aria-live': 'polite', text: 'بيتحفظ على جهازك' });
      statusNode.dataset.state = 'idle';
      return statusNode;
    },

    toast: function (msg) {
      var host = document.getElementById('toast');
      if (!host) return;
      host.textContent = msg;
      host.classList.add('is-visible');
      clearTimeout(host._t);
      host._t = setTimeout(function () { host.classList.remove('is-visible'); }, 3200);
    },

    /* an honest badge for anything that is not built yet */
    soon: function (label) { return el('span', { class: 'soon', text: label || 'قريبًا' }); }
  };

  global.NAWA_CORE = {
    el: el,
    Store: Store,
    UI: UI,
    art: art,
    moduleById: moduleById,
    moduleIndex: moduleIndex,
    answerOf: answerOf,
    setAnswer: setAnswer,
    clearAnswer: clearAnswer,
    hasValue: hasValue,
    isAnswered: isAnswered,
    moduleStats: moduleStats,
    allStats: allStats,
    optionList: optionList,
    labelFrom: labelFrom,
    labelsOf: labelsOf,
    joinAr: joinAr,
    arNum: arNum,
    textOf: textOf,
    debounce: debounce,
    scrollTop: scrollTop,
    setStatus: setStatus
  };
})(window);
