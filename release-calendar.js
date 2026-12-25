/* Stranded Games: Survival Radar release calendar (v2, 24 Dec 2026).
   Reads the dated games from the Radar's own release tables (.sgrt table rows: game link, "Jan 19, 2027", "Dec 21, 2026" checked).
   Falls back to the older plain list (ul.sgcal-data > li "Title|YYYY-MM-DD|/slug|YYYY-MM-DD checked") until the page has the tables.
   Also adds filter buttons above the tables (All, Exact date, Release window, No date yet). Without this script every table simply shows.
   lets the visitor tick games, and builds an .ics file in the browser. No outside requests; nothing the visitor does is sent anywhere.
   Placeholder: <div class="sgcal-tool">fallback text</div> plus the hidden ul.sgcal-data list. */
(function () {
  var CSS = '.sgcal{border:2px solid #16170F;border-radius:6px;background:#F3F2ED;padding:16px;margin:12px 0}' +
    '.sgcal h3{margin:0 0 4px;font-family:"Big Shoulders Display",Impact,sans-serif;font-weight:900;text-transform:uppercase}' +
    '.sgcal p{margin:0 0 10px}.sgcal ul{list-style:none;padding:0;margin:0 0 12px}' +
    '.sgcal li label{display:flex;gap:10px;align-items:center;min-height:44px;padding:4px 0;border-bottom:1px solid #E3E2DC;cursor:pointer}' +
    '.sgcal li input{width:22px;height:22px;accent-color:#FF7A1A;flex:0 0 auto}.sgcal li .d{margin-left:auto;font-weight:700;white-space:nowrap}' +
    '.sgcal .row{display:flex;flex-wrap:wrap;gap:8px}.sgcal button{min-height:44px;padding:10px 16px;border-radius:4px;border:2px solid #16170F;font-weight:800;cursor:pointer;background:#fff;color:#1C1E19}' +
    '.sgcal button.go{background:#FF7A1A;color:#1A0D00}.sgcal button:disabled{opacity:.5;cursor:not-allowed}.sgcal .note{font-size:.85rem;opacity:.8;margin-top:10px}' +
    '.sgrt-bar{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}.sgrt-bar button{min-height:44px;padding:8px 14px;border-radius:4px;border:2px solid #16170F;background:#fff;color:#1C1E19;font-weight:700;cursor:pointer}' +
    '.sgrt-bar button[aria-pressed=true]{background:#16170F;color:#F3F2ED}.sgrt-bar button:focus-visible{outline:3px solid #FF7A1A;outline-offset:2px}.sgrt-off{display:none!important}';
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function nice(d) { var m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; var p = d.split('-'); return m[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; }
  function esc(s) { return String(s).replace(/[\\;,]/g, function (c) { return '\\' + c; }).replace(/\n/g, '\\n'); }
  // RFC 5545: fold content lines longer than 75 octets (UTF-8), continuation lines start with one space.
  function fold(line) {
    var enc = window.TextEncoder ? new TextEncoder() : null, out = [], cur = '', lim = 75;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i], next = cur + ch, n = enc ? enc.encode(next).length : next.length;
      if (n > lim) { out.push(cur); cur = ' ' + ch; lim = 75; } else cur = next;
    }
    out.push(cur); return out.join('\r\n');
  }
  function ics(games) {
    var now = new Date(), stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + '00Z';
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Stranded Games//Survival Radar//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Survival Radar (Stranded Games)'];
    games.forEach(function (g) {
      var d = g.date.replace(/-/g, ''), n = new Date(g.date + 'T00:00:00Z'); n.setUTCDate(n.getUTCDate() + 1);
      var end = n.getUTCFullYear() + pad(n.getUTCMonth() + 1) + pad(n.getUTCDate());
      L.push('BEGIN:VEVENT', 'UID:' + g.slug + '-' + d + '@strandedgames.com', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + end,
        'SUMMARY:' + esc(g.title + ' release'), 'DESCRIPTION:' + esc('Release date from the store page or studio, checked ' + nice(g.checked) + '. Dates can move: see https://strandedgames.com' + g.url),
        'URL:https://strandedgames.com' + g.url, 'TRANSP:TRANSPARENT', 'END:VEVENT');
    });
    L.push('END:VCALENDAR'); return L.map(fold).join('\r\n') + '\r\n';
  }
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function iso(t) { var m = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(t.trim()), k = m ? MONTHS.indexOf(m[1]) : -1; return k < 0 ? '' : m[3] + '-' + pad(k + 1) + '-' + pad(+m[2]); }
  function rows(scope) {
    var out = [];
    [].forEach.call(scope.querySelectorAll('.sgrt table tr'), function (tr) {
      var a = tr.querySelector('td a'), c = tr.querySelectorAll('td');
      if (!a || c.length < 3 || !iso(c[1].textContent)) return; // only exact days go in a calendar
      out.push([a.textContent.trim(), iso(c[1].textContent), new URL(a.getAttribute('href'), 'https://strandedgames.com').pathname, iso(c[2].textContent)]);
    });
    return out;
  }
  function filters() {
    var G = [].slice.call(document.querySelectorAll('.sgrt')), intro = document.querySelector('.sgrt-intro');
    if (!intro || G.length < 2 || document.querySelector('.sgrt-bar')) return;
    var bar = document.createElement('div'); bar.className = 'sgrt-bar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Show release dates');
    function add(label, pick) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', pick ? 'false' : 'true');
      b.addEventListener('click', function () {
        [].forEach.call(bar.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        G.forEach(function (g) { (g.closest('.custom-html-block') || g).classList.toggle('sgrt-off', !!pick && g !== pick); });
      });
      bar.appendChild(b);
    }
    add('All', null); G.forEach(function (g) { add(g.querySelector('h3').textContent.trim(), g); });
    intro.appendChild(bar);
  }
  function read(scope) {
    var out = [], today = new Date().toISOString().slice(0, 10);
    var list = rows(scope);
    if (!list.length) list = [].map.call(scope.querySelectorAll('.sgcal-data li'), function (li) { return li.textContent.split('|').map(function (x) { return x.trim(); }); });
    list.forEach(function (p) {
      if (p.length >= 4 && /^\d{4}-\d{2}-\d{2}$/.test(p[1]) && p[1] >= today) out.push({ title: p[0], date: p[1], url: p[2], slug: p[2].replace(/\W/g, ''), checked: p[3] });
    });
    return out.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  }
  function mount(el) {
    if (el.getAttribute('data-ready')) return; el.setAttribute('data-ready', '1');
    if (!document.getElementById('sgcal-css')) { var s = document.createElement('style'); s.id = 'sgcal-css'; s.textContent = CSS; document.head.appendChild(s); }
    filters();
    var games = read(document);
    if (!games.length) return; // keep the fallback text
    var box = document.createElement('div'); box.className = 'sgcal'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Release calendar');
    var h = '<h3>Add release dates to your calendar</h3><p>Tick the games you are waiting for, then download one calendar file (.ics) for Google Calendar, Apple Calendar or Outlook.</p><ul>';
    games.forEach(function (g, i) { h += '<li><label><input type="checkbox" value="' + i + '"><span>' + g.title.replace(/</g, '&lt;') + '</span><span class="d">' + nice(g.date) + '</span></label></li>'; });
    h += '</ul><div class="row"><button type="button" class="all">Select all</button><button type="button" class="go" disabled>Download calendar</button></div>' +
      '<p class="note">Dates come from each game\'s store page or studio and can move. We recheck them every week; the calendar file does not update itself, so download it again if a date changes. Nothing you select is sent anywhere.</p>';
    box.innerHTML = h; el.innerHTML = ''; el.appendChild(box);
    var go = box.querySelector('.go'), boxes = box.querySelectorAll('input');
    function sync() { go.disabled = ![].some.call(boxes, function (b) { return b.checked; }); }
    [].forEach.call(boxes, function (b) { b.addEventListener('change', sync); });
    box.querySelector('.all').addEventListener('click', function () { var all = ![].every.call(boxes, function (b) { return b.checked; }); [].forEach.call(boxes, function (b) { b.checked = all; }); sync(); });
    go.addEventListener('click', function () {
      var pick = [].filter.call(boxes, function (b) { return b.checked; }).map(function (b) { return games[+b.value]; });
      var blob = new Blob([ics(pick)], { type: 'text/calendar' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'survival-radar.ics'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      if (window.gtag) gtag('event', 'tool_use', { tool: 'release-calendar', games: pick.length });
    });
  }
  window.SGCal = { mount: mount, ics: ics, read: read };
  [].forEach.call(document.querySelectorAll('.sgcal-tool'), mount);
})();
