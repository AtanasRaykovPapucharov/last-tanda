# Последната танда / The Last Tanda

Двуезична (български и английски) книга-игра с раздел за уроци по аржентинско танго.
Направена с Quasar 2, Vue 3, Pinia и vue-i18n. Светъл и тъмен режим.

A bilingual tango gamebook with Argentine tango lessons. English notes are at the end.

## Стартиране

Нужен е Node.js 22.22 или по-нов (22, 24 или 26).

```bash
npm install
npm run dev      # отваря http://localhost:9000
npm run build    # готовият сайт е в dist/spa
npm test         # проверява историята, преводите, схемите, нотите и радиото
npm run lint
```

## Качване във Vercel

В проекта има готов `vercel.json`. Импортирай хранилището във Vercel или пусни `npx vercel` в папката. Други настройки не трябват.

- **Компилиране:** `npm ci`, `npm run build`, готовият сайт е в `dist/spa`. Версията на Node се взима от `engines` в `package.json`.
- **Кеш:** файловете в `/assets` имат отпечатък в името и се пазят една година. `index.html` се проверява при всяко отваряне, затова новата версия се вижда веднага.
- **Сигурност:** Content-Security-Policy разрешава само това, което приложението ползва: собствените файлове, YouTube без бисквитки, указателя на радиостанции и звук по https. Ако добавиш външна услуга, например статистика, добави адреса ѝ там. Инструментите на Vercel върху пробните версии (Toolbar) също са блокирани по тази причина.
- **Кратки адреси:** `/bg/lessons/ocho` пренасочва към `/#/bg/lessons/ocho`.

## Друг хостинг

`dist/spa` може да се качи на всеки статичен хостинг, включително в подпапка.
Отварянето на `index.html` с двоен клик не работи. За локална проверка: `npx serve dist/spa`.

## Къде какво е

| Папка                              | Съдържание                                                                |
| ---------------------------------- | ------------------------------------------------------------------------- |
| `src/content/story/structure.js`   | Разклоненията: сцени, избори, условия, танци, финали                      |
| `src/content/story/bg.js`, `en.js` | Текстът на книгата на двата езика                                         |
| `src/content/lessons/`             | Уроците: нива, схеми на стъпките, видеа и текстове                        |
| `src/i18n/`                        | Преводи на интерфейса                                                     |
| `src/content/radio.js`             | Вградените радиостанции                                                   |
| `src/stores/`                      | Pinia: `game`, `lessons`, `radio`, `settings`, със запис в localStorage   |
| `src/utils/engine.js`              | Правилата на играта, без зависимост от Vue                                |
| `src/utils/score.js`               | Нотите: оригинално танго, валс и милонга, акорди и ритми                  |
| `src/utils/band.js`                | Инструментите: бандонеон, цигулки, пиано и контрабас, без звукови файлове |
| `src/utils/audio.js`               | Свири нотите в такт, за танците и упражненията                            |
| `src/utils/texts.js`               | Зарежда текстовете само за нужния език и страница                         |
| `src/utils/steps.js`               | Мерките на стъпките и местата на номерата в схемите                       |
| `src/art/`                         | Илюстрациите, SVG с две мастила. Зареждат се една по една                 |
| `src/css/looks.scss`               | Хартиите, мастилата и цветовете на всяка глава, за светъл и тъмен режим   |
| `src/css/app.scss`                 | Общи стилове                                                              |

## Как се добавя сцена

1. Добави я в `structure.js` с `chapter`, `art` и `choices`.
2. Добави текста ѝ под същия ключ в `bg.js` и `en.js`.
3. Пусни `npm test`. Тестовете казват, ако липсва превод, ако сцената е недостижима или ако читателят може да заседне.

В текста `[[ocho|осмица]]` прави връзка към урок. `{ when, text }` е абзац, който се показва само при дадено условие. `Роля | Име` се изписва като ред от финални надписи.

## Как се добавя компонент на Quasar

За да е лека първата страница, `postcss.config.js` оставя само стиловете на Quasar, които се ползват. Когато добавиш нов компонент, допиши името му в `USED` в този файл. В режим на разработка всички стилове са налице, затова провери и готовата версия.

## Радио

- Четири станции са вградени в `src/content/radio.js`. Още станции идват от [Radio Browser](https://www.radio-browser.info/), свободен указател без ключ и регистрация, но само след като читателят натисне бутона.
- Приложението пуска публичните потоци на станциите и не записва нищо. Станциите са чужди и може да спрат. Тогава смени адреса в `urls`.
- Argentine Tango Radio излъчва само по http. На сайт с https браузърът я блокира и затова там не се показва.
- Преди да използваш приложението с търговска цел, провери условията на всяка станция.

## Източници

- Историята е оригинална и е вдъхновена от темите на „The Tango Lesson“ (Сали Потър, 1997). Имената, героите, сцените и диалозите са нови.
- Списъкът с термини и видеата в уроците идват от [quasar-app-tango](https://github.com/AtanasRaykovPapucharov/quasar-app-tango). Видеата са в YouTube и се зареждат само при натискане.
- Шрифтове: Piazzolla и Sofia Sans (SIL Open Font License), и двата с български форми на буквите.

## English

Requires Node.js 22.22 or newer. `npm install`, then `npm run dev`. Build with `npm run build`; serve `dist/spa` from any static host, or import the repository in Vercel, where `vercel.json` sets everything up.
When you start using another Quasar component, add its name to `USED` in `postcss.config.js`, which trims unused Quasar styles from the production build.
The branching graph is in `src/content/story/structure.js`, the prose in `bg.js` and `en.js` next to it, and `npm test` checks that every scene is translated, reachable and free of dead ends.
