#!/usr/bin/env bash
# Полная пересборка страниц сайта из списка каналов (tools/gen_site.py → CH) и общих скриптов.
# Использование:  tools/run_all.sh [корень_репозитория]      (по умолчанию — текущая папка)
# Требуется: python3, node; для gen_og.py — Pillow (pip install pillow, при необходимости PYTHONPATH=<путь>).
# Все шаги идемпотентны: повторный запуск ничего не меняет, если данные не менялись.
set -euo pipefail
ROOT="${1:-.}"
T="$(cd "$(dirname "$0")" && pwd)"
run() { echo "→ $1"; python3 "$T/$1" "$ROOT"; }

run gen_move_vesti.py     # 16.11.2026: «Вести FM» (информационное радио) из «Музыки» в «Новости»
run gen_site.py        # страницы новых каналов (RU+EN), боковые списки, главные, категории, sitemap
run gen_rename.py      # «Кино Детектив» → «Viju TV1000 Русское кино» (закреплённое переименование)
run gen_rename_viju_premiere.py   # 19.11.2026: «Кинокомедия» → «Viju+ Premiere» (рано: до gen_og и описаний)
run gen_legal.py       # оговорка для правообладателей в подвале, политика RU/EN
run gen_ads.py         # контакт, страницы для рекламодателей, ссылка в подвале
run gen_consent.py     # убирает встроенные трекеры, подключает assets/consent.js
run gen_ga_all.py     # счётчики на все индексируемые страницы (в т.ч. разделы и юр. страницы)
run gen_encat.py       # EN-страницы категорий, hreflang на RU-категориях
run gen_seo.py         # og:image, число каналов, hreflang в sitemap, ссылки на главной, ItemList, 404
run gen_ux.py          # хлебные крошки с категорией, размеры логотипов, лента каналов для телефонов
run gen_og.py || echo "  (пропущено: нужен Pillow для OG-картинок)"
run gen_blog.py        # статьи блога RU/EN и индексы блога
run gen_quality.py     # выбор качества (hls.js и нативный HLS)
run gen_playerui.py    # единая панель плеера
run gen_homeplayer.py  # те же скрипты и настройки hls.js на главных
run gen_counts.py      # числа каналов на страницах категорий
run gen_audit_fixes.py # исправления по аудиту: GTM, шрифты, логотипы, JSON-LD, title/description, hreflang, похожие каналы, sitemap
run gen_channel_texts.py # тексты «О канале» для шаблонных страниц, честный ответ про качество
run gen_audit_fixes.py # повторно: sitemap/lastmod и похожие каналы после правок текстов
run gen_links.py       # редиректы старых адресов, ссылки на страны и блог в подвале главных
run gen_tv.py          # страница /tv/ для браузера телевизора
run gen_pop.py         # Monetag OnClick на всех страницах, раздел о рекламе в политике
run gen_remove_broken.py # убрать 6 неработающих каналов и 7 каналов вне каталога из списков и пересчитать числа (60 -> 54)
run gen_fixtext.py       # аудит 11.11.2026: латинская «o», склонения в FAQ, описания в списках, SearchAction, og, поиск
run gen_polish.py        # 11.11.2026 вечер: остатки старых чисел каналов (41/42/40/60 -> 54) со склонением; указание автора логотипа «Москва 24» на /about/
run gen_tgneon.py      # пульсирующий неон у баннера Telegram над плеером
run gen_tgtext.py      # текст баннера Telegram над плеером
run gen_logos_trim.py  # логотипы без пустых полей (assets/logos/trim)
run gen_layout.py      # колонка плеера к списку каналов, крупнее названия и логотипы
run gen_logos_more.py  # логотипы остальных каналов (Wikimedia Commons), см. assets/logos/SOURCES.md
run gen_sync_channels.py # «НТВ Хит» убран из списков (нет потока на воркере), как в мини-аппе
run gen_scrollbar.py   # красная полоса прокрутки у списка каналов
run gen_noscroll.py     # страница не уезжает вниз после выбора канала
run gen_header_narrow.py # шапка стран/блога на узких телефонах без горизонтальной прокрутки
run gen_playfix.py       # 11.11.2026: цикличное пересоздание потока (НТВ): отмена запланированного реконнекта при playing, продление ожидания первого кадра, сброс сторожа
run gen_diag.py          # 12.11.2026: страница /diag/ — проверка доступности потоков из браузера зрителя (noindex)
run gen_country_content.py # 18.11.2026: контент страниц США, Великобритании, Канады (время по поясам, как смотреть, FAQ; тексты в tools/country_data.py)
run gen_channel_abroad.py # 18.11.2026: блок «из США/Великобритании/Канады» + конвертер времени на EN-страницах каналов
run gen_schema_links.py
run gen_internal_links.py # 19.11.2026: «Похожие каналы», строка «Гайды» в подвале, гайды в related статей

run gen_fix_moymir.py     # 16.11.2026: «Мой мир» — телемагазин, описания на сайте исправлены
run gen_countries_rtr.py  # 16.11.2026: карточка «Россия РТР — Европа/США» на страницах европейских стран, США и Канады
run gen_ga_extra.py       # 16.11.2026: счётчики (consent.js) также на /404.html и /tv/
run gen_monitor.py        # 16.11.2026: мониторинг запуска каналов (assets/monitor.js после hls.js, абзац в политике конфиденциальности)
run gen_rename_viju_premiere.py   # повторно в конце: после генераторов, которые заново пишут прежние заголовки
run gen_playbtn.py             # 20.11.2026: современная кнопка play на страницах каналов (стили и значок), после gen_site
run gen_bing_verify.py          # 21.11.2026: мета-тег подтверждения Bing Webmaster Tools на главных
run gen_recount.py       # 15.11.2026: число каналов 54 -> 56 (добавлены «Россия РТР — Европа» и «— США»), со склонением; идёт последним
run gen_consent_wall.py   # 18.11.2026: окно согласия (consent.js v4), реклама ads.js v2, раздел «Cookies» политики
run gen_logo_home.py      # 16.11.2026: логотип в шапке ведёт на главную своего языка на всех страницах
run gen_fix_home.py       # 16.11.2026: запятые в CHANNEL_GROUPS главных и проверка синтаксиса скриптов (node); при ошибке пайплайн останавливается

run gen_remove_rtr_euro.py  # 23.11.2026: «Россия РТР — Европа» убрана с сайта (в мини-аппе остаётся); последним после gen_recount: 60 -> 59
run gen_ntv_hit_notice.py   # 23.11.2026: «НТВ Хит» — вместо плеера сообщение со ссылкой на НТВ
run gen_fix_tnt_sidebar.py  # 24.11.2026: «ТНТ4» из старого шаблона -> «ТНТ» после «Пятница!»
run gen_count61.py          # 24.11.2026: 60 -> 61 канал (добавлен ТВ-3), со склонением; после gen_remove_rtr_euro
run gen_sidebar_tablet.py   # 23.11.2026: список каналов слева от плеера на экранах 901-1024 px, как на главной

# версии скриптов в адресах (сброс кеша браузера) для страниц, созданных заново
python3 - "$ROOT" <<'PY'
import sys, glob, os
root = sys.argv[1]
for f in glob.glob(os.path.join(root, '**/*.html'), recursive=True):
    s = open(f, encoding='utf-8').read(); o = s
    s = s.replace('<script src="/assets/consent.js"></script>', '<script src="/assets/consent.js?v=3"></script>')
    if s != o: open(f, 'w', encoding='utf-8').write(s)
PY
run gen_noindex_dead.py      # 26.11.2026: РЕН ТВ, Матч ТВ, Пятница! (нет источника) — noindex и вне sitemap; последним
run gen_snippets_ru.py      # 30.11.2026: описания 6 страниц с главными запросами Яндекса (заголовки не меняются)
run gen_pwa.py              # 30.11.2026: манифест — установка сайта на главный экран
run gen_meta_length.py       # 02.12.2026: Bing «meta descriptions too short» — описания каналов до 150-175 знаков
run gen_scan_fixes.py        # 02.12.2026: правки по Bing Site Scan: описание /tv/, короткий title РТР — США
echo "готово"
