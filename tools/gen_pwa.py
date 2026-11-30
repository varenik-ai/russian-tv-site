#!/usr/bin/env python3
"""30.11.2026: сайт можно установить на главный экран (Android, Chrome/Edge на компьютере) — для тех, кто возвращается
(прямые заходы: Германия 564, США 201 сеанс за 16-29.11). Манифесты /manifest.webmanifest (RU, start_url /) и /en/manifest.webmanifest (EN),
<link rel="manifest"> на всех страницах. Service worker не добавляется намеренно: живые потоки и кэш Cloudflare не трогаем. Идемпотентен."""
import sys, os, re, json
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
ICONS = [{'src': '/favicon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': '/favicon-512.png', 'sizes': '512x512', 'type': 'image/png'},
         {'src': '/favicon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]
M = {
 'manifest.webmanifest': {'name': 'Русское ТВ онлайн', 'short_name': 'Русское ТВ', 'lang': 'ru', 'start_url': '/?pwa=1', 'scope': '/', 'id': '/',
                          'description': 'Российские телеканалы в прямом эфире, бесплатно', 'display': 'standalone', 'background_color': '#0d0d14', 'theme_color': '#003580', 'icons': ICONS},
 'en/manifest.webmanifest': {'name': 'Russian TV Online', 'short_name': 'Russian TV', 'lang': 'en', 'start_url': '/en/?pwa=1', 'scope': '/', 'id': '/en/',
                             'description': 'Russian TV channels live, free', 'display': 'standalone', 'background_color': '#0d0d14', 'theme_color': '#003580', 'icons': ICONS},
}
n = 0
for rel, m in M.items():
    p = os.path.join(ROOT, rel); txt = json.dumps(m, ensure_ascii=False, indent=1) + '\n'
    if not os.path.exists(p) or open(p, encoding='utf-8').read() != txt: open(p, 'w', encoding='utf-8').write(txt); n += 1
for dp, dn, fs in os.walk(ROOT):
    dn[:] = [x for x in dn if x not in ('.git', 'node_modules', 'assets', 'tools', '.github')]
    for f in fs:
        if not f.endswith('.html') or f.startswith('google'): continue
        p = os.path.join(dp, f); rel = os.path.relpath(p, ROOT)
        s = o = open(p, encoding='utf-8').read()
        if '</head>' not in s: continue
        href = '/en/manifest.webmanifest' if rel.startswith('en/') else '/manifest.webmanifest'
        tag = '<link rel="manifest" href="%s"/>' % href
        if 'rel="manifest"' in s: s = re.sub(r'<link rel="manifest"[^>]*>', tag, s, count=1)
        else: s = s.replace('</head>', tag + '\n</head>', 1)
        if s != o: open(p, 'w', encoding='utf-8').write(s); n += 1
print('gen_pwa: файлов изменено', n)
