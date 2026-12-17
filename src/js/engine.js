/* ==========================================================================
   engine.js — the prototype search engine (R01–R12, R16, R19, R21).

   One index over pages, documents, consultations, news and events. Every
   search box on the site calls the same search(): the Document Centre, the
   Consultations listing and the contracts search are this function with a
   scope applied before the visitor types (R02, R13, R23). Ranking, synonyms,
   correction, references, facets and title clean-up are read from
   SD_DATA.CONFIG, not hard-coded here (R28).

   Wireframe-grade: it runs in the browser over a small illustrative dataset
   to demonstrate behaviour, not production performance.
   ========================================================================== */

(function () {
  'use strict';

  var D = window.SD_DATA;
  var C = D.CONFIG;
  var W = C.weights;
  var STOP = ['and', 'the', 'of', 'for', 'in', 'a', 'an', 'to', 'on', 'with', 'by', 'at', 'is', 'our', 'how', 'what', 'do', 'i', 'my'];

  function slug(s) {
    return String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  /* Lower-case, strip accents and apostrophes, hyphens to spaces, keep '&'
     inside words (CH&N), collapse the rest (R09). */
  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/[’']/g, '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9&\s]/g, ' ')
      .replace(/\s&\s/g, ' and ')
      .replace(/\s+/g, ' ').trim();
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Synonym groups, normalised and de-duplicated once. */
  var SYN = C.synonyms.map(function (g) {
    var seen = {};
    return g.map(norm).filter(function (m) { if (seen[m]) return false; seen[m] = true; return true; });
  });

  /* --- Root path, so links work from the hub and from /pages/ ------------ */
  function root() {
    var link = document.getElementById('wf-root');
    if (!link) return '';
    return link.getAttribute('href').replace(/index\.html$/, '');
  }
  function pageUrl(page, params) {
    var qs = params ? new URLSearchParams(params).toString() : '';
    return root() + 'pages/' + page + (qs ? '?' + qs : '');
  }

  function formatDate(iso) {
    if (!iso) return '';
    var m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var p = iso.split('-');
    return parseInt(p[2], 10) + ' ' + m[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }
  function formatSize(kb) {
    return kb >= 1000 ? (Math.round(kb / 100) / 10) + ' MB' : kb + ' KB';
  }

  /* Display titles without file clutter (R16). The stored name is kept. */
  var CLEAN = C.titleCleanup.map(function (r) { return { re: new RegExp(r.find, 'i'), replace: r.replace }; });
  function cleanTitle(file) {
    var t = file;
    CLEAN.forEach(function (r) { t = t.replace(r.re, r.replace); });
    return t.replace(/\s+/g, ' ').trim();
  }

  /* --- Build the one index (R01) ----------------------------------------- */
  var docs = [];
  var byId = {};
  var dupSeen = {};

  function addDoc(d) {
    d.n = {
      title: norm(d.title),
      tags: norm(d.tagText || ''),
      summary: norm(d.summary || ''),
      body: norm(d.bodyText || '')
    };
    d.nref = d.ref ? norm(d.ref).replace(/ /g, '') : '';
    d.nry = d.ry ? norm(d.ry).replace(/ /g, '') : '';
    d.baseTier = C.tiers[d.tierKey] || 1;
    /* Exact duplicates (same type, title and date) collapse into one
       result that says it exists at more than one address (R12). */
    if (d.cat !== 'documents') {
      var key = d.cat + '|' + d.n.title + '|' + (d.date || '');
      if (dupSeen[key]) { dupSeen[key].dupCount = (dupSeen[key].dupCount || 0) + 1; d.hiddenDup = true; }
      else dupSeen[key] = d;
    }
    docs.push(d);
    byId[d.id] = d;
  }

  D.PAGES.forEach(function (p) {
    addDoc({
      id: p.id, cat: 'pages', tierKey: p.key ? 'Key page' : 'Page', typeLabel: 'Page',
      title: p.title, url: pageUrl('page.html', { id: p.id }), section: p.section,
      summary: p.summary, bodyText: p.body,
      meta: [p.section],
      tagText: p.topics.join(' '),
      facets: { topic: p.topics, audience: p.audience }
    });
  });

  D.CONSULTATIONS.forEach(function (c) {
    var isResp = c[3] === 'DCC response';
    addDoc({
      id: c[0], cat: 'consultations', tierKey: isResp ? 'DCC response' : 'Consultation',
      typeLabel: isResp ? 'DCC response' : 'Consultation',
      title: c[1], date: c[2], url: pageUrl('page.html', { id: c[0], kind: 'consultation' }),
      summary: c[5], status: c[3],
      meta: [c[3], (c[3] === 'Open' ? 'Closes ' : c[3] === 'Upcoming' ? 'Opens ' : 'Published ') + formatDate(c[2])],
      tagText: c[4].join(' '),
      facets: { status: [c[3]], topic: c[4], year: [c[2].slice(0, 4)] }
    });
  });

  [['news', 'News', D.NEWS], ['events', 'Event', D.EVENTS]].forEach(function (set) {
    set[2].forEach(function (n) {
      addDoc({
        id: n[0], cat: set[0], tierKey: set[1], typeLabel: set[1],
        title: n[1], date: n[2], url: pageUrl('page.html', { id: n[0], kind: set[0] }),
        summary: n[4],
        meta: [formatDate(n[2])],
        tagText: n[3].join(' '),
        facets: { topic: n[3], year: [n[2].slice(0, 4)] }
      });
    });
  });

  D.DOCUMENTS.concat(D.CONTRACTS).forEach(function (d) {
    var redacted = /redacted/i.test(d.file);
    addDoc({
      id: d.id, cat: 'documents', tierKey: d.contract ? 'Contract' : 'Document',
      typeLabel: d.contract ? 'Contract' : d.doctype,
      title: cleanTitle(d.file), file: d.file, date: d.date, url: '#',
      summary: d.summary, ref: d.ref, ry: d.ry, contract: !!d.contract, supplier: d.supplier,
      archived: !!d.archived, redacted: redacted,
      format: d.format, kb: d.kb, pageCount: d.pages, pages: d.text,
      /* Format and size on every document result (R15). */
      meta: [d.format + ', ' + formatSize(d.kb) + (d.pages ? ', ' + d.pages + ' pages' : ''), formatDate(d.date)]
        .concat(d.ref ? [d.ref] : []).concat(d.archived ? ['Archived'] : []),
      tagText: d.topics.concat([d.doctype, d.ref || '', d.ry || '', d.supplier || '']).join(' '),
      bodyText: d.text.map(function (p) { return p[1]; }).join(' '),
      facets: {
        doctype: [d.doctype], topic: d.topics, audience: d.audience, year: [d.date.slice(0, 4)],
        ry: d.ry ? [d.ry] : [], format: [d.format]
      }
    });
  });

  var contractSuppliers = {};
  docs.forEach(function (d) { if (d.supplier) contractSuppliers[norm(d.supplier)] = true; });

  /* How much content is tagged to each topic: breaks typeahead ties. */
  var popularity = {};
  docs.forEach(function (d) {
    ['topic', 'doctype'].forEach(function (k) {
      ((d.facets && d.facets[k]) || []).forEach(function (v) { popularity[v] = (popularity[v] || 0) + 1; });
    });
  });

  /* --- Vocabulary for spelling correction (R07) -------------------------- */
  var vocab = {};
  function addWords(text) {
    text.split(' ').forEach(function (w) {
      if (w.length >= 3 && !/\d/.test(w)) vocab[w] = (vocab[w] || 0) + 1;
    });
  }
  docs.forEach(function (d) { if (!d.hiddenDup) addWords([d.n.title, d.n.tags, d.n.summary, d.n.body].join(' ')); });
  SYN.forEach(function (g) { g.forEach(addWords); });
  var vocabWords = Object.keys(vocab);

  function lev(a, b) {
    var dp = [];
    for (var i = 0; i <= a.length; i++) dp[i] = [i];
    for (var j = 0; j <= b.length; j++) dp[0][j] = j;
    for (i = 1; i <= a.length; i++) {
      for (j = 1; j <= b.length; j++) {
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return dp[a.length][b.length];
  }

  /* Words of 4+ letters only, never stop words or references, never a word
     that starts a known word. Distance 2 (3 for 7+ letters), length within
     2, ties to the more frequent word. */
  function correct(nq) {
    var changed = false;
    var out = nq.split(' ').map(function (t) {
      if (t.length < 4 || STOP.indexOf(t) >= 0 || /\d/.test(t)) return t;
      if (vocabWords.some(function (w) { return w.indexOf(t) === 0; })) return t;
      var best = null;
      var bestD = t.length >= 7 ? 3 : 2;
      vocabWords.forEach(function (w) {
        if (Math.abs(w.length - t.length) > 2) return;
        var dist = lev(t, w);
        if (dist < bestD || (dist === bestD && best && vocab[w] > vocab[best])) { bestD = dist; best = w; }
      });
      if (best) { changed = true; return best; }
      return t;
    }).join(' ');
    return changed ? out : null;
  }

  /* Light stemming, so "meters" finds "meter" as well as the reverse (R09). */
  function stem(t) {
    if (t.length > 4 && /ies$/.test(t)) return t.slice(0, -3) + 'y';
    if (t.length > 3 && /[^su]s$/.test(t) && ['news', 'gas', 'sms', 'its', 'this'].indexOf(t) < 0) return t.slice(0, -1);
    return t;
  }

  /* --- Query parsing: synonym groups become alternatives (R06) ----------- */
  function parse(nq) {
    var concepts = [];
    var rest = ' ' + nq + ' ';
    var members = [];
    SYN.forEach(function (g, gi) { g.forEach(function (m) { members.push({ m: m, gi: gi }); }); });
    members.sort(function (a, b) { return b.m.length - a.m.length; });
    var used = {};
    members.forEach(function (x) {
      var needle = ' ' + x.m + ' ';
      if (used[x.gi] || rest.indexOf(needle) < 0) return;
      used[x.gi] = true;
      rest = rest.replace(needle, ' ');
      var alts = SYN[x.gi].slice();
      SYN[x.gi].forEach(function (m) { var st = stem(m); if (st !== m && alts.indexOf(st) < 0) alts.push(st); });
      concepts.push({ orig: x.m, alts: alts, syn: true });
    });
    rest.trim().split(' ').forEach(function (t) {
      if (!t || STOP.indexOf(t) >= 0) return;
      var s = stem(t);
      concepts.push({ orig: t, alts: s !== t ? [t, s] : [t], syn: false });
    });
    return concepts;
  }

  /* Short terms (3 characters or fewer) match whole words only, so "CH" or
     "DSP" never match inside other words. Longer terms match word starts,
     so "smets" finds SMETS1 and SMETS2 (R09). */
  function has(text, phrase) {
    if (!text) return false;
    if (phrase.length <= 3) return (' ' + text + ' ').indexOf(' ' + phrase + ' ') >= 0;
    return (' ' + text).indexOf(' ' + phrase) >= 0;
  }

  /* --- Reference lookup (R10) -------------------------------------------- */
  var REF_RES = C.referencePatterns.map(function (p) { return { label: p.label, re: new RegExp(p.pattern) }; });
  function referenceOf(nq) {
    for (var i = 0; i < REF_RES.length; i++) {
      if (REF_RES[i].re.test(nq)) return { label: REF_RES[i].label, key: nq.replace(/ /g, '') };
    }
    /* A bare number of 3 or 4 digits finds the contract that ends with it. */
    if (/^\d{3,4}$/.test(nq)) return { label: 'Contract reference', key: nq, partial: true };
    return null;
  }
  function refMatches(doc, ref) {
    if (!ref) return false;
    if (ref.partial) return !!doc.nref && doc.nref.slice(-ref.key.length) === ref.key;
    var k = ref.key.replace(/^dcct0?/, 'dcct0');
    return (!!doc.nref && doc.nref === k) || (!!doc.nry && doc.nry === ref.key);
  }

  /* Is the visitor plainly looking for a contract? (R04) */
  function contractIntent(nq, ref, scope) {
    if (scope === 'contracts') return true;
    if (ref && ref.label === 'Contract reference') return true;
    var padded = ' ' + nq + ' ';
    if (C.contractIntent.some(function (w) { return padded.indexOf(' ' + norm(w) + ' ') >= 0; })) return true;
    return Object.keys(contractSuppliers).some(function (s) {
      return nq.length >= 4 && (' ' + s).indexOf(' ' + nq) >= 0;
    });
  }

  function tierOf(doc, intent) {
    if (doc.contract && intent) return C.contractTierWhenIntended;
    return doc.baseTier;
  }

  function scoreDoc(doc, concepts, nq, synHits, intent) {
    var total = 0;
    for (var i = 0; i < concepts.length; i++) {
      var c = concepts[i];
      var best = 0;
      var bestAlt = null;
      c.alts.forEach(function (alt) {
        var s = 0;
        if (has(doc.n.title, alt)) s += W.title;
        if (has(doc.n.tags, alt)) s += W.tags;
        if (has(doc.n.summary, alt)) s += W.summary;
        if (has(doc.n.body, alt)) s += W.body;
        if (s > best) { best = s; bestAlt = alt; }
      });
      if (!best) return 0;
      if (c.syn && bestAlt !== c.orig && bestAlt !== stem(c.orig)) {
        synHits[c.orig] = c.alts.filter(function (a) { return a !== c.orig && a !== stem(c.orig) && SYN.some(function (g) { return g.indexOf(a) >= 0; }); });
      }
      total += best;
    }
    if (doc.n.title === nq) total += W.exactTitle;
    else if (doc.n.title.indexOf(nq) === 0) total += W.titlePrefix;
    /* Tier is a multiplier, so a key page outranks a passing mention in a
       contract (R03, R04). */
    return total * tierOf(doc, intent);
  }

  /* --- State <-> URL (R21) ----------------------------------------------- */
  var FACET_KEYS = C.facets.map(function (f) { return f.key; });
  var SCOPES = ['documents', 'consultations', 'contracts'];

  function readState(search) {
    var p = new URLSearchParams(search === undefined ? window.location.search : search);
    var scope = p.get('scope') || '';
    var state = {
      q: p.get('q') || '',
      type: p.get('type') || '',
      scope: SCOPES.indexOf(scope) >= 0 ? scope : '',
      sort: p.get('sort') || 'relevance',
      page: parseInt(p.get('page'), 10) || 1,
      archived: p.get('archived') === '1',
      raw: p.get('raw') === '1',
      filters: {}
    };
    if (state.scope === 'documents' || state.scope === 'contracts') state.type = 'documents';
    if (state.scope === 'consultations') state.type = 'consultations';
    FACET_KEYS.forEach(function (k) {
      var v = p.get(k);
      state.filters[k] = v ? v.split('|') : [];
    });
    return state;
  }

  function toParams(state) {
    var p = {};
    if (state.q) p.q = state.q;
    if (state.scope) p.scope = state.scope;
    else if (state.type) p.type = state.type;
    FACET_KEYS.forEach(function (k) {
      if (state.filters[k] && state.filters[k].length) p[k] = state.filters[k].join('|');
    });
    if (state.archived) p.archived = '1';
    if (state.sort && state.sort !== 'relevance') p.sort = state.sort;
    if (state.page > 1) p.page = String(state.page);
    if (state.raw) p.raw = '1';
    return p;
  }

  /* --- Search ------------------------------------------------------------ */
  function run(nq, scope) {
    var ref = referenceOf(nq);
    var intent = contractIntent(nq, ref, scope);
    var concepts = parse(nq);
    var synHits = {};
    var hits = [];
    var seen = {};
    if (ref) {
      docs.forEach(function (d) {
        if (refMatches(d, ref)) { hits.push({ doc: d, score: W.reference, refHit: true }); seen[d.id] = true; }
      });
    }
    if (concepts.length) {
      docs.forEach(function (d) {
        if (seen[d.id]) return;
        var s = scoreDoc(d, concepts, nq, synHits, intent);
        if (s > 0) hits.push({ doc: d, score: s });
      });
    }
    return { hits: hits, synHits: synHits, concepts: concepts, ref: ref, intent: intent };
  }

  function yearRange(v) {
    var m = String(v).match(/^(\d{4})(?:-(\d{4}))?$/);
    if (!m) return [0, 9999];
    var a = parseInt(m[1], 10);
    var b = m[2] ? parseInt(m[2], 10) : a;
    return a <= b ? [a, b] : [b, a];
  }

  function passes(doc, filters, exceptKey) {
    for (var i = 0; i < FACET_KEYS.length; i++) {
      var k = FACET_KEYS[i];
      if (k === exceptKey) continue;
      var want = filters[k];
      if (!want || !want.length) continue;
      var vals = doc.facets[k] || [];
      if (k === 'year') {
        /* Year is a range from the slider, e.g. "2019-2026" (R14). */
        var y = parseInt(vals[0], 10);
        if (!want.some(function (w) { var r = yearRange(w); return y >= r[0] && y <= r[1]; })) return false;
        continue;
      }
      if (!want.some(function (w) { return vals.indexOf(w) >= 0; })) return false;
    }
    return true;
  }

  function search(state) {
    var nq = norm(state.q);
    var out = { query: state.q, correctedFrom: null, correctedTo: null, synonyms: {}, bestBet: null, concepts: [], ref: null, intent: false };
    var base;

    if (nq) {
      var r = run(nq, state.scope);
      if (!r.hits.length && !state.raw) {
        var fixed = correct(nq);
        if (fixed) {
          var r2 = run(fixed, state.scope);
          if (r2.hits.length) { out.correctedFrom = state.q; out.correctedTo = fixed; r = r2; }
        }
      }
      base = r.hits;
      out.synonyms = r.synHits;
      out.concepts = r.concepts;
      out.ref = r.hits.some(function (h) { return h.refHit; }) ? r.ref : null;
      out.intent = r.intent;
      var bb = C.bestBets[out.correctedTo || nq];
      if (bb && byId[bb]) out.bestBet = byId[bb];
    } else {
      base = docs.map(function (d) { return { doc: d, score: tierOf(d, state.scope === 'contracts') }; });
    }

    base = base.filter(function (h) { return !h.doc.hiddenDup; });

    /* The contracts search is limited to contracts (R23). */
    if (state.scope === 'contracts') base = base.filter(function (h) { return h.doc.contract; });

    /* Archived documents stay out unless asked for (R17). */
    out.archivedHidden = 0;
    if (!state.archived) {
      out.archivedHidden = base.filter(function (h) {
        return h.doc.archived && (!state.type || h.doc.cat === state.type) && passes(h.doc, state.filters);
      }).length;
      base = base.filter(function (h) { return !h.doc.archived; });
    }

    out.tabCounts = {};
    out.total = 0;
    C.categories.forEach(function (c) { out.tabCounts[c.key] = 0; });
    base.forEach(function (h) {
      if (passes(h.doc, state.filters)) {
        out.tabCounts[h.doc.cat] += 1;
        out.total += 1;
      }
    });

    /* Facet counts: every other filter applied, but not its own (R14). */
    out.facets = {};
    FACET_KEYS.forEach(function (k) {
      var tally = {};
      base.forEach(function (h) {
        if (state.type && h.doc.cat !== state.type) return;
        if (!passes(h.doc, state.filters, k)) return;
        (h.doc.facets[k] || []).forEach(function (v) { tally[v] = (tally[v] || 0) + 1; });
      });
      (state.filters[k] || []).forEach(function (v) { if (!tally[v]) tally[v] = 0; });
      out.facets[k] = Object.keys(tally).map(function (v) { return { value: v, count: tally[v] }; })
        .sort(function (a, b) {
          if (k === 'year' || k === 'ry') return b.value.localeCompare(a.value);
          if (k === 'status') return C.statusOrder.indexOf(a.value) - C.statusOrder.indexOf(b.value);
          return b.count - a.count || a.value.localeCompare(b.value);
        });
    });

    var results = base.filter(function (h) {
      return (!state.type || h.doc.cat === state.type) && passes(h.doc, state.filters);
    });

    /* How many contracts matched below everything else (R23 hint). */
    out.contractCount = results.filter(function (h) { return h.doc.contract; }).length;

    var byDateDesc = function (a, b) { return (b.doc.date || '').localeCompare(a.doc.date || ''); };
    var byTitle = function (a, b) { return a.doc.title.localeCompare(b.doc.title); };
    var undatedLast = function (a, b) { return !a.doc.date !== !b.doc.date ? (a.doc.date ? -1 : 1) : 0; };
    var sorters = {
      relevance: function (a, b) { return b.score - a.score || byDateDesc(a, b) || byTitle(a, b); },
      newest: function (a, b) { return undatedLast(a, b) || byDateDesc(a, b) || b.score - a.score; },
      oldest: function (a, b) { return undatedLast(a, b) || -byDateDesc(a, b) || b.score - a.score; },
      az: byTitle,
      za: function (a, b) { return -byTitle(a, b); }
    };
    results.sort(sorters[state.sort] || sorters.relevance);

    /* A promoted result is pinned first and not repeated below (R11). */
    if (out.bestBet && state.page === 1) {
      var ok = (!state.type || out.bestBet.cat === state.type) && passes(out.bestBet, state.filters) &&
        (state.scope !== 'contracts' || out.bestBet.contract);
      if (!ok) out.bestBet = null;
    } else out.bestBet = null;
    if (out.bestBet) {
      var bbId = out.bestBet.id;
      results = results.filter(function (h) { return h.doc.id !== bbId; });
      out.bestBetCounted = true;
    }
    out.results = results;
    return out;
  }

  /* --- Highlighting (R22) ------------------------------------------------ */
  function highlight(text, concepts) {
    if (!concepts || !concepts.length) return esc(text);
    var ranges = [];
    concepts.forEach(function (c) {
      c.alts.forEach(function (alt) {
        var words = alt.split(' ').map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
        var tail = alt.length <= 3 ? '(?![A-Za-z0-9])' : '[A-Za-z0-9]*';
        var re = new RegExp('(^|[^A-Za-z0-9])(' + words.join('[^A-Za-z0-9]+') + tail + ')', 'gi');
        var m;
        while ((m = re.exec(text)) !== null) {
          var start = m.index + m[1].length;
          ranges.push([start, start + m[2].length]);
          if (re.lastIndex === m.index) re.lastIndex++;
        }
      });
    });
    if (!ranges.length) return esc(text);
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [ranges[0]];
    ranges.slice(1).forEach(function (r) {
      var last = merged[merged.length - 1];
      if (r[0] <= last[1]) last[1] = Math.max(last[1], r[1]); else merged.push(r);
    });
    var out = '';
    var pos = 0;
    merged.forEach(function (r) {
      out += esc(text.slice(pos, r[0])) + '<mark>' + esc(text.slice(r[0], r[1])) + '</mark>';
      pos = r[1];
    });
    return out + esc(text.slice(pos));
  }

  /* For documents, the snippet is the page that matched, when the match is
     in the text rather than the title or summary (R19). */
  function snippet(doc, concepts) {
    if (doc.pages && doc.pages.length && concepts && concepts.length) {
      var inHead = concepts.every(function (c) {
        return c.alts.some(function (a) { return has(doc.n.title, a) || has(doc.n.summary, a) || has(doc.n.tags, a); });
      });
      if (!inHead) {
        for (var i = 0; i < doc.pages.length; i++) {
          var pn = norm(doc.pages[i][1]);
          var hit = concepts.some(function (c) { return c.alts.some(function (a) { return has(pn, a); }); });
          if (hit) return { page: doc.pages[i][0], html: highlight(doc.pages[i][1], concepts) };
        }
      }
    }
    return { page: null, html: highlight(doc.summary || '', concepts) };
  }

  /* --- Typeahead suggestions (R18) --------------------------------------- */
  function suggest(q, scope) {
    var nq = norm(q);
    if (nq.length < 2) return [];
    var groups = [];
    function wordStart(name) { return (' ' + norm(name)).indexOf(' ' + nq) >= 0; }

    /* Synonym groups whose members start with what has been typed. */
    var synMembers = [];
    SYN.forEach(function (g) {
      var hit = g.filter(function (m) { return m.indexOf(nq) === 0; })[0];
      if (hit) synMembers.push({ hit: hit, group: g });
    });
    function viaSynonym(name) {
      var nn = norm(name);
      var via = null;
      synMembers.forEach(function (x) {
        if (via) return;
        if (x.group.some(function (m) { return m !== x.hit && m.length > 3 && nn.indexOf(m) === 0; })) via = x.hit;
      });
      return via;
    }

    /* References first when the box holds something reference-shaped. */
    if (/^(dcct ?\d*|ry ?\d+|\d{3,4})$/.test(nq) && scope !== 'consultations') {
      var compact = nq.replace(/ /g, '');
      var refs = docs.filter(function (d) {
        if (!d.nref || d.hiddenDup) return false;
        return /^\d+$/.test(compact) ? d.nref.slice(-compact.length) === compact : d.nref.indexOf(compact) === 0;
      }).slice(0, 4).map(function (d) {
        return { kind: 'doc', label: d.ref + ' ' + d.title.replace(d.ref, '').replace(/^\s*-\s*/, ''), detail: 'Contract', doc: d };
      });
      var rys = {};
      docs.forEach(function (d) { if (d.ry && norm(d.ry).replace(/ /g, '').indexOf(compact) === 0) rys[d.ry] = true; });
      Object.keys(rys).sort().reverse().slice(0, 3).forEach(function (ry) {
        refs.push({ kind: 'facet', label: ry, detail: 'Regulatory year', key: 'ry', value: ry });
      });
      if (refs.length) groups.push({ label: 'References', items: refs });
    }

    var tax = [];
    var facetSources = [['topic', D.TOPICS, 'Topic'], ['doctype', D.DOC_TYPES, 'Document type']];
    if (scope === 'consultations') facetSources = [['topic', D.TOPICS, 'Topic'], ['status', C.statusOrder, 'Status']];
    facetSources.forEach(function (src) {
      src[1].forEach(function (name) {
        if (src[0] === 'doctype' && name === 'Contract' && scope !== 'contracts') return;
        var direct = wordStart(name);
        var via = direct ? null : viaSynonym(name);
        if (!direct && !via) return;
        var rank = (norm(name).indexOf(nq) === 0 ? 0 : 1) + (via ? 1.5 : 0) + (src[0] === 'doctype' ? 0.3 : 0);
        tax.push({ kind: 'facet', key: src[0], value: name, label: name, detail: src[2], via: via, rank: rank, pop: popularity[name] || 0 });
      });
    });
    tax.sort(function (a, b) { return a.rank - b.rank || b.pop - a.pop || a.label.length - b.label.length; });
    if (tax.length) groups.push({ label: scope === 'documents' || scope === 'contracts' ? 'Filter documents by' : 'Topics', items: tax.slice(0, 4) });

    if (!scope) {
      var pages = docs.filter(function (d) { return d.cat === 'pages' && (wordStart(d.title) || viaSynonym(d.title)); })
        .sort(function (a, b) { return b.baseTier - a.baseTier || a.title.length - b.title.length; })
        .slice(0, 4).map(function (d) { return { kind: 'doc', label: d.title, detail: d.section, via: wordStart(d.title) ? null : viaSynonym(d.title), doc: d }; });
      if (pages.length) groups.push({ label: 'Pages', items: pages });
    }

    var docType = scope === 'consultations' ? 'consultations' : 'documents';
    var docItems = docs.filter(function (d) {
      if (d.cat !== docType || d.hiddenDup || d.archived) return false;
      if (scope === 'contracts' ? !d.contract : d.contract) return false;
      return wordStart(d.title) || viaSynonym(d.title);
    }).sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); })
      .slice(0, 3).map(function (d) { return { kind: 'doc', label: d.title, detail: d.typeLabel, via: wordStart(d.title) ? null : viaSynonym(d.title), doc: d }; });
    if (docItems.length) groups.push({ label: docType === 'consultations' ? 'Consultations' : 'Documents', items: docItems });
    return groups;
  }

  window.SD = {
    slug: slug, norm: norm, esc: esc, root: root, pageUrl: pageUrl, formatDate: formatDate, formatSize: formatSize,
    cleanTitle: cleanTitle, docs: docs, byId: byId, SYN: SYN,
    readState: readState, toParams: toParams, search: search,
    highlight: highlight, snippet: snippet, suggest: suggest, passes: passes,
    FACET_KEYS: FACET_KEYS, yearRange: yearRange
  };
})();
