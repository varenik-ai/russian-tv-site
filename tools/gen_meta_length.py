#!/usr/bin/env python3
"""02.12.2026: Bing Webmaster (Рекомендации, правило 118): «Meta descriptions on many pages are too short» — 51 страница, нужно 150–160 знаков.
У 133 из 148 страниц каналов (RU+EN) описание было 70–120 знаков. К коротким описаниям дописывается одна фраза с названием канала
(программа передач, трансляция в браузере, устройства). Страницы, уже имеющие описание ≥ MIN знаков, не трогаются (в т. ч. шесть страниц из gen_snippets_ru.py).
Идемпотентен: повторный запуск ничего не меняет (фраза уже в описании). Идёт после gen_snippets_ru.py."""
import sys, os, re, glob, html
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
MIN, MAXLEN = 135, 168   # Bing советует 150-160; короткие описания дополняются до этого диапазона
RU = [' Программа передач и трансляция «{n}» в браузере, на телефоне, Smart TV и Chromecast.', ' Трансляция «{n}» и программа передач: телефон, Smart TV, Chromecast.', ' Программа передач, телефон, Smart TV, Chromecast.']
EN = [' TV guide and live stream of {n} in your browser, on phone, Smart TV and Chromecast.', ' Live stream and TV guide of {n} on phone, Smart TV, Chromecast.', ' TV guide, phone, Smart TV, Chromecast.']
n = 0
for f in sorted(glob.glob(os.path.join(ROOT, '*-live/index.html')) + glob.glob(os.path.join(ROOT, 'en/*-live/index.html'))):
    s = o = open(f, encoding='utf-8').read()
    m = re.search(r'(<meta name="description" content=")([^"]*)(")', s)
    h = re.search(r'<h1[^>]*>([^<]*)</h1>', s)
    if not m or not h: continue
    en = '/en/' in f.replace(os.sep, '/') or f.replace(os.sep, '/').startswith('en/')
    desc = html.unescape(m.group(2))
    name = html.unescape(h.group(1)).strip()
    name = re.sub(r'^Watch\s+|\s+Live Online Free\s*$', '', name) if en else re.sub(r'\s+смотреть онлайн бесплатно\s*$', '', name)
    if len(desc) >= MIN or any(t.format(n=name).strip() in desc for t in (EN if en else RU)): continue
    tail = next((t.format(n=name) for t in (EN if en else RU) if len(desc) + len(t.format(n=name)) <= MAXLEN), None)
    if not tail: continue
    s = s[:m.start(2)] + html.escape(desc + tail, quote=True).replace('&#x27;', "'") + s[m.end(2):]
    if s != o: open(f, 'w', encoding='utf-8').write(s); n += 1
print('gen_meta_length: страниц изменено', n)
