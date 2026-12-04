#!/usr/bin/env python3
"""26.11.2026: страницы каналов без рабочего источника закрыты от индексации (noindex, follow) и убраны из sitemap.xml.
Каналы остаются в каталоге и списках (на случай, если источник оживёт), но поисковики не видят страниц с неработающим плеером.
РЕН ТВ, Матч ТВ, Пятница!: fs.uplink.kz отвечает 403 с 23.11.2026, другого источника нет.
Вернуть в индекс: убрать слаг из DEAD и пересобрать (gen_site/gen_audit_fixes заново добавят страницу в sitemap). Идёт последним. Идемпотентен."""
import sys, os, re
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
DEAD = ['ren-tv-live', 'match-tv-live']   # 01.12.2026: Ростелеком откатан   # 01.12.2026: Пятница! вернулась (официальный эфир Rutube, assets/offline.js)
ROBOTS = '<meta name="robots" content="noindex, follow"/>'
n = 0
for slug in DEAD:
    for pre in ('', 'en/'):
        p = os.path.join(ROOT, pre + slug, 'index.html')
        if not os.path.exists(p): continue
        s = o = open(p, encoding='utf-8').read()
        s = re.sub(r'<meta name="robots"[^>]*>', ROBOTS, s, count=1)
        if ROBOTS not in s: s = s.replace('</title>', '</title>\n' + ROBOTS, 1)
        if s != o: open(p, 'w', encoding='utf-8').write(s); n += 1
# 29.11.2026: сообщение вместо плеера (assets/offline.js) на страницах этих каналов и на главных
TAG = '<script defer src="/assets/offline.js?v=14"></script>'
OFFJS = DEAD + ['muzyka-pervogo-live', 'dom-kino-live', 'sankt-peterburg-live', 'karusel-live', 'pyatyy-kanal-live', 'ntv-live', 'perviy-kanal-live', 'kultura-live', 'pyatnica-live', 'soloviev-live', 'mir-live', 'tnt-live', 'moskva-24-live', 'rossiya-1-live', 'rossiya-24-live', 'zvezda-live', 'tv-3-live', 'muz-tv-live']   # + каналы с эфиром Rutube (основной или запасной)
for rel in [pre + slug + '/index.html' for slug in OFFJS for pre in ('', 'en/')] + ['index.html', 'en/index.html']:
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p): continue
    s = o = open(p, encoding='utf-8').read()
    s = re.sub(r'<script defer src="/assets/offline\.js(\?v=\d+)?"></script>', TAG, s)
    if 'assets/offline.js' not in s:
        i = s.rfind('</body>'); s = s[:i] + TAG + '\n' + s[i:]
    if s != o: open(p, 'w', encoding='utf-8').write(s); n += 1
p = os.path.join(ROOT, 'sitemap.xml'); s = o = open(p, encoding='utf-8').read()
SL = '|'.join(map(re.escape, DEAD)) or 'no-such-page-xyz'   # пустой список не должен совпадать со всеми адресами
s = re.sub(r'[ \t]*<url>(?:(?!</url>).)*?<loc>https://russian-tv\.com/(?:en/)?(?:%s)/</loc>.*?</url>\n?' % SL, '', s, flags=re.S)
if s != o: open(p, 'w', encoding='utf-8').write(s); n += 1
print('gen_noindex_dead: файлов изменено', n)
