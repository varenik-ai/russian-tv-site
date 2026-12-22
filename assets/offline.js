/* 29.11.2026: каналы без рабочего источника — вместо плеера сообщение со ссылками на похожие каналы (запросы потока не идут).
   РЕН ТВ, Матч ТВ: fs.uplink.kz отвечает 403 с 23.11.2026; официальные эфиры на Rutube за пределами России закрыты правообладателем.
   01.12.2026: официальный встраиваемый плеер Rutube (rutube.ru/play/embed/<id>, проверено из Нидерландов):
     RT_MAIN — показывается сразу вместо нашего плеера (Пятница!: свой источник мёртв);
     RT_FALLBACK — запасной: если наш поток не дал кадра за заданное время (25 с, у каналов со своими запасными 55 с), плеер останавливается и показывается эфир Rutube.
   Когда источник заработает: убрать канал из OFF/RT_MAIN здесь и из DEAD в tools/gen_noindex_dead.py и gen_internal_links.py, поднять ?v= в gen_noindex_dead.py.
   Работает на страницах этих каналов и на главных (подменяет loadStream). */
(function () {
  var ENT = [['sts-live', 'СТС', 'STS'], ['tnt-live', 'ТНТ', 'TNT']], SPORT = [['viju-sport-live', 'Viju+ Sport', 'Viju+ Sport']];
  ENT = [['sts-live', 'СТС', 'STS'], ['tnt-live', 'ТНТ', 'TNT'], ['pyatnica-live', 'Пятница!', 'Pyatnica']];
  var FILM = [['viju-tv-live', 'Viju TV1000', 'Viju TV1000'], ['kinokomediya-live', 'Viju+ Premiere', 'Viju+ Premiere']];
  var OFF = { matchtv: ['match-tv-live', 'Матч ТВ', 'Match TV', SPORT],
    rodnoeKino: ['rodnoe-kino-live', 'Родное кино', 'Rodnoe Kino', FILM],
    kinoekshn: ['kino-ekshn-live', 'Кино Экшн', 'Kino Action', FILM],
    istoriya: ['istoriya-live', 'История', 'History', [['zoopark-live', 'Зоопарк', 'Zoo Park'], ['domashnie-zhivotnye-live', 'Домашние животные', 'Pets TV']]] };   // 01.12.2026: Ростелеком откатан (за пределами РФ — заставка Wink)
  var OFFICIAL = { rentv: 'https://rutube.ru/feeds/rentv/efir/', matchtv: 'https://matchtv.ru/video/channel/matchtv' };
  var RODNOE = { viju: ['viju-tv-live', 'viju-tv1000'], kinokomediya: ['kinokomediya-live', 'viju-plus-premiere'], vijuSport: ['viju-sport-live', 'viju-plus-sport'], zhivotnye: ['domashnie-zhivotnye-live', 'domashnie-zhivotnye'], zdorovoe: ['zdorovoe-tv-live', 'zdorovoe-tv'], muzykaPervogo: ['muzyka-pervogo-live', 'muzyka-pervogo'], domkino: ['dom-kino-live', 'dom-kino'],
    rentv: ['ren-tv-live', 'ren-tv'], spb: ['sankt-peterburg-live', 'sankt-peterburg'], mosfilm: ['mosfilm-live', 'mosfilm-zolotaya-kollektsiya'], zoopark: ['zoopark-live', 'zoopark'] };
  var RODNOE_EMBED = { muzykaPervogo: true, viju: true, kinokomediya: true, vijuSport: true, zdorovoe: true, zhivotnye: true, rentv: true, spb: true, mosfilm: true, zoopark: true };
  // These channels currently return unavailable Cinerama streams. Use the verified player first.
  var RODNOE_MAIN = { muzykaPervogo: true, viju: true, kinokomediya: true, vijuSport: true, zdorovoe: true, zhivotnye: true, zoopark: true };
  var EXTERNAL = { spb: ['sankt-peterburg-live', 'https://tvspb.ru/live/'], karusel: ['karusel-live', 'https://www.karusel-tv.ru/live'] };
  var RT_MAIN = { prima: ['prima-live', '3fd26103b82508289ef7b7f60c77d9c8'], pyatnica: ['pyatnica-live', '9f87a9a0cecbe773be6fddcbd93585ac'], tv3: ['tv-3-live', '7bf12d9c050f9a7ef3728db5730432ae'] };   // ТВ-3: cinerama почти не отдаёт видео
  // [страница, id эфира Rutube, ожидание кадра в мс]. Без своих запасных — 25 с; 01.12.2026: каналы с запасным HLS-источником — 55 с
  // (монитор переключает на первый запасной через 25 с, у него свои 25 с), т. е. эфир Rutube — второй запасной.
  var RT_FALLBACK = { pyatyy: ['pyatyy-kanal-live', 'b2b32a7d6f2323f3a113ff44b0404bf2', 25000], soloviev: ['soloviev-live', 'c9b87c0b00cfff9b37f95b9c8e4eed42', 25000], mir: ['mir-live', 'afef67d151b5a607dee1ef0aa299a52c', 25000],
    tnt: ['tnt-live', '546602986e6a424d74d594876ddb3f04', 25000], moskva24: ['moskva-24-live', 'ca70d39eba2e8771358bbcb4bfbad860', 25000],
    rossiya1: ['rossiya-1-live', '2742a3c42be661ea732705f80adb7bdd', 18000], rossiya24: ['rossiya-24-live', 'ad6ba2e9e587406b29978b861b7b7dd1', 25000],
    kultura: ['kultura-live', 'd0c0d69362edfbe706cb82d973439bb5', 55000], zvezda: ['zvezda-live', '5ab908fccfac5bb43ef2b1e4182256b0', 55000],
    ntv: ['ntv-live', 'c37cd74192c6bc3d6cd6077c0c4fd686', 18000], perviy: ['perviy-kanal-live', 'c58f502c7bb34a8fcdd976b221fca292', 25000],
    muztv: ['muz-tv-live', 'df6fe73494a26f74da51573fd97b9baa', 55000] };
  // 02.12.2026: страны, где HLS-источники канала не работают вообще — эфир Rutube сразу, без ожидания (мониторинг 01–02.12, «Россия 1»: FR 6 удачных / 69 неудачных
  // на всех шагах, CZ 7/13, BG 6/12: smotrim там закрыт, а запасной cinerama почти не отдаёт видео). Rutube Россия 1 из этих стран открывается (манифест 0,1–0,7 с).
  var FAST_RT = ['US','CA','GB','IE','AU','NZ','DE','AT','CH','NL','SE','NO','DK','PL','ES','IT','BE','FI','IL','LT'];
  var RT_DIRECT = { rossiya1: ['FR', 'CZ', 'BG', 'EE', 'MD', 'KZ', 'FI'] };
  function ccNow() { try { return sessionStorage.getItem('rtv_cc') || ''; } catch (e) { return ''; } }
  function geoThen(cb) {
    var c = ccNow(); if (c) return cb(c);
    if (typeof window.rtvGeo === 'function') return window.rtvGeo(cb);
    var n = 0, iv = setInterval(function () { var c2 = ccNow(); if (c2 || ++n > 20) { clearInterval(iv); if (c2) cb(c2); } else if (typeof window.rtvGeo === 'function') { clearInterval(iv); window.rtvGeo(cb); } }, 250);
  }
  var en = /^\/en(\/|$)/.test(location.pathname);
  var STATUS = en ? 'Stream temporarily unavailable' : 'Трансляция временно недоступна';
  function externalLink(url, label) {
    var a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.textContent = label;
    return a;
  }
  function rodnoeLink(id) {
    return externalLink('https://rodnoetv.com/telekanal/' + RODNOE[id][1],
      en ? 'Watch on RodnoeTV ↗' : 'Смотреть на РодноеТВ ↗');
  }
  function box(id) {
    var c = OFF[id], d = document.createElement('div'); d.id = 'rtv-offline';
    d.style.cssText = 'position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:14px;text-align:center;background:#0d0d14';
    var links = c[3].map(function (a) {
      return '<a href="' + (en ? '/en/' : '/') + a[0] + '/" style="display:inline-block;margin:4px;padding:10px 22px;border-radius:999px;background:linear-gradient(145deg,#ff5a4a,#d52b1e);color:#fff;font-weight:800;font-size:14px;text-decoration:none">' + a[en ? 2 : 1] + ' →</a>';
    }).join('');
    d.innerHTML = '<div style="color:#e8e8f2;font-size:15px;max-width:520px;line-height:1.45">' +
      (en ? c[2] + ' is temporarily unavailable: its stream source is unavailable. Watch meanwhile:' : c[1] + ' временно недоступен: источник трансляции недоступен. Пока можно посмотреть:') +
      '</div><div>' + links + '</div>';
    if (OFFICIAL[id]) {
      var a = externalLink(OFFICIAL[id], en ? 'Open official live stream' : 'Открыть официальный эфир');
      a.style.color = '#e8e8f2'; d.appendChild(a);
    }
    if (RODNOE[id]) {
      var backup = rodnoeLink(id); backup.style.color = '#e8e8f2'; d.appendChild(backup);
    }
    return d;
  }
  var cancelRutube = null;
  function clear() { if (cancelRutube) { cancelRutube(); cancelRutube = null; } var o = document.getElementById('rtv-offline'); if (o) o.parentNode.removeChild(o); }
  function show(id) { var w = document.getElementById('player-wrap'); if (!w) return; clear(); w.appendChild(box(id)); }
  function status() { var st = document.getElementById('status'); if (st) st.textContent = STATUS; }
  // 02.12.2026: отчёт мониторингу о запуске эфира Rutube: плеер Rutube шлёт postMessage (player:playOptionsLoaded с acl_access.allowed, player:changeState playing).
  // Успех фиксируем при playing. Закрытие плеера отменяет измерение.
  function watchRutube(f, chid, onFailure) {
    var t0 = Date.now(), done = false;
    function rep(ok, code) {
      if (done) return; done = true; clearTimeout(tm); window.removeEventListener('message', on);
      if (!ok) onFailure(code);
      try { window.rtvMonSend && window.rtvMonSend(ok ? { c: chid, o: 1, k: 's', w: 'rutube.ru', x: 'rutube.ru', t: Date.now() - t0 } : { c: chid, o: 0, k: 's', e: code, h: 0, x: 'rutube.ru', w: 'rutube.ru' }); } catch (e) {}
    }
    function on(e) {
      if (e.origin !== 'https://rutube.ru' || !f.contentWindow || e.source !== f.contentWindow) return;
      var d = e.data; try { if (typeof d === 'string') d = JSON.parse(d); } catch (x) { return; }
      if (!d || !d.type) return;
      if (d.type === 'player:playOptionsLoaded' && d.data && d.data.playOptions && d.data.playOptions.acl_access && d.data.playOptions.acl_access.allowed === false) rep(false, 'rt_blocked');
      else if (d.type === 'player:changeState' && d.data && d.data.state === 'playing') rep(true);
    }
    var tm = setTimeout(function () { rep(false, 'rt_timeout'); }, 40000);
    window.addEventListener('message', on);
    return function () { done = true; clearTimeout(tm); window.removeEventListener('message', on); };
  }
  function rutube(rid, note, chid, onFailure) {
    var w = document.getElementById('player-wrap'); if (!w) return; clear();
    var d = document.createElement('div'); d.id = 'rtv-offline';
    d.style.cssText = 'position:absolute;inset:0;z-index:60;background:#000';
    d.innerHTML = '<iframe src="https://rutube.ru/play/embed/' + rid + '" style="position:absolute;inset:0;width:100%;height:100%;border:0" ' +
      'allow="clipboard-write; autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>';
    w.appendChild(d);
    if (chid) cancelRutube = watchRutube(d.querySelector('iframe'), chid, function (code) {
      if (!d.isConnected) return;
      if (onFailure) { clear(); onFailure(); return; }
      var choices = document.createElement('div');
      choices.style.cssText = 'position:absolute;top:8px;right:8px;padding:8px;background:#15151d;border-radius:6px;z-index:1;display:flex;flex-wrap:wrap;gap:12px';
      var link = externalLink('https://rutube.ru/live/video/' + rid + '/',
        en ? 'Open on RUTUBE ↗' : 'Открыть на RUTUBE ↗');
      link.style.color = '#fff'; choices.appendChild(link);
      if (RODNOE[chid]) {
        var backup = rodnoeLink(chid); backup.style.color = '#fff'; choices.appendChild(backup);
      }
      d.appendChild(choices);
      var status = document.getElementById('status');
      if (status) status.textContent = en ? 'Waiting for the backup stream' : 'Ожидаем резервный эфир';
    });
    // 01.12.2026: запасной эфир включается сразу, без подписи (по просьбе владельца): команда воспроизведения плееру Rutube (его postMessage API);
    // зритель уже нажимал «смотреть», поэтому браузер разрешает автозапуск через allow="autoplay".
    var f = d.querySelector('iframe'), n = 0;
    f.addEventListener('load', function () {
      var iv = setInterval(function () {
        if (!d.isConnected || ++n > 10) { clearInterval(iv); return; }
        try { f.contentWindow.postMessage(JSON.stringify({ type: 'player:play', data: {} }), 'https://rutube.ru'); } catch (e) {}
      }, 700);
    });
    var st = document.getElementById('status');
    if (st) st.innerHTML = note ? '<span class="status-dot"></span>' + (en ? 'Backup stream on RUTUBE' : 'Резервный эфир на RUTUBE') : (en ? 'Official broadcast on Rutube' : 'Официальный эфир на Rutube');
  }
  function showRodnoePlayer(id) {
    var w = document.getElementById('player-wrap'); if (!w) return;
    clear();
    var panel = document.createElement('div'); panel.id = 'rtv-offline'; panel.dataset.channel = id;
    panel.style.cssText = 'position:absolute;inset:0;z-index:60;background:#15151d;display:flex;flex-direction:column';
    var link = rodnoeLink(id); link.style.cssText = 'color:#fff;padding:6px 12px;align-self:flex-end';
    var frame = document.createElement('iframe');
    frame.src = link.href;
    frame.title = en ? 'Backup player on RodnoeTV' : 'Резервный плеер РодноеТВ';
    frame.setAttribute('allow', 'autoplay; fullscreen');
    frame.setAttribute('allowfullscreen', '');
    frame.style.cssText = 'width:100%;flex:1;min-height:0;border:0';
    panel.appendChild(link);
    panel.appendChild(frame);
    w.appendChild(panel);
    var st = document.getElementById('status');
    if (st) st.textContent = en ? 'Backup player on RodnoeTV' : 'Резервный плеер РодноеТВ';
  }
  function showExternal(id) {
    var w = document.getElementById('player-wrap'); if (!w) return;
    clear();
    var link = RODNOE[id] ? rodnoeLink(id) : externalLink(EXTERNAL[id][1],
      en ? 'Open the broadcaster’s live stream ↗' : 'Открыть эфир телеканала ↗');
    var panel = document.createElement('div');
    panel.id = 'rtv-offline';
    panel.style.cssText = 'position:absolute;top:8px;right:8px;padding:8px;color:#fff;background:#15151d;border-radius:6px;z-index:60;display:flex;flex-wrap:wrap;gap:8px';
    link.style.color = 'inherit';
    panel.appendChild(link);
    if (OFFICIAL[id]) {
      var official = externalLink(OFFICIAL[id], en ? 'Open official live stream ↗' : 'Открыть официальный эфир ↗');
      official.style.color = 'inherit';
      panel.appendChild(official);
    }
    w.appendChild(panel);
  }
  function bySlug(map, slug) { for (var k in map) if (map[k][0] === slug) return k; return null; }
  var fbTimer = 0, fbStubListener = null, fbVideo = document.getElementById('video');
  function armFallback(id, stop) {
    clearTimeout(fbTimer);
    if (fbStubListener) window.removeEventListener('rtvStreamStub', fbStubListener);
    var v = document.getElementById('video') || fbVideo; if (!v) return;
    var ms = RT_FALLBACK[id] ? RT_FALLBACK[id][2] : (id === 'rentv' || (RODNOE_EMBED[id] && id !== 'muzykaPervogo')) ? 12000 : 40000;
    if (ms > 25000 && FAST_RT.indexOf(ccNow()) >= 0 && ['rossiya1', 'kultura', 'muztv'].indexOf(id) >= 0) ms = 25000;
    if (id === 'rossiya1' && ccNow() === 'DE') ms = 45000;
    var lastProgress = Date.now(), lastTime = v.currentTime, started = false;
    var stub = false;
    function onStub(event) { if (event.detail === id) stub = true; }
    fbStubListener = onStub;
    window.addEventListener('rtvStreamStub', onStub);
    function check() {
      if (v.readyState >= 2 && !v.paused && v.currentTime !== lastTime) {
        started = true; lastTime = v.currentTime; lastProgress = Date.now();
      }
      if (document.hidden || (started && v.paused)) lastProgress = Date.now();
      if (!stub && Date.now() - lastProgress < (started ? 25000 : ms)) {
        fbTimer = setTimeout(check, 1000);
        return;
      }
      window.removeEventListener('rtvStreamStub', onStub);
      if (RODNOE_EMBED[id]) {
        try { stop(); } catch (e) {}
        showRodnoePlayer(id);
        return;
      }
      if (['DE', 'US'].indexOf(ccNow()) >= 0 && (id === 'ntv' || id === 'perviy')) {
        // RUTUBE yielded zero successful starts for these channels in Germany.
        // Leave HLS recovery active and expose the existing external option for NTV.
        if (RODNOE[id]) showExternal(id);
        return;
      }
      if (!RT_FALLBACK[id]) { showExternal(id); return; }
      try { stop(); } catch (e) {}
      rutube(RT_FALLBACK[id][1], true, id);
    }
    fbTimer = setTimeout(check, 1000);
  }
  // страница канала
  var m = location.pathname.match(/\/([a-z0-9-]+)\/(index\.html)?$/), slug = m && m[1], ov = document.getElementById('overlay');
  for (var id in OFF) if (OFF[id][0] === slug && ov) { ov.style.display = 'none'; show(id); status(); return; }
  var rm = bySlug(RT_MAIN, slug); if (rm && ov) { ov.style.display = 'none'; rutube(RT_MAIN[rm][1], false, rm); return; }
  var rf = bySlug(RT_FALLBACK, slug) || bySlug(EXTERNAL, slug) || bySlug(RODNOE, slug);
  if (rf && ov) {
    function stopChannelStream() {
      window._hlsStopped = true;
      try { if (typeof hls !== 'undefined' && hls) hls.destroy(); } catch (e) {}
      try { var v = document.getElementById('video'); v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {}
    }
    var country = ccNow(), waitingForCountry = null;
    if (RT_DIRECT[rf]) geoThen(function (cc) {
      country = cc;
      if (waitingForCountry) waitingForCountry(cc);
    });
    ov.addEventListener('click', function (event) {
      if (RODNOE_MAIN[rf]) {
        event.stopImmediatePropagation();
        ov.style.display = 'none';
        stopChannelStream();
        showRodnoePlayer(rf);
        return;
      }
      if (!RT_DIRECT[rf] || typeof window.startStream !== 'function') {
        armFallback(rf, stopChannelStream);
        return;
      }
      event.stopImmediatePropagation();
      if (waitingForCountry) return;
      ov.style.display = 'none';
      function start(cc) {
        clearTimeout(timer);
        waitingForCountry = null;
        if (RT_DIRECT[rf].indexOf(cc) >= 0) {
          rutube(RT_FALLBACK[rf][1], false, rf, window.startStream);
        } else {
          armFallback(rf, stopChannelStream);
          window.startStream();
        }
      }
      if (country) { start(country); return; }
      var timer = setTimeout(function () { start(''); }, 1200);
      waitingForCountry = start;
    }, true);
    return;
  }
  // главные: любой запуск канала идёт через loadStream
  if (typeof window.loadStream !== 'function') return;
  var orig = window.loadStream;
  window.loadStream = function (ch, isRetry) {
    if (!isRetry) { clearTimeout(fbTimer); if (fbStubListener) window.removeEventListener('rtvStreamStub', fbStubListener); }
    if (ch && RODNOE_MAIN[ch.id]) {
      if (!isRetry) { try { window.stopStream(); } catch (e) {} showRodnoePlayer(ch.id); }
      return;
    }
    if (ch && RT_MAIN[ch.id]) { try { window.stopStream(); } catch (e) {} rutube(RT_MAIN[ch.id][1], false, ch.id); return; }
    var backup = document.getElementById('rtv-offline');
    if (ch && isRetry && backup && backup.dataset.channel === ch.id) return;
    if (ch && RT_FALLBACK[ch.id] && isRetry && document.querySelector('#rtv-offline iframe')) return;   // эфир Rutube уже показан — повторные попытки нашего потока не нужны
    if (ch && !isRetry && RT_DIRECT[ch.id] && RT_DIRECT[ch.id].indexOf(ccNow()) >= 0) {
      try { window.stopStream(); } catch (e) {}
      var player = this;
      rutube(RT_FALLBACK[ch.id][1], false, ch.id, function () {
        if (typeof currentCh === 'undefined' || currentCh === ch) orig.call(player, ch);
      });
      return;
    }
    if (ch && OFF[ch.id]) {
      try { window.stopStream(); } catch (e) {}
      show(ch.id);
      try { window.setStatus(STATUS); } catch (e) { status(); }
      return;
    }
    if (!isRetry) clear();
    if (ch && (RT_FALLBACK[ch.id] || EXTERNAL[ch.id] || RODNOE[ch.id]) && !isRetry) armFallback(ch.id, function () { window.stopStream(); });
    return orig.apply(this, arguments);
  };
  try { if (currentCh && (OFF[currentCh.id] || RT_MAIN[currentCh.id] || RODNOE_MAIN[currentCh.id])) window.loadStream(currentCh); } catch (e) {}   // канал открыт по ссылке ещё до подмены
})();
