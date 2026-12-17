/* ==========================================================================
   search-page.js — the unified results page, the Document Centre, the
   Consultations listing and the contracts search.
   Runs only where #search-app exists.

   All state lives in the URL: every control below changes the state,
   pushes it to the address bar and re-renders from it, so Back, Forward,
   bookmarks and pasted links all land on exactly the same view.
   ========================================================================== */

(function () {
  'use strict';

  var SD = window.SD;
  var D = window.SD_DATA;
  if (!SD || !D) return;

  var C = D.CONFIG;
  var PER_PAGE = 10;
  var CAT_LABEL = {};
  C.categories.forEach(function (c) { CAT_LABEL[c.key] = c.label; });
  var FACET_LABEL = {};
  C.facets.forEach(function (f) { FACET_LABEL[f.key] = f.label; });

  var SCOPE_LABEL = { documents: 'Document Centre', consultations: 'Consultations', contracts: 'Service provider contracts' };
  var HEADINGS = {
    '': ['Search', '', 'Search pages, documents, consultations and news'],
    documents: ['Document Centre', 'Every document DCC publishes, from charging statements to technical specifications. Search, then narrow with the filters.', 'Search documents, e.g. ‘charging statement’ or ‘DCCT0373’'],
    consultations: ['Consultations', 'Consultations and DCC responses, by status, programme and year.', 'Search consultations, e.g. ‘SMETS1’ or ‘CH&N’'],
    contracts: ['Service provider contracts', 'Redacted contracts between DCC and its service providers, published for transparency.', 'Search contracts by subject, supplier or reference']
  };

  var state;
  var app;
  var ui = { expanded: {}, panelOpen: null };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return SD.esc(s); }
  function q(s) { return '‘' + esc(s) + '’'; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function hasFilters(s) {
    return SD.FACET_KEYS.some(function (k) { return s.filters[k] && s.filters[k].length; });
  }
  function isBrowse(s) { return !s.q && !s.type && !hasFilters(s); }

  /* --- State changes ------------------------------------------------------ */
  function commit(push) {
    var qs = new URLSearchParams(SD.toParams(state)).toString();
    var url = window.location.pathname + (qs ? '?' + qs : '');
    if (push) window.history.pushState(null, '', url);
    else window.history.replaceState(null, '', url);
    render();
  }
  function update(fn) { fn(state); commit(true); }

  /* --- Render ------------------------------------------------------------- */
  function render() {
    var focusId = document.activeElement && document.activeElement.id;
    var r = SD.search(state);

    var input = $('sr-q');
    if (input && document.activeElement !== input) input.value = state.q;

    renderHeading();
    renderBanners(r);
    renderTabs(r);
    renderStatus(r);
    renderChips();
    renderToolbar(r);
    renderRoutes();

    var browse = isBrowse(state);
    $('sr-body').hidden = browse;
    $('sr-browse').hidden = !browse;
    if (browse) {
      renderBrowse(r);
    } else {
      renderFacets(r);
      renderRelated(r);
      renderResults(r);
    }
    if (focusId && $(focusId)) $(focusId).focus({ preventScroll: true });
  }

  /* The Document Centre, Consultations and contracts are this page with a
     scope applied, so the heading follows the scope. */
  function renderHeading() {
    var h = HEADINGS[state.scope] || HEADINGS[''];
    $('sr-title').textContent = h[0];
    $('sr-crumb').textContent = h[0];
    $('sr-intro').textContent = h[1];
    $('sr-intro').hidden = !h[1];
    var input = $('sr-q');
    input.setAttribute('placeholder', h[2]);
    input.setAttribute('data-scope', state.scope);
    $('sr-q-label').textContent = state.scope ? 'Search ' + SCOPE_LABEL[state.scope] : 'Search smartdcc.co.uk';
    document.title = h[0] + ' — Smart DCC search prototype';
  }

  function renderBanners(r) {
    var out = [];
    if (r.correctedTo) {
      out.push('<div class="banner"><!-- Spelling correction (R07) -->No results for ' + q(r.correctedFrom) +
        '. Showing results for <strong>' + q(r.correctedTo) + '</strong> instead. ' +
        '<button type="button" class="btn-link" data-action="raw">Search for ' + q(r.correctedFrom) + ' exactly</button></div>');
    }
    Object.keys(r.synonyms).forEach(function (orig) {
      out.push('<div class="banner banner-muted"><!-- Synonyms (R06) -->Also showing results for ' +
        r.synonyms[orig].map(q).join(', ') + ', which mean the same as ' + q(orig) + '.</div>');
    });
    if (r.ref) {
      out.push('<div class="banner banner-muted"><!-- Reference lookup (R10) -->' + esc(r.ref.label) + ' recognised. Exact matches are listed first.</div>');
    }
    if (state.scope && state.q && !r.correctedTo) {
      var all = SD.search(Object.assign({}, state, { scope: '', type: '' }));
      var inScope = state.type ? r.tabCounts[state.type] : r.total;
      var outside = Math.max(0, all.total - inScope);
      out.push('<div class="banner"><!-- Section search, widenable (R13) -->You are searching ' + esc(SCOPE_LABEL[state.scope]) + ' only. ' +
        (outside > 0 ? plural(outside, 'more result') + ' on the rest of the site. ' : 'Nothing else on the site matches. ') +
        '<button type="button" class="btn-link" data-action="widen">Search the whole site</button></div>');
    }
    /* Contracts still appear, but below everything else, with a route to
       search them on their own. */
    if (state.q && state.scope !== 'contracts' && r.contractCount && !r.intent && !r.ref) {
      out.push('<div class="banner banner-muted"><!-- Contracts ranked lower (R04) -->' + plural(r.contractCount, 'service provider contract') +
        ' also match and are listed after other results. <button type="button" class="btn-link" data-action="contracts">Search contracts only</button></div>');
    }
    $('sr-banners').innerHTML = out.join('');
  }

  function renderTabs(r) {
    var html = '<button type="button" class="cat-tab" id="tab-all" aria-pressed="' + (!state.type) + '" data-type="">All <span class="n">' + r.total + '</span></button>';
    C.categories.forEach(function (c) {
      var n = r.tabCounts[c.key];
      var on = state.type === c.key;
      html += '<button type="button" class="cat-tab" id="tab-' + c.key + '" aria-pressed="' + on + '" data-type="' + c.key + '"' +
        (!n && !on ? ' disabled' : '') + '>' + esc(c.label) + ' <span class="n">' + n + '</span></button>';
    });
    $('sr-tabs').innerHTML = html;
  }

  /* Consultations keep their status tabs, now with counts and combinable
     with programme and year. */
  function renderStatus(r) {
    var host = $('sr-status');
    if (state.type !== 'consultations') { host.hidden = true; host.innerHTML = ''; return; }
    var cur = state.filters.status || [];
    var counts = {};
    (r.facets.status || []).forEach(function (f) { counts[f.value] = f.count; });
    var total = 0;
    Object.keys(counts).forEach(function (k) { total += counts[k]; });
    var html = '<span class="wf-meta" id="status-label">Status</span><span class="status-row" role="group" aria-labelledby="status-label">' +
      '<button type="button" id="st-all" data-status="" aria-pressed="' + (!cur.length) + '">All <span class="n">' + total + '</span></button>';
    C.statusOrder.forEach(function (s) {
      html += '<button type="button" id="st-' + SD.slug(s) + '" data-status="' + esc(s) + '" aria-pressed="' + (cur.indexOf(s) >= 0) + '">' +
        esc(s) + ' <span class="n">' + (counts[s] || 0) + '</span></button>';
    });
    host.innerHTML = html + '</span>';
    host.hidden = false;
  }

  function renderChips() {
    var chips = [];
    if (state.scope) chips.push({ cls: 'scope', k: 'Searching', v: SCOPE_LABEL[state.scope] + ' only', act: 'widen' });
    SD.FACET_KEYS.forEach(function (key) {
      (state.filters[key] || []).forEach(function (v) {
        chips.push({ k: FACET_LABEL[key], v: key === 'year' ? v.replace('-', '–') : v, raw: v, act: 'facet', key: key });
      });
    });
    if (state.archived) chips.push({ k: 'Including', v: 'archived documents', act: 'archived' });
    var html = chips.map(function (c, i) {
      return '<button type="button" class="chip ' + (c.cls || '') + '" id="chip-' + i + '" data-action="' + c.act + '"' +
        (c.key ? ' data-key="' + c.key + '" data-value="' + esc(c.raw || c.v) + '"' : '') +
        ' aria-label="Remove ' + esc(c.k + ': ' + c.v) + '"><span><span class="chip-k">' + esc(c.k) + ':</span> ' + esc(c.v) +
        '</span><span class="x" aria-hidden="true">&times;</span></button>';
    }).join('');
    if (chips.length > 1) html += '<button type="button" class="btn-link" id="chip-clear" data-action="clear">Clear all</button>';
    $('sr-chips').innerHTML = html;
    $('sr-chips').hidden = !chips.length;
  }

  function renderToolbar(r) {
    var shown = state.type ? r.tabCounts[state.type] : r.total;
    var SINGULAR = { pages: 'page', documents: 'document', consultations: 'consultation', news: 'news item', events: 'event', contracts: 'contract' };
    var key = state.scope === 'contracts' ? 'contracts' : state.type;
    var what = key ? (shown === 1 ? SINGULAR[key] : (key === 'news' ? 'news items' : key)) : (shown === 1 ? 'result' : 'results');
    var text;
    if (isBrowse(state)) text = 'Everything on the site, by type: ' + plural(r.total, 'item') + '.';
    else if (state.q) text = shown + ' ' + what + ' for ' + q(r.correctedTo || state.q);
    else text = 'Showing ' + shown + ' ' + what;
    $('sr-count').innerHTML = text;
    $('sr-sort').value = state.sort;
    $('sr-archived').checked = state.archived;
    $('sr-archived-wrap').hidden = !!state.type && state.type !== 'documents';
    var ap = SD.toParams(state);
    delete ap.page; delete ap.sort; delete ap.raw;
    $('sr-advanced').setAttribute('href', SD.pageUrl('advanced-search.html', ap));
  }

  /* Today's Document Centre categories, kept as routes into the new
     filters so nobody loses a familiar way in. */
  function renderRoutes() {
    var host = $('sr-routes');
    var show = state.scope === 'documents' && !state.q && !hasFilters(state);
    host.hidden = !show;
    if (!show) { host.innerHTML = ''; return; }
    var counts = {};
    D.DOCUMENTS.concat(D.CONTRACTS).forEach(function (d) { if (!d.archived) counts[d.cat] = (counts[d.cat] || 0) + 1; });
    host.innerHTML = '<details class="routes"><summary>Browse by today&rsquo;s categories</summary><ul class="route-list">' +
      C.categoryMap.map(function (row) {
        var p = Object.assign({ scope: 'documents' }, row[1]);
        if (row[1].scope) p = { scope: row[1].scope };
        Object.keys(p).forEach(function (k) { if (Array.isArray(p[k])) p[k] = p[k].join('|'); });
        return '<li><a href="' + SD.pageUrl('search.html', p) + '">' + esc(row[0]) + '</a> <span class="n">' + (counts[row[0]] || 0) + '</span></li>';
      }).join('') + '</ul><p class="wf-note wf-note-compact" data-note="C"><span class="wf-note-label">Old categories, new filters</span>Each of today&rsquo;s 13 categories opens the matching combination of the new filters, using the mapping in the review. General has no clean mapping and opens everything until it has been reviewed.</p></details>';
  }

  /* --- Facets --------------------------------------------- */
  function facetGroup(key, values) {
    var inDrop = false;
    var selected = state.filters[key] || [];
    var visible = values.filter(function (v) { return v.count > 0 || selected.indexOf(v.value) >= 0; });
    if (!visible.length) return '';
    /* A facet left with one option and nothing ticked cannot narrow
       anything, so it is hidden. */
    if (visible.length === 1 && !selected.length) return '';
    var limit = 6;
    var expanded = ui.expanded[key];
    var showFilter = visible.length > 8;
    var html = '<fieldset class="facet" data-facet="' + key + '"><legend>' + esc(FACET_LABEL[key]) + '</legend>';
    if (showFilter) {
      html += '<label class="visually-hidden" for="ff-' + key + (inDrop ? '-d' : '') + '">Filter ' + esc(FACET_LABEL[key].toLowerCase()) + ' options</label>' +
        '<input type="search" class="facet-filter" id="ff-' + key + (inDrop ? '-d' : '') + '" data-facet-filter="' + key + '" placeholder="Filter ' + esc(FACET_LABEL[key].toLowerCase()) + '…" autocomplete="off">';
    }
    visible.forEach(function (v, i) {
      var on = selected.indexOf(v.value) >= 0;
      var hide = !expanded && i >= limit && !on;
      var id = 'f-' + key + '-' + SD.slug(v.value);
      html += '<label class="facet-opt"' + (hide ? ' data-extra hidden' : '') + ' data-v="' + esc(SD.norm(v.value)) + '">' +
        '<input type="checkbox" id="' + id + '" data-key="' + key + '" value="' + esc(v.value) + '"' + (on ? ' checked' : '') + '>' +
        '<span>' + esc(v.value) + '</span><span class="n">' + v.count + '</span></label>';
    });
    if (visible.length > limit) {
      html += '<button type="button" class="btn-link" id="more-' + key + (inDrop ? '-d' : '') + '" data-more="' + key + '">' +
        (expanded ? 'Show fewer' : 'Show all ' + visible.length) + '</button>';
    }
    return html + '</fieldset>';
  }

  /* Filters always sit to the left of the results, as Smart DCC preferred
     (December 2026). On a phone they fold into a panel above the results. */
  function renderFacets(r) {
    var keys = (C.facetsFor[state.type || ''] || []).filter(function (k) { return !(k === 'status' && state.type === 'consultations'); });
    var aside = $('sr-facets');
    var groups = keys.map(function (k) { return k === 'year' ? yearGroup(r.facets.year) : facetGroup(k, r.facets[k]); }).join('');
    var mobile = window.matchMedia('(max-width: 768px)').matches;
    var open = ui.panelOpen !== null ? ui.panelOpen : (!mobile || hasFilters(state));
    aside.innerHTML = '<details class="facet-panel" id="facet-panel"' + (open ? ' open' : '') + '><summary>Filter results</summary>' +
      (groups || '<p class="wf-meta">No filters apply to these results.</p>') + '</details>';
  }

  /* Year as a range slider with two handles, replacing the year checkboxes
     (Smart DCC feedback, December 2026). The bars show how many results
     fall in each year, with every other filter applied (R14). */
  function yearGroup(values) {
    var counts = {};
    values.forEach(function (v) { counts[v.value] = v.count; });
    var years = values.filter(function (v) { return v.count > 0; }).map(function (v) { return parseInt(v.value, 10); });
    var sel = (state.filters.year || [])[0];
    var range = sel ? SD.yearRange(sel) : null;
    if (range) years.push(range[0], range[1]);
    if (!years.length) return '';
    var min = Math.min.apply(null, years);
    var max = Math.max.apply(null, years);
    if (min === max && !range) return '';
    var from = range ? range[0] : min;
    var to = range ? range[1] : max;
    var maxCount = 1;
    for (var y = min; y <= max; y++) maxCount = Math.max(maxCount, counts[y] || 0);
    var bars = '';
    var inRange = 0;
    for (y = min; y <= max; y++) {
      var n = counts[y] || 0;
      var on = y >= from && y <= to;
      if (on) inRange += n;
      bars += '<span class="yr-bar' + (on ? ' on' : '') + '" style="height:' + Math.max(2, Math.round(n / maxCount * 40)) + 'px" title="' + y + ': ' + n + '"></span>';
    }
    var pct = function (v) { return max === min ? 0 : ((v - min) / (max - min) * 100); };
    return '<fieldset class="facet year-facet" data-facet="year" data-min="' + min + '" data-max="' + max + '"><legend>Year</legend>' +
      '<p class="yr-readout" id="yr-readout" aria-live="polite"><strong>' + from + (to !== from ? ' &ndash; ' + to : '') + '</strong> <span class="n">' + plural(inRange, 'result') + '</span></p>' +
      '<div class="yr-bars" aria-hidden="true">' + bars + '</div>' +
      '<div class="yr-slider" style="--from:' + pct(from) + '%;--to:' + pct(to) + '%">' +
      '<label class="visually-hidden" for="yr-from">From year</label>' +
      '<input type="range" id="yr-from" data-yr="from" min="' + min + '" max="' + max + '" step="1" value="' + from + '">' +
      '<label class="visually-hidden" for="yr-to">To year</label>' +
      '<input type="range" id="yr-to" data-yr="to" min="' + min + '" max="' + max + '" step="1" value="' + to + '">' +
      '</div><div class="yr-ends wf-meta"><span>' + min + '</span><span>' + max + '</span></div>' +
      (range ? '<button type="button" class="btn-link" id="yr-reset" data-action="year-reset">All years</button>' : '') +
      '</fieldset>';
  }

  /* --- Results --------------------------------------- */
  function resultHtml(h, concepts, promoted) {
    var doc = h.doc || h;
    var snip = SD.snippet(doc, concepts);
    var meta = (doc.meta || []).filter(Boolean).map(esc).join(' · ');
    var labels = [];
    if (promoted) labels.push('Promoted');
    if (h.refHit) labels.push('Exact reference');
    labels.push(doc.typeLabel);
    if (doc.redacted) labels.push('Redacted');
    var snippetHtml = snip.page
      ? '<span class="pg">Matched on page ' + snip.page + ' of ' + doc.pageCount + ':</span> “' + snip.html + '” <a href="#page=' + snip.page + '" class="open-at">Open at page ' + snip.page + '</a>'
      : snip.html;
    return '<article class="result' + (promoted ? ' promoted' : '') + (doc.contract ? ' is-contract' : '') + '">' +
      '<p class="result-type">' + labels.map(esc).join(' · ') + '</p>' +
      '<h3><a href="' + doc.url + '">' + SD.highlight(doc.title, concepts) + '</a></h3>' +
      (meta ? '<p class="result-meta">' + meta + '</p>' : '') +
      '<p class="result-snippet">' + snippetHtml + '</p>' +
      (doc.file && doc.file.replace(/\.[a-z]+$/i, '') !== doc.title ? '<p class="result-file wf-meta">File name: ' + esc(doc.file) + '</p>' : '') +
      (doc.dupCount ? '<p class="result-file wf-meta">Published at ' + (doc.dupCount + 1) + ' addresses; shown once.</p>' : '') +
      '</article>';
  }

  /* Explore this subject (R32): topics the top results share, each a route
     to everything on that topic across the site. Built from the topic
     tagging, not from AI, and hidden once a topic filter is applied. */
  function renderRelated(r) {
    var host = $('sr-related');
    var picked = state.filters.topic || [];
    if (!state.q || picked.length || state.scope === 'contracts') { host.hidden = true; host.innerHTML = ''; return; }
    var weight = {};
    r.results.filter(function (h) { return !h.doc.contract; }).slice(0, 10).forEach(function (h, i) {
      ((h.doc.facets && h.doc.facets.topic) || []).forEach(function (t) { weight[t] = (weight[t] || 0) + (10 - i); });
    });
    var topics = Object.keys(weight).sort(function (a, b) { return weight[b] - weight[a]; }).slice(0, 3);
    if (!topics.length) { host.hidden = true; host.innerHTML = ''; return; }
    var items = topics.map(function (t) {
      var all = SD.search(Object.assign({}, state, { q: '', type: '', scope: '', raw: false, page: 1, filters: { topic: [t] } }));
      var consult = all.tabCounts && all.tabCounts.consultations;
      return '<li><a href="' + SD.pageUrl('search.html', { topic: t }) + '">' + esc(t) + '</a> <span class="wf-meta">(' + plural(all.total, 'item') + ')</span>' +
        (consult ? ' &middot; <a class="btn-link" href="' + SD.pageUrl('search.html', { scope: 'consultations', topic: t }) + '">' + plural(consult, 'consultation') + '</a>' : '') + '</li>';
    });
    host.innerHTML = '<h2 class="sr-related-title">Explore this subject</h2><ul class="sr-related-list">' + items.join('') + '</ul>';
    host.hidden = false;
  }

  function renderResults(r) {
    var list = r.results;
    var host = $('sr-results');
    var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (state.page > pages) state.page = pages;
    var slice = list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);
    var html = '';

    if (r.bestBet) {
      html += '<!-- Promoted result (R11) -->' + resultHtml(r.bestBet, r.concepts, true);
    }
    if (!list.length && !r.bestBet) {
      html += zeroHtml(r);
    } else {
      slice.forEach(function (h) { html += resultHtml(h, r.concepts, false); });
    }
    if (r.archivedHidden && list.length + (r.bestBet ? 1 : 0) > 0 && state.page === pages) {
      html += '<p class="wf-meta archived-hint">' + plural(r.archivedHidden, 'archived document') + ' also ' + (r.archivedHidden === 1 ? 'matches' : 'match') +
        '. <button type="button" class="btn-link" data-action="archived-on">Include archived documents</button></p>';
    }
    host.innerHTML = html;

    var nav = $('sr-pages');
    if (pages <= 1) { nav.innerHTML = ''; return; }
    var p = '<ul class="pagination">';
    p += '<li><button type="button" data-page="' + (state.page - 1) + '"' + (state.page === 1 ? ' disabled' : '') + '>Previous</button></li>';
    for (var i = 1; i <= pages; i++) {
      p += '<li><button type="button" data-page="' + i + '"' + (i === state.page ? ' aria-current="page"' : '') + '>' + i + '</button></li>';
    }
    p += '<li><button type="button" data-page="' + (state.page + 1) + '"' + (state.page === pages ? ' disabled' : '') + '>Next</button></li></ul>';
    nav.innerHTML = p;
  }

  /* A useful empty-results page. */
  function zeroHtml(r) {
    var tips = [];
    if (state.type && r.total && !state.scope) {
      return '<div class="zero"><p><strong>No ' + esc(CAT_LABEL[state.type].toLowerCase()) + ' match.</strong> ' +
        plural(r.total, 'result') + ' in other types; use the tabs above, or ' +
        '<button type="button" class="btn-link" data-action="all-types">show all types</button>.</p></div>';
    }
    if (hasFilters(state)) {
      var loose = SD.search(Object.assign({}, state, { filters: {} }));
      if (loose.total) tips.push('<button type="button" class="btn-link" data-action="clear">Remove your filters</button> (' + plural(loose.total, 'result') + ' without them)');
    }
    if (state.scope) {
      var wide = SD.search(Object.assign({}, state, { scope: '', type: '' }));
      if (wide.total) tips.push('<button type="button" class="btn-link" data-action="widen">Search the whole site</button> (' + plural(wide.total, 'result') + ')');
    }
    if (r.archivedHidden) tips.push('<button type="button" class="btn-link" data-action="archived-on">Include archived documents</button> (' + r.archivedHidden + ' match)');
    if (state.raw) {
      var fixed = SD.search(Object.assign({}, state, { raw: false }));
      if (fixed.correctedTo) tips.push('Did you mean <a href="?' + new URLSearchParams({ q: fixed.correctedTo }).toString() + '">' + q(fixed.correctedTo) + '</a>?');
    }
    tips.push('Try a different or shorter word. Search understands common abbreviations, such as <em>comms hub</em> for <em>communications hub</em>, and contract references such as <em>DCCT0373</em>');
    tips.push('Browse the <a href="' + SD.pageUrl('search.html', { scope: 'documents' }) + '">Document Centre</a> or <a href="' + SD.pageUrl('search.html', { scope: 'consultations' }) + '">Consultations</a>');
    tips.push('<a href="' + SD.pageUrl('page.html', { id: 'contact-us' }) + '">Contact us</a>, or the <a href="' + SD.pageUrl('page.html', { id: 'customer-service-centre' }) + '">Customer Service Centre</a> if you are a DCC User');
    return '<!-- Zero results (R08) --><div class="zero"><h2>No results for ' + q(state.q) + '</h2><ul>' +
      tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>';
  }

  /* --- Browse view before anything is typed ------------------------- */
  function renderBrowse(r) {
    var html = '<h2 class="section-title">Browse everything</h2><div class="browse-grid">';
    C.categories.forEach(function (c) {
      var items = r.results.filter(function (h) { return h.doc.cat === c.key && !h.doc.contract; });
      if (c.key === 'pages') items.sort(function (a, b) { return b.doc.baseTier - a.doc.baseTier; });
      else items.sort(function (a, b) { return (b.doc.date || '').localeCompare(a.doc.date || ''); });
      var href = c.key === 'documents' ? SD.pageUrl('search.html', { scope: 'documents' })
        : c.key === 'consultations' ? SD.pageUrl('search.html', { scope: 'consultations' }) : null;
      html += '<section class="browse-card"><h3><span>' + esc(c.label) + '</span><span class="n">' + r.tabCounts[c.key] + '</span></h3><ul>' +
        items.slice(0, 4).map(function (h) { return '<li><a href="' + h.doc.url + '">' + esc(h.doc.title) + '</a></li>'; }).join('') + '</ul>' +
        (href ? '<a class="btn btn-secondary btn-small" href="' + href + '">Open ' + esc(c.key === 'documents' ? 'the Document Centre' : 'Consultations') + '</a>'
          : '<button type="button" class="btn btn-secondary btn-small" data-type="' + c.key + '">Browse all ' + esc(c.label.toLowerCase()) + '</button>') +
        '</section>';
    });
    $('sr-browse').innerHTML = html + '</div>';
  }

  /* --- Events -------------------------------------------------------------- */
  function bind() {
    $('sr-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('sr-q').value.trim();
      update(function (s) {
        s.q = v; s.page = 1; s.raw = false;
        if (!s.scope) s.type = '';
      });
    });

    app.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t || !app.contains(t)) return;
      var act = t.getAttribute('data-action');

      if (t.hasAttribute('data-status')) {
        var sv = t.getAttribute('data-status');
        update(function (s) { s.filters.status = sv ? [sv] : []; s.page = 1; });
      } else if (t.hasAttribute('data-type')) {
        var type = t.getAttribute('data-type');
        update(function (s) { s.type = type; s.scope = ''; s.page = 1; });
      } else if (t.hasAttribute('data-page')) {
        update(function (s) { s.page = parseInt(t.getAttribute('data-page'), 10); });
        $('sr-count').focus();
        $('sr-count').scrollIntoView({ block: 'start' });
      } else if (t.hasAttribute('data-more')) {
        var key = t.getAttribute('data-more');
        ui.expanded[key] = !ui.expanded[key];
        render();
      } else if (act === 'raw') {
        update(function (s) { s.raw = true; });
      } else if (act === 'widen') {
        update(function (s) { s.scope = ''; s.type = ''; s.page = 1; });
        $('sr-count').focus();
      } else if (act === 'contracts') {
        update(function (s) { s.scope = 'contracts'; s.type = 'documents'; s.page = 1; });
        $('sr-count').focus();
      } else if (act === 'facet') {
        var k = t.getAttribute('data-key');
        var v = t.getAttribute('data-value');
        update(function (s) { s.filters[k] = s.filters[k].filter(function (x) { return x !== v; }); s.page = 1; });
        $('sr-count').focus();
      } else if (act === 'archived') {
        update(function (s) { s.archived = false; s.page = 1; });
        $('sr-count').focus();
      } else if (act === 'archived-on') {
        update(function (s) { s.archived = true; });
      } else if (act === 'clear') {
        update(function (s) {
          SD.FACET_KEYS.forEach(function (fk) { s.filters[fk] = []; });
          s.archived = false; s.page = 1;
        });
        $('sr-count').focus();
      } else if (act === 'all-types') {
        update(function (s) { s.type = ''; s.scope = ''; s.page = 1; });
      } else if (t.id === 'sr-copy') {
        copyLink();
      } else if (act === 'year-reset') {
        update(function (s) { s.filters.year = []; s.page = 1; });
        var fr = $('yr-from'); if (fr) fr.focus();
      }
    });

    app.addEventListener('change', function (e) {
      var t = e.target;
      if (t.matches('input[type="checkbox"][data-key]')) {
        var k = t.getAttribute('data-key');
        update(function (s) {
          var cur = s.filters[k] || [];
          s.filters[k] = t.checked ? cur.concat([t.value]) : cur.filter(function (x) { return x !== t.value; });
          s.page = 1;
        });
      } else if (t.hasAttribute('data-yr')) {
        var g = t.closest('.year-facet');
        var lo = parseInt($('yr-from').value, 10);
        var hi = parseInt($('yr-to').value, 10);
        if (lo > hi) { var tmp = lo; lo = hi; hi = tmp; }
        var full = lo === parseInt(g.getAttribute('data-min'), 10) && hi === parseInt(g.getAttribute('data-max'), 10);
        update(function (s) { s.filters.year = full ? [] : [lo === hi ? String(lo) : lo + '-' + hi]; s.page = 1; });
      } else if (t.id === 'sr-sort') {
        update(function (s) { s.sort = t.value; s.page = 1; });
      } else if (t.id === 'sr-archived') {
        update(function (s) { s.archived = t.checked; s.page = 1; });
      }
    });

    /* Filter within a long facet: hides options client-side, no re-render.
       The year slider updates its readout while dragging and applies on
       release. */
    app.addEventListener('input', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-yr')) {
        var f = $('yr-from'), to = $('yr-to');
        if (parseInt(f.value, 10) > parseInt(to.value, 10)) {
          if (t === f) f.value = to.value; else to.value = f.value;
        }
        var g = t.closest('.year-facet');
        var mn = parseInt(g.getAttribute('data-min'), 10), mx = parseInt(g.getAttribute('data-max'), 10);
        var pc = function (v) { return mx === mn ? 0 : (v - mn) / (mx - mn) * 100; };
        var sl = g.querySelector('.yr-slider');
        sl.style.setProperty('--from', pc(+f.value) + '%');
        sl.style.setProperty('--to', pc(+to.value) + '%');
        g.querySelectorAll('.yr-bar').forEach(function (bar, i) {
          var y = mn + i;
          bar.classList.toggle('on', y >= +f.value && y <= +to.value);
        });
        $('yr-readout').querySelector('strong').innerHTML = f.value + (f.value !== to.value ? ' &ndash; ' + to.value : '');
        return;
      }
      if (!t.hasAttribute('data-facet-filter')) return;
      var group = t.closest('.facet');
      var nq = SD.norm(t.value);
      group.querySelectorAll('.facet-opt').forEach(function (opt) {
        var match = !nq || (' ' + opt.getAttribute('data-v')).indexOf(' ' + nq) >= 0;
        opt.hidden = nq ? !match : opt.hasAttribute('data-extra') && !ui.expanded[group.getAttribute('data-facet')];
      });
    });

    app.addEventListener('toggle', function (e) {
      if (e.target.id === 'facet-panel') ui.panelOpen = e.target.open;
    }, true);

    window.addEventListener('popstate', function () {
      state = SD.readState();
      render();
    });
  }

  function copyLink() {
    var done = function () {
      $('sr-copied').textContent = 'Link copied. Anyone who opens it sees this exact search.';
      window.setTimeout(function () { $('sr-copied').textContent = ''; }, 4000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(window.location.href).then(done, function () {
        $('sr-copied').textContent = window.location.href;
      });
    } else {
      $('sr-copied').textContent = window.location.href;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    app = $('search-app');
    if (!app) return;
    state = SD.readState();
    bind();
    commit(false);
  });
})();
