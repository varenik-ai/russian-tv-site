/* 29.11.2026: каналы без рабочего источника — вместо плеера сообщение со ссылками на похожие каналы (запросы потока не идут).
   РЕН ТВ, Матч ТВ, Пятница!: fs.uplink.kz отвечает 403 с 23.11.2026, другого источника нет.
   Когда источник заработает: убрать канал из OFF здесь и из DEAD в tools/gen_noindex_dead.py и gen_internal_links.py, поднять ?v= в gen_noindex_dead.py.
   Работает на страницах этих каналов (перекрывает заставку плеера) и на главных (подменяет loadStream). */
(function () {
  var ENT = [['sts-live', 'СТС', 'STS'], ['tnt-live', 'ТНТ', 'TNT']], SPORT = [['viju-sport-live', 'Viju+ Sport', 'Viju+ Sport']];
  var OFF = { rentv: ['ren-tv-live', 'РЕН ТВ', 'REN TV', ENT], pyatnica: ['pyatnica-live', 'Пятница!', 'Pyatnica', ENT], matchtv: ['match-tv-live', 'Матч ТВ', 'Match TV', SPORT] };
  var en = /^\/en(\/|$)/.test(location.pathname);
  var STATUS = en ? 'Stream temporarily unavailable' : 'Трансляция временно недоступна';
  function box(id) {
    var c = OFF[id], d = document.createElement('div'); d.id = 'rtv-offline';
    d.style.cssText = 'position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:14px;text-align:center;background:#0d0d14';
    var links = c[3].map(function (a) {
      return '<a href="' + (en ? '/en/' : '/') + a[0] + '/" style="display:inline-block;margin:4px;padding:10px 22px;border-radius:999px;background:linear-gradient(145deg,#ff5a4a,#d52b1e);color:#fff;font-weight:800;font-size:14px;text-decoration:none">' + a[en ? 2 : 1] + ' →</a>';
    }).join('');
    d.innerHTML = '<div style="color:#e8e8f2;font-size:15px;max-width:520px;line-height:1.45">' +
      (en ? c[2] + ' is temporarily unavailable: its stream source is not responding. Watch meanwhile:' : c[1] + ' временно недоступен: источник трансляции не отвечает. Пока можно посмотреть:') +
      '</div><div>' + links + '</div>';
    return d;
  }
  function clear() { var o = document.getElementById('rtv-offline'); if (o) o.parentNode.removeChild(o); }
  function show(id) { var w = document.getElementById('player-wrap'); if (!w) return; clear(); w.appendChild(box(id)); }
  function status() { var st = document.getElementById('status'); if (st) st.textContent = STATUS; }
  // страница канала
  var m = location.pathname.match(/\/([a-z0-9-]+)\/(index\.html)?$/), slug = m && m[1], ov = document.getElementById('overlay');
  for (var id in OFF) if (OFF[id][0] === slug && ov) { ov.style.display = 'none'; show(id); status(); return; }
  // главные: любой запуск канала идёт через loadStream
  if (typeof window.loadStream !== 'function') return;
  var orig = window.loadStream;
  window.loadStream = function (ch, isRetry) {
    if (ch && OFF[ch.id]) {
      try { window.stopStream(); } catch (e) {}
      show(ch.id);
      try { window.setStatus(STATUS); } catch (e) { status(); }
      return;
    }
    clear();
    return orig.apply(this, arguments);
  };
  try { if (currentCh && OFF[currentCh.id]) window.loadStream(currentCh); } catch (e) {}   // канал открыт по ссылке ещё до подмены
})();
