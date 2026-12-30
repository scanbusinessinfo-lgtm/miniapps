# Мини-аппы Telegram

Статичные мини-аппы на GitHub Pages. API — функция Supabase `leto` (проект Ustoy-M).

- `site/leto/` — LETO Real Estate (@LETO_RealEstate_Agent_bot)
- `site/demo/` — демо для агентств (@realestate_nwe_agent_bot)
- `site/leads/` — кабинет лидов из Google Maps (парсер — функция Supabase `gmaps-scanner`, проект la-ban-vietnam-compass; открывать с `?t=ТОКЕН`)
- `site/edh/` — сайт клуба Every Day Holiday (Паттайя), черновик
- `site/zhimolost/` — сайт «Жимолость» (кислородные коктейли, Петропавловск-Камчатский)
- `site/fond-ustoy/` — сайт благотворительного фонда «Устой» (Камчатка), демо для клиента → https://fond-ustoy.ru/ (и https://app.scanbusiness.info/fond-ustoy/)
- `site/ustoym/` — ustoym.ru (ООО «Устой-М»): новый дизайн сайта, пересобран из экспорта Тильды → https://app.scanbusiness.info/ustoym/
  - `site/fond-ustoy/admin/` — админка заявок фонда (открывать с `?t=КЛЮЧ`). Данные — таблица `fond_applications` и RPC `fond_*` в Supabase (проект la-ban-vietnam-compass)
- `domains/scanbusiness.info/portfolio/` — портфолио Андрея Измайлова → https://scanbusiness.info/portfolio/
- `site/realdream/` — демо RealDream Estate, Пхукет (@PHUKET_REAL_ESTATE_AGENCY_bot), бот — функция Supabase `realdream-bot` (проект la-ban-vietnam-compass)
- `site/metrikum/` — сайт «Метрикум» (учёт газа и тепла, Новосибирск), новый дизайн → https://app.scanbusiness.info/metrikum/
- `site/bikes/` — прокат байков «Ветер» (@DEMO_RENTALBOT), админка в `site/bikes/admin/`. API — RPC `bike_*` и функции `bike-bot`, `bike-upload` в Supabase (проект la-ban-vietnam-compass)
- `site/tanyapattaya/` — новый сайт Tanya Pattaya (экскурсии из Паттайи), замена tanyapattaya.ru на Тильде → https://app.scanbusiness.info/tanyapattaya/
- `site/zevstravel/` — новый сайт «Зевс-Тревел» (экскурсии по Камчатке), замена zevstravel.com на Тильде → https://app.scanbusiness.info/zevstravel/
- `site/oasis/` — карта направлений развития ресторана «Оазис» (Паттайя, владелец Янис), вход по паролю → https://app.scanbusiness.info/oasis/. Данные — таблицы `oasis_*` и RPC `oasis_*`, ИИ и загрузка фото — функция `oasis-ai` в Supabase (проект la-ban-vietnam-compass)
- `site/kvadrat/` — игра «Чёрный квадрат» (3D-комната и прятки) → https://app.scanbusiness.info/kvadrat/. Предметы по тексту делает нейросеть (MiniMax, если задан секрет MINIMAX_API_KEY, иначе gpt-6-luna): функция `square-wish` в Supabase (проект hugin), лимит 10 в день на человека и 80 на всех. Номера квадратов, чёрная дыра, реклама на предметах: функция `square-net`, таблицы `kv_*` (там же). Админка: `site/kvadrat/admin/#КЛЮЧ`
- `site/mishka/` — игра «Мишкин спуск: Камчатка» (3D-спуск, полосы препятствий, битва за ледянки) → https://app.scanbusiness.info/mishka/. Совместная игра по коду: игроки находят друг друга через Supabase Realtime (проект la-ban-vietnam-compass, в базу ничего не пишется), дальше связь напрямую между телефонами (WebRTC), код в `net.js`. Папка собирается скриптом, `?v=` в index.html меняется при сборке
- `site/memoteka/` — «Мемотека»: бесплатные мемные смайлы, животные и мемы (PNG/SVG), мастерская и кнопка «Поделиться» → https://app.scanbusiness.info/memoteka/

Восстановлено 3–4 ноября 2026 после сбоя хостинга Beget (раньше отдавались из n8n).

## Сайты на своих доменах
`domains/<домен>/` → `https://<домен>/` (сервер Reg.ru забирает каждые 10 минут, `rsync --delete`: держите в папке все файлы сайта, включая index.html).
Подключены: foodbotmenu.ru, scanbusiness.info. Подготовлен: xn--90aihqiaaun.xn--p1ai (ооотимбер.рф, ООО «ТИМБЕР»). Новый домен сначала нужно прописать в Caddy (репозиторий server).
- `domains/uzbechka-restaurant.ru/` — ресторан UZBECHKA (Нячанг, узбекская кухня), тёмный дизайн, фото блюд сгенерированы GPT → https://uzbechka-restaurant.ru/ (Caddy: nl-files/caddy-sites/uzbechka.caddy в репозитории server, сервер NL; проверка без домена: https://uzbechka.194-87-202-155.sslip.io/). Бот доставки — @UZBECHKA_restaurant_bot, тема мини-аппа `noir`
- `domains/icertificates.ru/` — iCertificates, боевой сайт → https://icertificates.ru/ (Caddy: files/caddy/sites/icertificates.caddy в репозитории server; проверка без домена: https://icertificates.161-104-29-62.sslip.io/)
- `site/ozon/` — iCertificates (icertificates.ru), новый дизайн, демо для клиента, закрыто от индексации → https://app.scanbusiness.info/ozon/
- `site/prestige/` — «Престиж Окна Строй» (дома, окна, балконы, Петропавловск-Камчатский), новый сайт вместо prestigeoknastroy.ru на Тильде, демо для клиента, закрыто от индексации → https://app.scanbusiness.info/prestige/
- `domains/tanyapattaya.ru/` — Tanya Pattaya, боевой сайт (копия `site/tanyapattaya/` + robots.txt и sitemap.xml) → https://tanyapattaya.ru/ (Caddy: files/caddy/sites/tanyapattaya.caddy в репозитории server; проверка без домена: https://tanyapattaya.161-104-29-62.sslip.io/). Туры, пакеты и блог — таблицы `tanya_*` в Supabase (la-ban-vietnam-compass), админка `/admin/?t=ТОКЕН`. Правки сайта вносите в обе папки
- `domains/magistral41.ru/` — «Магистраль» (щебень, ПГС, отсев, Камчатка), новый сайт вместо Тильды → https://magistral41.ru/ (Caddy: files/caddy/sites/magistral41.caddy в репозитории server; проверка без домена: https://magistral41.161-104-29-62.sslip.io/)
- `domains/scanbusiness.info/magistral/` — картинки и шрифт для сайта «Магистраль» на Тильде (magistral41.ru). Не удалять: на них ссылается живой сайт
- `site/stonetravel/` — Stone Travel (джип-туры по Камчатке), новый сайт вместо stonetravel.site на Тильде, демо для клиента, закрыто от индексации → https://app.scanbusiness.info/stonetravel/
  - `site/stonetravel/admin/` — админка туров (открывать по ссылке с ключом `#КЛЮЧ`). Данные — таблица `stone_tours`, RPC `stone_*`, загрузка фото — функция `stone-upload`, бакет `stone-media` в Supabase (проект la-ban-vietnam-compass). Страницы собраны заранее, правки из админки подставляет `assets/app.js`; новые туры открываются на `tur/?id=…`

- `site/ksir/` — КСИР, ассоциация «Камчатский союз инфраструктурного развития», лендинг с анкетой и PDF, демо для клиента, закрыто от индексации → https://app.scanbusiness.info/ksir/. Заявки пока не отправляются: нужен PHP-обработчик на хостинге (`api` в `assets/config.js`)
- `domains/foodbotmenu.ru/waiter/` — заказы по столам для официантов ресторана «Арарат» (Муйне, Вьетнам): гости, кухня и бар, счёт → https://foodbotmenu.ru/waiter/. Меню и цены — `menu.js` (после правки увеличьте `?v=` в index.html). Заказы хранятся только в браузере официанта, базы пока нет
- `site/dmtech/` — концепт редизайна dmtech.team: главная и страницы команд (developers, designers, products, researchers, managers), 3D-сцена по скроллу; общие стили и движок в `assets/`, фото в `img/`; демо, закрыто от индексации → https://app.scanbusiness.info/dmtech/
- `site/kovsh/` — «Большой Ковш» (площадка: техника и стройматериалы из Китая; каток и мозаика разбираются по скроллу, фасадные и стеновые панели и фанера собираются в 3D, three.js), демо, закрыто от индексации → https://app.scanbusiness.info/kovsh/. Каталог с корзиной — `katalog/`, админка с быстрой загрузкой с телефона (`admin/quick.js`, очередь в IndexedDB, работает без связи) — `admin/` (вход по ссылке с ключом `#КЛЮЧ`). Данные — таблицы и RPC `kovsh_*`, загрузка фото — функция `kovsh-upload`, бакет `kovsh-media` в Supabase (проект la-ban-vietnam-compass). Схема базы и сервер для переноса к заказчику — папка `kovsh-server/`
