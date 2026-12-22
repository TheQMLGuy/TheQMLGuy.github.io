/* The playable debates. Weigh every point, watch your scale tip, and see where you land.
   The pages are built by tools/build_debate.py; this script reads the data-* attributes it prints:
   #play-data (the camps), .argue[data-camp] (a camp's speech card, data-target for an attack),
   [data-play="matrix|versus|decide|spectrum"] (visuals that become playable), #play-gut and #play-verdict.
   Everything the reader does is kept in localStorage under "debate:<num>", so it survives a reload,
   and the debates index shows which camp each played debate tipped to. Without the script the page
   reads exactly as before. */
(function () {
  'use strict';

  var KEY = 'debate:';
  var MAX = 3; // weights a point can carry
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function load(num) {
    try { return JSON.parse(localStorage.getItem(KEY + num)) || {}; } catch (e) { return {}; }
  }
  function store(num, s) {
    try { localStorage.setItem(KEY + num, JSON.stringify(s)); } catch (e) { /* private mode: play without saving */ }
  }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function bump(node, cls) {
    if (reduceMotion || !node) return;
    node.classList.remove(cls);
    void node.offsetWidth; // restart the animation
    node.classList.add(cls);
  }

  var dataEl = document.getElementById('play-data');
  if (!dataEl) { indexBadges(); return; }

  var D = JSON.parse(dataEl.textContent);
  var camps = D.camps || [];
  if (!camps.length) return;
  var byId = {};
  camps.forEach(function (c) { byId[c.id] = c; });

  var S = load(D.num);
  S.w = S.w || {};       // point id -> weight 0..3
  S.needs = S.needs || {}; // scoreboard row -> 0..2
  S.spec = S.spec || {};   // spectrum index -> 0..100
  function save() {
    var t = tally();
    S.lead = t.total ? { id: t.lead.id, name: t.lead.name, tie: t.tie } : null;
    store(D.num, S);
  }

  /* ---------- the weight a point carries ---------- */

  function weighButton(w) {
    var b = el('button', 'weigh');
    b.type = 'button';
    b.innerHTML = '<i></i><i></i><i></i>';
    setWeigh(b, w);
    return b;
  }
  function setWeigh(b, w) {
    b.dataset.w = w;
    b.setAttribute('aria-label', w ? 'Weight ' + w + ' of ' + MAX + '. Press to add weight.' : 'Weigh this point');
    b.title = w ? w + ' of ' + MAX + ' weights. Tap again for more, a fourth time to clear.' : 'Tap to give this point weight';
  }

  // every point in a camp's speech card
  var points = []; // {id, camp, card, li, targets}
  document.querySelectorAll('.argue[data-camp]').forEach(function (card) {
    var camp = card.dataset.camp;
    var targets = (card.dataset.target || '').split(' ').filter(Boolean);
    var lis = card.querySelectorAll('li');
    var total = el('span', 'argue__weight', '');
    card.querySelector('.argue__who').appendChild(total);
    card._total = total;
    lis.forEach(function (li, i) {
      var id = 'a' + card.dataset.card + '-' + i;
      var w = S.w[id] || 0;
      var b = weighButton(w);
      li.dataset.w = w;
      li.appendChild(b);
      var p = { id: id, camp: camp, card: card, li: li, targets: targets, text: li.textContent.trim() };
      points.push(p);
      b.addEventListener('click', function () {
        var nw = ((S.w[id] || 0) + 1) % (MAX + 1);
        if (nw) S.w[id] = nw; else delete S.w[id];
        li.dataset.w = nw;
        setWeigh(b, nw);
        bump(b, 'is-dropped');
        save();
        render();
        if (nw) {
          bump(pans[camp], 'is-gaining');
          targets.forEach(function (t) { bump(pans[t], 'is-hit'); });
        }
      });
    });
  });
  if (!points.length) return;

  function tally() {
    var support = {}, hits = {};
    camps.forEach(function (c) { support[c.id] = 0; hits[c.id] = 0; });
    var weighed = 0, total = 0;
    points.forEach(function (p) {
      var w = S.w[p.id] || 0;
      if (!w) return;
      weighed++; total += w;
      support[p.camp] += w;
      p.targets.forEach(function (t) { if (t in hits) hits[t] += w; });
    });
    var ranked = camps.slice().sort(function (a, b) { return support[b.id] - support[a.id]; });
    var lead = ranked[0];
    var tie = ranked.length > 1 && support[ranked[1].id] === support[lead.id];
    return { support: support, hits: hits, weighed: weighed, total: total, ranked: ranked, lead: lead, tie: tie };
  }

  /* ---------- your scale: the dock along the bottom ---------- */

  var dock = el('aside', 'scale');
  dock.setAttribute('aria-label', 'Your scale');
  dock.innerHTML =
    '<div class="scale__head"><span class="scale__title">Your scale</span><span class="scale__count"></span>' +
    '<button type="button" class="scale__fold" aria-expanded="true" title="Fold the scale away">fold</button></div>' +
    '<ol class="scale__pans"></ol>' +
    '<p class="scale__hint">Tap the plates beside any point to give it weight.</p>';
  var pansEl = dock.querySelector('.scale__pans');
  var pans = {};
  camps.forEach(function (c) {
    var li = el('li', 'pan ' + c.side);
    li.dataset.camp = c.id;
    li.innerHTML = '<span class="pan__name">' + esc(c.name) + '</span><span class="pan__beam"><i></i></span><b class="pan__n">0</b>';
    pansEl.appendChild(li);
    pans[c.id] = li;
  });
  document.body.appendChild(dock);
  var fold = dock.querySelector('.scale__fold');
  fold.addEventListener('click', function () {
    var folded = dock.classList.toggle('is-folded');
    fold.setAttribute('aria-expanded', String(!folded));
    fold.textContent = folded ? 'your scale' : 'fold';
  });
  // the scale rides along only while you're inside the debate, and steps aside for the verdict,
  // which shows the same scale full size
  var article = document.querySelector('.debate');
  var verdictEl = document.getElementById('play-verdict');
  if (article && 'IntersectionObserver' in window) {
    var inDebate = false, atVerdict = false;
    var place = function () { dock.classList.toggle('is-out', !inDebate || atVerdict); };
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { inDebate = e.isIntersecting; });
      place();
    }, { rootMargin: '-35% 0px -20% 0px' }).observe(article);
    if (verdictEl) new IntersectionObserver(function (es) {
      es.forEach(function (e) { atVerdict = e.isIntersecting; });
      place();
    }, { rootMargin: '0px 0px -10% 0px' }).observe(verdictEl);
  }

  function renderDock(t) {
    var max = Math.max.apply(null, camps.map(function (c) { return t.support[c.id]; }).concat([1]));
    camps.forEach(function (c) {
      var pan = pans[c.id];
      var s = t.support[c.id];
      pan.querySelector('.pan__beam i').style.width = (100 * s / max) + '%';
      pan.querySelector('.pan__n').textContent = s;
      pan.classList.toggle('is-lead', t.total > 0 && s === t.support[t.lead.id] && s > 0);
      pan.title = c.name + ': ' + s + ' weight' + (s === 1 ? '' : 's') + (t.hits[c.id] ? ', hit by ' + t.hits[c.id] + ' from attacks you found convincing' : '');
    });
    dock.querySelector('.scale__count').textContent = t.weighed + ' of ' + points.length + ' points weighed';
    dock.classList.toggle('is-empty', !t.total);
  }

  function renderCards() {
    document.querySelectorAll('.argue[data-camp]').forEach(function (card) {
      var sum = 0;
      card.querySelectorAll('li').forEach(function (li) { sum += +li.dataset.w || 0; });
      card._total.textContent = sum ? sum + ' weight' + (sum === 1 ? '' : 's') : '';
      card.classList.toggle('is-weighed', sum > 0);
    });
  }

  /* ---------- the bet: before you read ---------- */

  var gut = document.getElementById('play-gut');
  function renderGut() {
    if (!gut) return;
    gut.hidden = false;
    var picked = S.gut && byId[S.gut];
    gut.innerHTML =
      '<div class="play-gut__text"><p class="label">Before you read</p>' +
      '<h2 class="heading-1">' + (picked ? 'You bet on ' + esc(picked.name) + '.' : S.gut === 'none' ? 'No bet. Let the points decide.' : 'Who do you think wins?') + '</h2>' +
      '<p>' + (S.gut ? 'Now read every round, and weigh each point that lands. At the end, your verdict puts your gut against your scale.'
        : 'Place a bet on one camp now. Then weigh each point as you read, and see whether the points agree with your gut.') + '</p></div>' +
      '<div class="play-gut__bets" role="group" aria-label="Bet on a camp"></div>';
    var bets = gut.querySelector('.play-gut__bets');
    camps.forEach(function (c) {
      var b = el('button', 'q-btn q-btn-s ' + (S.gut === c.id ? 'q-btn-act' : 'q-btn-plain'), esc(c.name));
      b.type = 'button';
      b.setAttribute('aria-pressed', String(S.gut === c.id));
      b.addEventListener('click', function () { S.gut = c.id; save(); renderGut(); render(); });
      bets.appendChild(b);
    });
    var skip = el('button', 'q-btn q-btn-ghost q-btn-s', S.gut ? 'change my bet' : 'no idea yet');
    skip.type = 'button';
    skip.addEventListener('click', function () { S.gut = S.gut ? null : 'none'; if (!S.gut) delete S.gut; save(); renderGut(); render(); });
    bets.appendChild(skip);
  }

  /* ---------- the verdict: just before "Still confused?" ---------- */

  var verdict = document.getElementById('play-verdict');
  function renderVerdict(t) {
    if (!verdict) return;
    verdict.hidden = false;
    var html = '<p class="label">Your verdict</p>';
    if (!t.total) {
      html += '<h2 class="play-verdict__line">Nothing weighed yet.</h2>' +
        '<p>Scroll back up and tap the plates beside the points that land. The verdict writes itself from what you weigh.</p>';
      verdict.innerHTML = html;
      return;
    }
    var lead = t.lead;
    html += '<h2 class="play-verdict__line">' + (t.tie
      ? 'Dead heat: ' + esc(t.ranked.filter(function (c) { return t.support[c.id] === t.support[lead.id]; }).map(function (c) { return c.name; }).join(' and ')) + '.'
      : 'Your scale tips to ' + esc(lead.name) + '.') + '</h2>';
    // the full scale, large
    var max = t.support[lead.id] || 1;
    html += '<ol class="play-verdict__scale">' + t.ranked.map(function (c) {
      var s = t.support[c.id];
      return '<li class="' + (s === max && s > 0 ? 'is-lead' : '') + '"><span>' + esc(c.name) + '</span><span class="pan__beam"><i style="width:' + (100 * s / max) + '%"></i></span><b>' + s + '</b></li>';
    }).join('') + '</ol>';
    // gut against scale
    var g = S.gut && byId[S.gut];
    if (g) {
      html += '<p class="play-verdict__gut">' + (g.id === lead.id && !t.tie
        ? 'You bet on <b>' + esc(g.name) + '</b>, and your gut held.'
        : 'You bet on <b>' + esc(g.name) + '</b>. The points you weighed say <b>' + esc(t.tie ? 'it is too close to call' : lead.name) + '</b>. Changed your mind, or are you still loyal?') + '</p>';
    }
    // the heaviest points
    var heavy = points.filter(function (p) { return S.w[p.id]; }).sort(function (a, b) { return S.w[b.id] - S.w[a.id]; }).slice(0, 3);
    html += '<h3>The points that carried the most weight</h3><ol class="play-verdict__heavy">' + heavy.map(function (p) {
      return '<li><span class="weigh is-static" data-w="' + S.w[p.id] + '" aria-label="' + S.w[p.id] + ' of 3"><i></i><i></i><i></i></span><span>' + esc(p.text) + ' <em>' + esc(byId[p.camp].name) + '</em></span></li>';
    }).join('') + '</ol>';
    // the camp the attacks hurt most
    var hurt = camps.slice().sort(function (a, b) { return t.hits[b.id] - t.hits[a.id]; })[0];
    if (t.hits[hurt.id]) html += '<p>Hardest hit: <b>' + esc(hurt.name) + '</b>. Attacks on it that you found convincing weighed ' + t.hits[hurt.id] + '.</p>';
    // what your needs say, if you set them on the scoreboard
    if (needsWinner) html += '<p>Your needs on the scoreboard pick <b>' + esc(needsWinner) + '</b>' + (needsWinner === lead.name ? ', the same camp your scale chose.' : ', not the camp your scale chose. The arguments and the needs pull different ways.') + '</p>';
    html += '<p class="play-verdict__end">This is your verdict, not the editor\'s. The debate stays open.</p>' +
      '<div class="play-verdict__acts"><button type="button" class="q-btn q-btn-plain q-btn-s" data-act="again">weigh it again</button>' +
      '<a class="q-btn q-btn-ghost q-btn-s" href="#play-gut">back to your bet</a></div>';
    verdict.innerHTML = html;
    verdict.querySelector('[data-act="again"]').addEventListener('click', function () {
      if (!window.confirm('Clear every weight you gave in this debate? Your bet stays.')) return;
      S.w = {};
      points.forEach(function (p) { p.li.dataset.w = 0; setWeigh(p.li.querySelector('.weigh'), 0); });
      save(); render();
    });
  }

  /* ---------- the scoreboard: how much does each need matter to you? ---------- */

  var needsWinner = null;
  var NEED_LABEL = ['skip', 'matters', 'crucial'];
  document.querySelectorAll('[data-play="matrix"]').forEach(function (table, ti) {
    var heads = Array.prototype.slice.call(table.querySelectorAll('thead th')).slice(1);
    var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
    rows.forEach(function (tr, ri) {
      var key = ti + ':' + ri;
      var b = el('button', 'need');
      b.type = 'button';
      tr.cells[0].appendChild(b);
      function set(n) {
        b.dataset.n = n;
        b.textContent = NEED_LABEL[n];
        b.setAttribute('aria-label', 'This need ' + (n === 0 ? 'does not matter' : n === 1 ? 'matters' : 'is crucial') + ' to me. Press to change.');
        tr.classList.toggle('is-skipped', n === 0);
        tr.classList.toggle('is-crucial', n === 2);
      }
      set(key in S.needs ? S.needs[key] : 1);
      b.addEventListener('click', function () {
        var n = ((+b.dataset.n) + 1) % 3;
        S.needs[key] = n;
        set(n); save(); score(); render();
      });
    });
    var foot = el('tfoot');
    var ftr = el('tr');
    ftr.appendChild(el('td', 'need-total__label', 'Your weighting'));
    var cells = heads.map(function () { var td = el('td', 'need-total'); ftr.appendChild(td); return td; });
    foot.appendChild(ftr);
    table.appendChild(foot);
    var fig = table.closest('figure');
    var hint = el('p', 'need-hint', 'Tap <b>matters</b> on each row to say how much that need weighs for you: skip, matters or crucial. The totals and the winner rebalance.');
    if (fig) fig.insertBefore(hint, fig.querySelector('.vis__cap'));
    function score() {
      var totals = heads.map(function () { return 0; });
      rows.forEach(function (tr, ri) {
        var n = +tr.cells[0].querySelector('.need').dataset.n;
        heads.forEach(function (h, ci) { totals[ci] += n * (+tr.cells[ci + 1].dataset.v || 0); });
      });
      var best = Math.max.apply(null, totals);
      var winners = [];
      totals.forEach(function (v, ci) {
        cells[ci].textContent = v;
        var win = v === best && best > 0;
        cells[ci].classList.toggle('is-best', win);
        heads[ci].classList.toggle('is-best', win);
        if (win) winners.push(heads[ci].textContent.trim());
      });
      var touched = Object.keys(S.needs).some(function (k) { return k.indexOf(ti + ':') === 0 && S.needs[k] !== 1; });
      needsWinner = touched && winners.length === 1 ? (byId[heads[totals.indexOf(best)].dataset.camp] || { name: winners[0] }).name : null;
    }
    score();
  });

  /* ---------- the two cases: weigh each pro and con ---------- */

  document.querySelectorAll('[data-play="versus"]').forEach(function (vs, vi) {
    vs.querySelectorAll('.side').forEach(function (side, si) {
      var net = el('p', 'side__net', '');
      side.appendChild(net);
      function sum() {
        var pro = 0, con = 0;
        side.querySelectorAll('li').forEach(function (li) {
          var w = +li.dataset.w || 0;
          if (li.classList.contains('con')) con += w; else pro += w;
        });
        net.innerHTML = pro || con ? 'for you: <b>+' + pro + '</b> against <b>&minus;' + con + '</b> = <b class="' + (pro - con >= 0 ? 'up' : 'down') + '">' + (pro - con > 0 ? '+' : pro - con < 0 ? '&minus;' : '') + Math.abs(pro - con) + '</b>' : 'weigh the pros and cons that matter to you';
      }
      side.querySelectorAll('li').forEach(function (li, i) {
        var id = 'v' + vi + '-' + si + '-' + i;
        var w = S.w[id] || 0;
        li.dataset.w = w;
        var b = weighButton(w);
        li.appendChild(b);
        b.addEventListener('click', function () {
          var nw = ((S.w[id] || 0) + 1) % (MAX + 1);
          if (nw) S.w[id] = nw; else delete S.w[id];
          li.dataset.w = nw;
          setWeigh(b, nw);
          bump(b, 'is-dropped');
          save(); sum();
        });
      });
      sum();
    });
  });

  /* ---------- the decision tree: walk it one question at a time ---------- */

  document.querySelectorAll('[data-play="decide"]').forEach(function (tree) {
    var root = tree.querySelector(':scope > .q');
    var rootList = tree.querySelector(':scope > ul');
    if (!root || !rootList) return;
    var play = el('div', 'decide__play');
    var toggle = el('button', 'q-btn q-btn-ghost q-btn-s decide__toggle', 'show the whole tree');
    toggle.type = 'button';
    tree.classList.add('is-playing');
    tree.appendChild(play);
    tree.parentNode.insertBefore(toggle, tree.nextSibling);
    toggle.addEventListener('click', function () {
      var playing = tree.classList.toggle('is-playing');
      toggle.textContent = playing ? 'show the whole tree' : 'walk it step by step';
    });
    function step(question, list, trail) {
      play.innerHTML = '';
      if (trail.length) {
        play.appendChild(el('p', 'decide__trail', trail.map(esc).join(' <span aria-hidden="true">&rarr;</span> ')));
      }
      play.appendChild(el('p', 'decide__ask', question));
      var opts = el('div', 'decide__opts');
      Array.prototype.forEach.call(list.children, function (li) {
        var a = li.querySelector(':scope > .a');
        var b = el('button', 'q-btn q-btn-plain q-btn-s', a ? a.innerHTML : li.innerHTML);
        b.type = 'button';
        b.addEventListener('click', function () {
          var nextQ = li.querySelector(':scope > .q');
          var nextList = li.querySelector(':scope > ul');
          var r = li.querySelector(':scope > .r');
          var t2 = trail.concat([a ? a.textContent : '']);
          if (nextQ && nextList) return step(nextQ.innerHTML, nextList, t2);
          play.innerHTML = '';
          play.appendChild(el('p', 'decide__trail', t2.map(esc).join(' <span aria-hidden="true">&rarr;</span> ')));
          play.appendChild(el('p', 'decide__result', r ? r.innerHTML : (nextQ ? nextQ.innerHTML : '')));
          var again = el('button', 'q-btn q-btn-ghost q-btn-s', 'start over');
          again.type = 'button';
          again.addEventListener('click', function () { step(root.innerHTML, rootList, []); });
          play.appendChild(again);
          bump(play.querySelector('.decide__result'), 'is-dropped');
        });
        opts.appendChild(b);
      });
      play.appendChild(opts);
    }
    step(root.innerHTML, rootList, []);
  });

  /* ---------- the spectrum: where do you sit? ---------- */

  document.querySelectorAll('[data-play="spectrum"]').forEach(function (spec, si) {
    var axis = spec.querySelector('.spec__axis');
    if (!axis) return;
    var pin = el('div', 'spec__you', '<span>you</span>');
    pin.setAttribute('role', 'slider');
    pin.setAttribute('aria-label', 'Where you sit on this line');
    pin.setAttribute('aria-valuemin', '0');
    pin.setAttribute('aria-valuemax', '100');
    pin.tabIndex = 0;
    axis.appendChild(pin);
    var hint = el('p', 'spec__hint', 'Where do you sit? Tap the line, or drag the pin.');
    spec.appendChild(hint);
    function place(v, keep) {
      v = Math.max(0, Math.min(100, Math.round(v)));
      pin.style.left = v + '%';
      pin.hidden = false;
      pin.setAttribute('aria-valuenow', String(v));
      if (keep) { S.spec[si] = v; save(); }
    }
    if (si in S.spec) place(S.spec[si]); else pin.hidden = true;
    function fromEvent(e) {
      var r = axis.getBoundingClientRect();
      return 100 * (e.clientX - r.left) / r.width;
    }
    var dragging = false;
    axis.addEventListener('pointerdown', function (e) {
      e.preventDefault(); // a drag moves the pin, it doesn't select the labels
      dragging = true;
      axis.setPointerCapture(e.pointerId);
      place(fromEvent(e), true);
    });
    axis.addEventListener('pointermove', function (e) { if (dragging) place(fromEvent(e), true); });
    axis.addEventListener('pointerup', function () { dragging = false; });
    pin.addEventListener('keydown', function (e) {
      var v = si in S.spec ? S.spec[si] : 50;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { place(v - 5, true); e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { place(v + 5, true); e.preventDefault(); }
    });
  });

  /* ---------- draw everything ---------- */

  function render() {
    var t = tally();
    renderDock(t);
    renderCards();
    renderVerdict(t);
  }
  renderGut();
  render();

  /* ---------- the debates index: which camp each played debate tipped to ---------- */

  function indexBadges() {
    document.querySelectorAll('a.q-tile[href^="debate-"]').forEach(function (a) {
      var m = a.getAttribute('href').match(/^debate-(\d{3})/);
      if (!m) return;
      var s = load(m[1]);
      if (!s.lead) return;
      var meta = a.querySelector('.q-tile-meta');
      var badge = el('span', 'play-badge', s.lead.tie ? 'your scale: a dead heat' : 'your scale: ' + esc(s.lead.name));
      if (meta) meta.insertBefore(badge, meta.querySelector('.go')); else a.appendChild(badge);
    });
  }
})();
