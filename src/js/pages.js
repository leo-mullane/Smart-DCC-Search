/* ==========================================================================
   pages.js — the placeholder destination page and the configuration view.

   Pages, consultations and news exist today and are NOT changed by this
   work. In the prototype they are placeholders, so search has somewhere to
   land. The configuration view renders SD_DATA.CONFIG live (R28).
   ========================================================================== */

(function () {
  'use strict';

  var SD = window.SD;
  var D = window.SD_DATA;
  if (!SD || !D) return;
  var C = D.CONFIG;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return SD.esc(s); }
  function param(k) { return new URLSearchParams(window.location.search).get(k); }

  function renderPlaceholder(host) {
    var d = SD.byId[param('id')] || SD.byId['communications-hub'];
    var crumbLabel = d.cat === 'consultations' ? 'Consultations' : d.cat === 'news' ? 'News' : d.cat === 'events' ? 'Events' : (d.section || 'Pages');
    var crumbHref = d.cat === 'consultations' ? SD.pageUrl('search.html', { scope: 'consultations' }) : SD.pageUrl('search.html', { type: d.cat });
    document.title = d.title + ' — Smart DCC search prototype';
    host.innerHTML =
      '<nav class="breadcrumb" aria-label="Breadcrumb"><ul class="breadcrumb-list">' +
      '<li class="breadcrumb-item"><a href="' + SD.pageUrl('home.html') + '">Home</a></li>' +
      '<li class="breadcrumb-item"><a href="' + crumbHref + '">' + esc(crumbLabel) + '</a></li>' +
      '<li class="breadcrumb-item" aria-current="page">' + esc(d.title) + '</li></ul></nav>' +
      '<h1>' + esc(d.title) + '</h1>' +
      '<p class="wf-meta">' + esc(d.typeLabel) + (d.meta && d.meta.length ? ' · ' + d.meta.map(esc).join(' · ') : '') + '</p>' +
      '<p class="page-intro">' + esc(d.summary) + '</p>' +
      '<div class="wf-placeholder unchanged">Existing ' + esc(d.typeLabel.toLowerCase()) + ' template &mdash; layout and content unchanged by the search work</div>';
  }

  function table(head, rows) {
    return '<table class="wf-hub-table"><thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }

  function renderConfig(host) {
    var html = '';
    html += '<h2 class="section-title" id="cfg-tiers">Ranking by kind of content</h2>' +
      '<p>A result&rsquo;s match score is multiplied by its tier, so a key page outranks a passing mention elsewhere. Contracts are weighted well down unless the search is plainly for a contract: a contract reference, a supplier name, or one of the words listed below. Then they rank as ordinary documents (&times;' + C.contractTierWhenIntended + ').</p>' +
      table(['Kind of content', 'Multiplier'], Object.keys(C.tiers).map(function (k) { return [esc(k), '&times;' + C.tiers[k]]; })) +
      '<p class="wf-meta">Words that signal a contract search: ' + C.contractIntent.map(esc).join(', ') + '.</p>';

    html += '<h2 class="section-title" id="cfg-weights">Where the words match</h2>' +
      table(['Field', 'Weight'], [
        ['Title', C.weights.title], ['Topics, type, reference and supplier', C.weights.tags], ['Summary', C.weights.summary],
        ['Document text', C.weights.body], ['Exact title match (bonus)', '+' + C.weights.exactTitle], ['Title starts with the search (bonus)', '+' + C.weights.titlePrefix],
        ['Exact reference match', C.weights.reference + ' (always first)']
      ]);

    html += '<h2 class="section-title" id="cfg-refs">Reference formats</h2>' +
      table(['Format', 'Pattern', 'Example'], C.referencePatterns.map(function (p) {
        return [esc(p.label), '<code>' + esc(p.pattern) + '</code>', p.label === 'Contract reference' ? 'DCCT0373, dcct 373, or 0373 alone' : 'RY2627'];
      }));

    html += '<h2 class="section-title" id="cfg-synonyms">Synonyms and abbreviations</h2>' +
      '<p>Each row is a group of terms that find each other. Results say when a synonym was used.</p>' +
      table(['Group', 'Terms'], C.synonyms.map(function (g) { return [esc(g[0]), g.map(esc).join(', ')]; }));

    html += '<h2 class="section-title" id="cfg-bestbets">Promoted results</h2>' +
      table(['Search', 'Pinned first'], Object.keys(C.bestBets).map(function (k) {
        var d = SD.byId[C.bestBets[k]];
        return [esc(k), d ? esc(d.title) + ' <span class="wf-meta">(' + esc(d.typeLabel) + ')</span>' : '&ndash;'];
      }));

    html += '<h2 class="section-title" id="cfg-facets">Filters</h2>' +
      table(['Filter', 'Where the values come from', 'Shown on'], C.facets.map(function (f) {
        var on = Object.keys(C.facetsFor).filter(function (t) { return C.facetsFor[t].indexOf(f.key) >= 0; })
          .map(function (t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : 'All results'; });
        return [esc(f.label), esc(f.source), esc(on.join(', '))];
      }));

    html += '<h2 class="section-title" id="cfg-categories">Today&rsquo;s Document Centre categories</h2>' +
      '<p>Each existing category opens a combination of the new filters, so familiar routes keep working.</p>' +
      table(['Category', 'Opens'], C.categoryMap.map(function (row) {
        var m = row[1];
        var parts = [];
        Object.keys(m).forEach(function (k) {
          if (k === 'q') parts.push('search for &lsquo;' + esc(m.q) + '&rsquo;');
          else if (k === 'scope') parts.push('the contracts search');
          else parts.push(esc((C.facets.filter(function (f) { return f.key === k; })[0] || { label: k }).label) + ': ' + m[k].map(esc).join(' or '));
        });
        return [esc(row[0]), parts.join('; ') || 'All documents (needs review)'];
      }));

    html += '<h2 class="section-title" id="cfg-titles">Display titles</h2>' +
      '<p>Applied to what search shows, never to the file itself. Example: <code>' + esc(D.CONTRACTS[1].file) + '</code> shows as <strong>' + esc(SD.cleanTitle(D.CONTRACTS[1].file)) + '</strong>, labelled Redacted.</p>' +
      table(['Rule', 'Pattern'], C.titleCleanup.map(function (r) { return [esc(r.note), '<code>' + esc(r.find) + '</code>']; }));

    html += '<h2 class="section-title" id="cfg-suggested">Suggested searches</h2>' +
      '<p>Chosen by editors, never generated from what people search for: ' + C.suggested.map(esc).join(', ') + '.</p>';
    host.innerHTML = html;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var p = $('placeholder-app');
    if (p) renderPlaceholder(p);
    var c = $('config-app');
    if (c) renderConfig(c);
    /* Mobile menu toggle for the existing header. */
    var toggle = document.querySelector('.menu-toggle');
    var menu = $('primary-menu');
    if (toggle && menu) {
      toggle.addEventListener('click', function () {
        var open = !menu.classList.contains('is-open');
        menu.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.textContent = open ? 'Close menu' : 'Menu';
      });
    }
    /* Curated suggestions in the search overlay. */
    document.querySelectorAll('[data-render="suggested"]').forEach(function (ul) {
      ul.innerHTML = C.suggested.map(function (s) {
        return '<li><a href="' + SD.pageUrl('search.html', { q: s }) + '">' + esc(s) + '</a></li>';
      }).join('');
    });
  });
})();
