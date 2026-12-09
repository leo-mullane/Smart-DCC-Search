/* ==========================================================================
   typeahead.js — suggestions as the visitor types (R18).

   Attaches to any input[data-typeahead]. data-scope narrows it:
     (none)          whole site
     documents       Document Centre: a topic or type filters documents
     consultations   Consultations listing
     contracts       contracts search

   Order: references (when the box holds one), then topics and document
   types, then key pages, then documents, so "comms" offers the
   Communications hubs and networks topic and the Communications Hub page
   before any document. Keyboard: Up/Down, Enter, Escape.
   ========================================================================== */

(function () {
  'use strict';

  var SD = window.SD;
  if (!SD) return;
  var uid = 0;

  function hrefFor(item, scope) {
    if (item.kind === 'facet') {
      var p = {};
      if (scope) p.scope = scope;
      else if (item.key === 'doctype' || item.key === 'ry') p.scope = 'documents';
      else if (item.key === 'status') p.scope = 'consultations';
      p[item.key] = item.value;
      return SD.pageUrl('search.html', p);
    }
    if (item.kind === 'doc') {
      if (item.doc.cat === 'documents') return SD.pageUrl('search.html', scope ? { scope: scope, q: item.doc.ref || item.label } : { q: item.doc.ref || item.label });
      return item.doc.url;
    }
    if (item.kind === 'all') {
      var a = { q: item.q };
      if (scope) a.scope = scope;
      return SD.pageUrl('search.html', a);
    }
    return '#';
  }

  function markPrefix(label, q) {
    var nq = SD.norm(q);
    var nl = SD.norm(label);
    var idx = (' ' + nl).indexOf(' ' + nq);
    /* norm() keeps length for plain labels, so the index maps back. */
    if (idx < 0 || nl.length !== label.length) return SD.esc(label);
    return SD.esc(label.slice(0, idx)) + '<mark>' + SD.esc(label.slice(idx, idx + nq.length)) + '</mark>' + SD.esc(label.slice(idx + nq.length));
  }

  var ALL_LABEL = { '': 'Search everything for ‘', documents: 'Search documents for ‘', consultations: 'Search consultations for ‘', contracts: 'Search contracts for ‘' };

  function attach(input) {
    var scope = '';
    function readScope() { scope = input.getAttribute('data-scope') || ''; }
    var wrap = input.closest('.ta-wrap') || input.parentElement;
    var listId = 'ta-list-' + (++uid);
    var list = document.createElement('ul');
    list.className = 'ta-list';
    list.id = listId;
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', 'Suggestions');
    list.hidden = true;
    wrap.appendChild(list);

    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', listId);

    var options = [];
    var active = -1;

    function close() {
      list.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      active = -1;
    }

    function setActive(i) {
      options.forEach(function (o, n) { o.el.setAttribute('aria-selected', n === i ? 'true' : 'false'); });
      active = i;
      if (i >= 0) {
        input.setAttribute('aria-activedescendant', options[i].el.id);
        options[i].el.scrollIntoView({ block: 'nearest' });
      } else {
        input.removeAttribute('aria-activedescendant');
      }
    }

    function render() {
      readScope();
      var q = input.value.trim();
      list.innerHTML = '';
      options = [];
      active = -1;
      if (SD.norm(q).length < 2) { close(); return; }
      SD.suggest(q, scope).forEach(function (g) {
        var head = document.createElement('li');
        head.className = 'ta-group';
        head.setAttribute('role', 'presentation');
        head.textContent = g.label;
        list.appendChild(head);
        g.items.forEach(function (item) { addOption(item, q); });
      });
      addOption({ kind: 'all', q: q, label: (ALL_LABEL[scope] || ALL_LABEL['']) + q + '’', detail: 'Enter' }, null, true);
      list.hidden = false;
      place();
      input.setAttribute('aria-expanded', 'true');
    }

    function addOption(item, q, isAll) {
      var li = document.createElement('li');
      li.className = 'ta-option' + (isAll ? ' ta-all' : '');
      li.id = listId + '-' + options.length;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      var label = isAll ? SD.esc(item.label) : markPrefix(item.label, q);
      var via = item.via ? '<span class="ta-via">matches ‘' + SD.esc(item.via) + '’</span>' : '';
      li.innerHTML = '<span>' + label + via + '</span><span class="ta-detail">' + SD.esc(item.detail || '') + '</span>';
      var href = hrefFor(item, scope);
      li.addEventListener('mousedown', function (e) { e.preventDefault(); window.location.href = href; });
      list.appendChild(li);
      options.push({ el: li, href: href });
    }

    /* Fixed to the viewport, so a panel with its own scroll area (the search
       overlay) cannot cut the list short. */
    function place() {
      if (list.hidden) return;
      var r = input.getBoundingClientRect();
      list.style.position = 'fixed';
      list.style.left = r.left + 'px';
      list.style.width = r.width + 'px';
      list.style.right = 'auto';
      list.style.top = (r.bottom + 4) + 'px';
      list.style.maxHeight = Math.max(240, window.innerHeight - r.bottom - 16) + 'px';
    }
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);

    input.addEventListener('input', render);
    input.addEventListener('focus', function () { if (input.value.trim() && document.activeElement === input && input.dataset.touched) render(); });
    input.addEventListener('keydown', function () { input.dataset.touched = '1'; }, true);
    input.addEventListener('blur', function () { window.setTimeout(close, 120); });
    input.addEventListener('keydown', function (e) {
      if (list.hidden) {
        if (e.key === 'ArrowDown' && input.value.trim()) { render(); e.preventDefault(); }
        return;
      }
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive((active + 1) % options.length); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active <= 0 ? options.length - 1 : active - 1); }
      else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); window.location.href = options[active].href; }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('input[data-typeahead]').forEach(attach);
    /* Opening the search overlay puts the cursor in the box. */
    document.querySelectorAll('[data-modal-open="search-overlay"]').forEach(function (t) {
      t.addEventListener('click', function () {
        window.setTimeout(function () {
          var i = document.getElementById('overlay-q');
          if (i) i.focus();
        }, 30);
      });
    });
  });
})();
