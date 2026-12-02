#!/usr/bin/env python3
"""02.12.2026: правки по Bing Site Scan «Quality check 2026-12-02» (222 страницы: 2 ошибки, 1 предупреждение, 1 замечание).
 • /tv/ (скрытая страница «На ТВ», noindex): нет meta description — добавлен;
 • /rossiya-rtr-usa-live/: title 82 знака (> 70) — сокращён;
 • «H1 отсутствует»: такого нет ни на одной настоящей странице — H1 нет только у заглушек-переадресаций удалённых каналов (noindex, мгновенный переход), их не трогаем.
Идёт последним в run_all.sh после остальных генераторов. Идемпотентен."""
import sys, os, re
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
n = 0
def edit(rel, fn):
    global n
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p): return
    s = o = open(p, encoding='utf-8').read(); s = fn(s)
    if s != o: open(p, 'w', encoding='utf-8').write(s); n += 1
DESC = 'Страница «Русское ТВ на телевизоре»: список российских каналов для просмотра с пульта на Smart TV, без регистрации.'
def tv(s):
    if re.search(r'<meta name="description"', s): return s
    return s.replace('<title>Русское ТВ на телевизоре</title>', '<title>Русское ТВ на телевизоре</title>\n<meta name="description" content="%s"/>' % DESC, 1)
edit('tv/index.html', tv)
edit('rossiya-rtr-usa-live/index.html', lambda s: re.sub(r'<title>[^<]*</title>', '<title>▶ Россия РТР — США прямой эфир онлайн без VPN</title>', s, count=1))
print('gen_scan_fixes: файлов изменено', n)
