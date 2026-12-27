-- стартовое наполнение: материалы заказчика на 27.12.2026
insert into kovsh_groups(id,kind,name,note,image,section,sort) values
('katok','tech','Дорожная техника','Каток с двигателем Kubota','img/m-kt.webp','katok',10),
('fasad','mat','Фасадные панели','Уже с утеплителем, крепятся прямо к стене','img/f-wall.webp','fasad',20),
('steny','mat','Стеновые панели','Бамбук, UV, ПВХ и PET','img/t-geo.webp','steny',30),
('profili','mat','Профили к панелям','Стыки, углы, торцы, световые линии','img/p-macro.webp','profili',40),
('mozaika','mat','Панели-мозаика','Соты, рейки, объёмное плетение','img/z-ray.webp','mozaika',50),
('fanera','mat','Фанера','Для опалубки с плёнкой и без плёнки','img/w-green.webp','fanera',60),
('opalubka','mat','Опалубка','Рама с фанерой внутри, для бетонных стен и колонн','img/o-red.webp','opalubka',70),
('metall','mat','Металлический профиль','Для перегородок и потолков','img/m-stack.webp','metall',80),
('dveri','mat','Двери и лестницы','Входные двери, винтовая лестница','img/d-copper.webp','dveri',90)
on conflict(id) do nothing;
update kovsh_groups set pair='profili' where id='steny' and pair='';
update kovsh_groups set pair='steny' where id='profili' and pair='';
update kovsh_groups set pair='opalubka' where id='fanera' and pair='';
update kovsh_groups set pair='fanera' where id='opalubka' and pair='';
insert into kovsh_products(id,group_id,title,sku,price,unit,excerpt,description,specs,images,wall,sort) values
('katok','katok','Дорожный каток с двигателем Kubota','',2700000,'за машину','Одновальцовый каток с гладким стальным вальцом и местом оператора под навесом.','Спереди гладкий стальной валец, сзади два ведущих колеса с глубоким протектором.
Модель, рабочую массу и год выпуска сверяем с заводом перед договором.','Класс: 5 тонн
Двигатель: Kubota
Валец: гладкий, стальной',array['img/m-kt.webp'],false,10),
('fasad-panel','fasad','Фасадная сэндвич-панель','',null,'','Облицовка и утеплитель в одной панели. Крепится прямо к стене.','Похожа на металлокассету, только утеплитель уже внутри. Отдельный вентилируемый фасад не нужен.','Наполнитель: базальтовая вата, пенополиуретан или PIR
Монтаж: сразу к стене',array['img/f-wall.webp','img/f-cut.webp','img/f-pair.webp'],false,20),
('steny-onyx','steny','Светлый оникс','',null,'','Бамбуковая стеновая панель с декоративным рисунком.','','Лист: 2800 × 1220 мм
Толщина: 8 мм
Основа: бамбук',array['img/t-onyx.webp'],true,30),
('steny-ivory','steny','Белый мрамор','',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-ivory.webp'],true,40),
('steny-ink','steny','Мрамор с тушью','',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-ink.webp'],true,50),
('steny-amber','steny','Янтарный оникс','',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-amber.webp'],true,60),
('steny-river','steny','Серая река','',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-river.webp'],true,70),
('steny-geo','steny','Грани с золотом','GKLJ-202',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-geo.webp'],true,80),
('steny-kintsugi','steny','Серый с золотом','',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-kintsugi.webp'],true,90),
('steny-black','steny','Чёрный с золотом','GKLJ-217',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-black.webp'],true,100),
('steny-mesh','steny','Золотая сетка','',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-mesh.webp'],true,110),
('steny-wave','steny','Чёрная волна','',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-wave.webp'],true,120),
('steny-mocha','steny','Мокко','',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-mocha.webp'],true,130),
('steny-smoke','steny','Дым','',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-smoke.webp'],true,140),
('steny-emerald','steny','Изумруд','',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-emerald.webp'],true,150),
('steny-blue','steny','Синий камень','',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-blue.webp'],true,160),
('steny-olive','steny','Оливковый камень','',null,'','Стеновая панель с декоративным рисунком.','','',array['img/t-olive.webp'],true,170),
('profil-dekor','profili','Профиль для стеновых панелей','',null,'','Стыковочные, угловые и торцевые, есть с местом под светодиодную ленту.','','Для панелей: бамбуковые, ПВХ, UV
Цвета: чёрный, золото, бронза, серебро',array['img/p-macro.webp'],false,180),
('mozaika-soty','mozaika','Соты под дерево','',null,'','Шестигранная плитка на чёрной подложке.','','',array['img/m-hx.webp'],false,190),
('mozaika-pletenie','mozaika','Объёмное плетение','',null,'','Выпуклые квадраты под дерево.','','',array['img/z-weave.webp'],false,200),
('mozaika-reyki','mozaika','Рейки','',null,'','Квадраты из реек на чёрной подложке.','','',array['img/z-slat.webp'],false,210),
('mozaika-luchi','mozaika','Лучи','',null,'','Рейки под углом, рисунок сходится лучами.','','',array['img/z-ray.webp'],false,220),
('mozaika-len','mozaika','Под лён','',null,'','Объёмные квадраты с тканевой фактурой.','','',array['img/z-linen.webp'],false,230),
('fanera-18','fanera','Фанера для опалубки с зелёной плёнкой, 18 мм','',null,'','13 слоёв лиственной древесины, плёнка с разметкой, торцы закрашены.','','Лист: 1220 × 2440 мм
Толщина: 18 мм
Слоёв: 13
Клей: WBP
Покрытие: плёнка PP
Вес листа: 32 кг',array['img/w-green.webp'],false,240),
('fanera-dark','fanera','Фанера с тёмной плёнкой','',null,'','Для опалубки.','','',array['img/w-black.webp'],false,250),
('fanera-raw','fanera','Фанера без плёнки','',null,'','Листы в пачках.','','',array['img/w-raw.webp'],false,260),
('opalubka-red','opalubka','Опалубка для стен, красная рама','',null,'','Высокие щиты ставят в ряд и стягивают замками.','','Рама: металлическая, красная
Внутри рамы: фанера с тёмной плёнкой
Крепёж: замки между щитами, гайки на стяжках',array['img/o-red.webp'],false,270),
('opalubka-grey','opalubka','Опалубка для стен, светлая рама','',null,'','Высокие щиты с частыми поперечинами и усиленными углами.','','Рама: металлическая, светлая
Внутри рамы: фанера с тёмной плёнкой
Крепёж: замки между щитами, гайки на стяжках',array['img/o-grey.webp'],false,280),
('opalubka-kolonna','opalubka','Опалубка для колонн','',null,'','Щиты собирают вокруг колонны со всех сторон.','','Рама: металлическая, красная
Внутри рамы: фанера с тёмной плёнкой
Крепёж: гайки на стяжках',array['img/o-col.webp'],false,290),
('opalubka-nizkiy','opalubka','Низкий щит опалубки с замками','',null,'','Невысокий щит, соседние соединяются раздвижными замками.','','Рама: металлическая, красная
Внутри рамы: фанера с тёмной плёнкой
Крепёж: раздвижные замки',array['img/o-lock.webp'],false,300),
('metall-60x27','metall','Профиль 60 × 27 мм','',null,'','Оцинкованный, под гипсокартон.','','Сечение: 60 × 27 мм',array['img/s-60x27.svg','img/m-6027.webp'],false,310),
('metall-28x27','metall','Профиль 28 × 27 мм','',null,'','Оцинкованный, под гипсокартон.','','Сечение: 28 × 27 мм',array['img/s-28x27.svg','img/m-6027.webp'],false,320),
('metall-75x50','metall','Профиль 75 × 50 мм','',null,'','Оцинкованный, под гипсокартон.','','Сечение: 75 × 50 мм',array['img/s-75x50.svg'],false,330),
('metall-100x50','metall','Профиль 100 × 50 мм','',null,'','Оцинкованный, под гипсокартон.','','Сечение: 100 × 50 мм',array['img/s-100x50.svg'],false,340),
('metall-75x35','metall','Профиль 75 × 35 мм','',null,'','Оцинкованный, под гипсокартон.','','Сечение: 75 × 35 мм',array['img/s-75x35.svg'],false,350),
('metall-50x19','metall','Профиль 50 × 19 × 2900 мм','',null,'','Оцинкованный, под гипсокартон.','','Сечение: 50 × 19 мм
Длина: 2900 мм',array['img/s-50x19.svg'],false,360),
('metall-68x35','metall','Профиль 68 × 35 × 22 × 2900 мм','',null,'','Оцинкованный, под гипсокартон.','','Сечение: 68 × 35 мм
Длина: 2900 мм',array['img/s-68x35.svg'],false,370),
('dveri-relief','dveri','Входная дверь с рельефом','',null,'','','','',array['img/d-line.webp'],false,380),
('dveri-black','dveri','Двустворчатая входная дверь','',null,'','','','',array['img/d-black.webp'],false,390),
('dveri-copper','dveri','Входная дверь под чеканную медь','',null,'','','','',array['img/d-copper.webp'],false,400),
('dveri-stair','dveri','Винтовая лестница','',null,'','','','',array['img/s-stair.webp'],false,410)
on conflict(id) do nothing;
