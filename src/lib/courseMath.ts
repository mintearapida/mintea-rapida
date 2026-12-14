// Curs: Matematică pentru clasele 1–4.
// Conținutul este definit în RO (sursa de adevăr) și RU (rescris natural, alături).
// Fiecare capitol: teorie → exerciții rezolvate → exerciții de rezolvat.

export interface LangText {
  ro: string;
  ru: string;
}

const t = (ro: string, ru: string): LangText => ({ ro, ru });

export interface TheoryCard {
  title: LangText;
  body: LangText;
  example?: LangText;
}

export interface SolvedEx {
  problem: LangText;
  steps: LangText[];
  answer: LangText;
}

export interface PracticeEx {
  q: LangText;
  options: LangText[];
  correctIdx: number;
  expl: LangText;
}

export interface ChapterDef {
  id: string;
  icon: string;
  color: string;
  lip: string;
  grade: LangText;
  title: LangText;
  intro: LangText;
  img: string;
  fact: LangText;
  theory: TheoryCard[];
  solved: SolvedEx[];
  practice: PracticeEx[];
}

export interface CourseDef {
  id: string;
  icon: string;
  title: LangText;
  desc: LangText;
  img: string;
  chapters: ChapterDef[];
}

export const MATH_COURSE: CourseDef = {
  id: 'math-1-4',
  icon: '🧮',
  title: t('Matematică pentru clasele 1–4', 'Математика для 1–4 классов'),
  desc: t(
    'Numere, calcule, figuri și probleme — explicate simplu, cu exemple și exerciții. Înveți pas cu pas și vezi imediat cât ai progresat!',
    'Числа, вычисления, фигуры и задачи — просто и понятно, с примерами и упражнениями. Учись шаг за шагом и сразу видишь свой прогресс!',
  ),
  img: 'courses/cover.jpg',
  chapters: [
    // ─────────────────────────── 1. NUMERE ───────────────────────────
    {
      id: 'numere',
      icon: '🧮',
      color: 'var(--h-a3d2f7)',
      lip: 'var(--h-4f96da)',
      grade: t('clasa 1–2', '1–2 класс'),
      title: t('Numerele și numărarea', 'Числа и счёт'),
      intro: t(
        'Învățăm cum se scriu numerele, ce înseamnă fiecare cifră și cum le comparăm.',
        'Учимся писать числа, понимать значение каждой цифры и сравнивать числа.',
      ),
      img: 'courses/ch1.jpg',
      fact: t(
        'Zero a fost folosit prima dată în India, acum peste 1500 de ani! Fără zero, numerele mari ar fi aproape imposibil de scris.',
        'Ноль впервые начали использовать в Индии больше 1500 лет назад! Без нуля большие числа записать было бы почти невозможно.',
      ),
      theory: [
        {
          title: t('Cifre și numere', 'Цифры и числа'),
          body: t(
            'Cifrele sunt semnele cu care scriem numere: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9. Din cifre construim orice număr. Numărul 257 se citește „două sute cincizeci și șapte".',
            'Цифры — это знаки, которыми мы пишем числа: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9. Из цифр мы составляем любые числа. Число 257 читается «двести пятьдесят семь».',
          ),
          example: t('Numărul 405 are trei cifre: 4, 0 și 5.', 'У числа 405 три цифры: 4, 0 и 5.'),
        },
        {
          title: t('Locul fiecărei cifrei', 'Разряды числа'),
          body: t(
            'Fiecare cifră are un loc: unități (U), zeci (Z), sute (S). În numărul 348: 8 este la unități (8), 4 la zeci (40) și 3 la sute (300).',
            'У каждой цифры есть своё место: единицы (Е), десятки (Д), сотни (С). В числе 348: 8 — это единицы (8), 4 — десятки (40), 3 — сотни (300).',
          ),
          example: t('348 = 300 + 40 + 8', '348 = 300 + 40 + 8'),
        },
        {
          title: t('Comparăm numerele', 'Сравниваем числа'),
          body: t(
            'Mai întâi ne uităm câte cifre are fiecare număr — cu mai multe cifre e mai mare. Dacă au la fel, comparăm cifrele de la stânga la dreapta. Folosim > (mai mare), < (mai mic) și = (egal).',
            'Сначала смотрим, сколько цифр в числе — больше цифр, значит больше число. Если поровну, сравниваем цифры слева направо. Знаки: > (больше), < (меньше), = (равно).',
          ),
          example: t('345 < 354, pentru că la zeci avem 4 < 5.', '345 < 354, потому что в десятках 4 < 5.'),
        },
        {
          title: t('Vecinii și șirul numerelor', 'Соседи числа и числовой ряд'),
          body: t(
            'Pe linia numerelor, vecinul din dreapta este cu 1 mai mare, iar cel din stânga cu 1 mai mic. Ordinea crescătoare înseamnă de la mic la mare, iar cea descrescătoare — de la mare la mic.',
            'На числовом прямой сосед справа на 1 больше, а сосед слева — на 1 меньше. По возрастанию — от меньшего к большему, по убыванию — от большего к меньшему.',
          ),
          example: t('Vecinii lui 799 sunt 798 și 800 — atenție la trecerea la sute!', 'Соседи числа 799 — это 798 и 800: осторожно, переход к сотням!'),
        },
      ],
      solved: [
        {
          problem: t('Scrie descompunerea numărului 463.', 'Запиши число 463 в разрядах.'),
          steps: [
            t('Cifra sutelor este 4, deci avem 400.', 'Цифра сотен — 4, значит 400.'),
            t('Cifra zecilor este 6, deci avem 60.', 'Цифра десятков — 6, значит 60.'),
            t('Cifra unităților este 3.', 'Цифра единиц — 3.'),
            t('Adunăm valorile: 400 + 60 + 3.', 'Складываем: 400 + 60 + 3.'),
          ],
          answer: t('463 = 400 + 60 + 3', '463 = 400 + 60 + 3'),
        },
        {
          problem: t('Compară numerele 508 și 580.', 'Сравни числа 508 и 580.'),
          steps: [
            t('Ambele numere au 3 cifre.', 'Оба числа трёхзначные.'),
            t('Comparăm sutele: 5 = 5.', 'Сравниваем сотни: 5 = 5.'),
            t('Comparăm zecile: 0 < 8.', 'Сравниваем десятки: 0 < 8.'),
            t('Deci 508 este mai mic decât 580.', 'Значит, 508 меньше, чем 580.'),
          ],
          answer: t('508 < 580', '508 < 580'),
        },
        {
          problem: t('Care sunt vecinii numărului 799?', 'Кто соседи числа 799?'),
          steps: [
            t('Vecinul din stânga: 799 − 1 = 798.', 'Сосед слева: 799 − 1 = 798.'),
            t('Vecinul din dreapta: 799 + 1 = 800.', 'Сосед справа: 799 + 1 = 800.'),
            t('Verificăm: 798, 799, 800 sunt în ordine crescătoare.', 'Проверяем: 798, 799, 800 стоят по возрастанию.'),
          ],
          answer: t('798 și 800', '798 и 800'),
        },
      ],
      practice: [
        {
          q: t('Cât face 300 + 40 + 2?', 'Сколько будет 300 + 40 + 2?'),
          options: [t('324', '324'), t('342', '342'), t('322', '322'), t('423', '423')],
          correctIdx: 1,
          expl: t('300 + 40 + 2 = 342: trei sute, patru zeci și două unități.', '300 + 40 + 2 = 342: три сотни, четыре десятка и две единицы.'),
        },
        {
          q: t('Pune semnul potrivit: 56 ( ) 65', 'Поставь знак: 56 ( ) 65'),
          options: [t('>', '>'), t('<', '<'), t('=', '=')],
          correctIdx: 1,
          expl: t('La zeci comparăm 5 și 6: 5 < 6, deci 56 < 65.', 'В десятках сравниваем 5 и 6: 5 < 6, значит 56 < 65.'),
        },
        {
          q: t('Care sunt vecinii lui 200?', 'Кто соседи числа 200?'),
          options: [t('199 și 201', '199 и 201'), t('198 și 202', '198 и 202'), t('201 și 202', '201 и 202'), t('199 și 200', '199 и 200')],
          correctIdx: 0,
          expl: t('200 − 1 = 199 și 200 + 1 = 201.', '200 − 1 = 199 и 200 + 1 = 201.'),
        },
        {
          q: t('Care este cel mai mare număr?', 'Какое число самое большое?'),
          options: [t('470', '470'), t('407', '407'), t('740', '740'), t('Sunt egale', 'Они равны')],
          correctIdx: 2,
          expl: t('740 are 7 sute — mai mult decât 407 și 470.', 'У 740 семь сотен — больше, чем у 407 и 470.'),
        },
        {
          q: t('Câte zeci încap în 720?', 'Сколько десятков в 720?'),
          options: [t('7', '7'), t('12', '12'), t('72', '72'), t('70', '70')],
          correctIdx: 2,
          expl: t('720 : 10 = 72, deci în 720 încap 72 de zeci.', '720 : 10 = 72, значит в 720 помещается 72 десятка.'),
        },
        {
          q: t('Ce număr vine după 199?', 'Какое число идёт после 199?'),
          options: [t('198', '198'), t('200', '200'), t('201', '201'), t('299', '299')],
          correctIdx: 1,
          expl: t('199 + 1 = 200 — trecem la următoarea sută.', '199 + 1 = 200 — переходим к следующей сотне.'),
        },
      ],
    },

    // ─────────────────────────── 2. ADUNARE / SCĂDERE ───────────────────────────
    {
      id: 'adunare',
      icon: '➕',
      color: 'var(--h-83eba6)',
      lip: 'var(--h-46bc70)',
      grade: t('clasa 1–2', '1–2 класс'),
      title: t('Adunarea și scăderea', 'Сложение и вычитание'),
      intro: t(
        'Cele mai folosite calcule din viață: cât ai în total și cât îți rămâne. Cu trucuri verificate!',
        'Самые частые вычисления в жизни: сколько всего и сколько осталось. С проверенными приёмами!',
      ),
      img: 'courses/ch2.jpg',
      fact: t(
        'Semnul + a apărut acum peste 500 de ani, iar semnul − este chiar mai vechi! Înainte, oamenii scriau calculele cu litere sau cu bețișoare.',
        'Знак + появился больше 500 лет назад, а знак − ещё раньше! Раньше люди записывали вычисления буквами или палочками.',
      ),
      theory: [
        {
          title: t('Ce înseamnă să aduni și să scazi', 'Что значат сложение и вычитание'),
          body: t(
            'Adunăm când punem lucrurile împreună sau căutăm totalul. Scădem când luăm dintr-o cantitate sau aflăm diferența. Cele două operații sunt legate: dacă 7 + 5 = 12, atunci 12 − 5 = 7.',
            'Складываем, когда соединяем предметы или ищем общее количество. Вычитаем, когда забираем часть или ищем разность. Эти действия связаны: если 7 + 5 = 12, то 12 − 5 = 7.',
          ),
          example: t('Ai 7 bomboane și primești încă 5 → 7 + 5 = 12 bomboane.', 'У тебя 7 конфет и тебе дали ещё 5 → 7 + 5 = 12 конфет.'),
        },
        {
          title: t('Pe cifre, fără trecere', 'В столбик без переноса'),
          body: t(
            'Scriem numerele unul sub altul: unități sub unități, zeci sub zeci. Calculăm de la dreapta la stânga. Dacă o cifră nu depășește 9, nu trebuie să trecem nimic.',
            'Пишем числа друг под другом: единицы под единицами, десятки под десятками. Считаем справа налево. Если цифра не больше 9, переносить нечего.',
          ),
          example: t('23 + 45: 3 + 5 = 8 unități, 2 + 4 = 6 zeci → 68.', '23 + 45: 3 + 5 = 8 единиц, 2 + 4 = 6 десятков → 68.'),
        },
        {
          title: t('Cu trecere și împrumut', 'С переносом и заёмом'),
          body: t(
            'La adunare, dacă unitățile depășesc 9, trecem o zecime la zeci. La scădere, dacă nu ajung unitățile, „împrumutăm" o zecime de la zeci.',
            'При сложении, если единиц больше 9, переносим один десяток в разряд десятков. При вычитании, если единиц не хватает, «занимаем» один десяток.',
          ),
          example: t('27 + 15: 7 + 5 = 12 → scriem 2 și trecem 1; 2 + 1 + 1 = 4 → 42.', '27 + 15: 7 + 5 = 12 → пишем 2 и переносим 1; 2 + 1 + 1 = 4 → 42.'),
        },
        {
          title: t('Verificăm și folosim trucuri', 'Проверка и приёмы'),
          body: t(
            'Verifică adunarea cu scădere: 42 − 15 = 27 ✓. Truc util: completează până la 100. De exemplu, 68 + 32 = 100, pentru că 68 + 2 = 70, apoi 70 + 30 = 100.',
            'Проверяй сложение вычитанием: 42 − 15 = 27 ✓. Полезный приём: дополняй до 100. Например, 68 + 32 = 100, ведь 68 + 2 = 70, а потом 70 + 30 = 100.',
          ),
        },
      ],
      solved: [
        {
          problem: t('Calculează 356 + 127.', 'Вычисли 356 + 127.'),
          steps: [
            t('Unități: 6 + 7 = 13 → scriem 3, trecem 1 zecime.', 'Единицы: 6 + 7 = 13 → пишем 3, переносим 1 десяток.'),
            t('Zeci: 5 + 2 + 1 (trecerea) = 8.', 'Десятки: 5 + 2 + 1 (перенос) = 8.'),
            t('Sute: 3 + 1 = 4.', 'Сотни: 3 + 1 = 4.'),
            t('Rezultatul este 483.', 'Получилось 483.'),
          ],
          answer: t('356 + 127 = 483', '356 + 127 = 483'),
        },
        {
          problem: t('Calculează 500 − 246.', 'Вычисли 500 − 246.'),
          steps: [
            t('Unități: 0 − 6 nu se poate, împrumutăm → 10 − 6 = 4.', 'Единицы: 0 − 6 нельзя, занимаем → 10 − 6 = 4.'),
            t('Zeci: am împrumutat, deci 9 − 4 = 5.', 'Десятки: мы заняли, значит 9 − 4 = 5.'),
            t('Sute: 4 − 2 = 2 (am împrumutat din 5).', 'Сотни: 4 − 2 = 2 (заняли из 5).'),
            t('Verificare: 254 + 246 = 500 ✓', 'Проверка: 254 + 246 = 500 ✓'),
          ],
          answer: t('500 − 246 = 254', '500 − 246 = 254'),
        },
        {
          problem: t('Ana are 250 de bile. Bogdan are cu 38 mai multe. Câte bile au împreună?', 'У Ани 250 шариков. У Богдана на 38 больше. Сколько шариков у них вместе?'),
          steps: [
            t('Aflăm câte bile are Bogdan: 250 + 38 = 288.', 'Узнаём, сколько шариков у Богдана: 250 + 38 = 288.'),
            t('Adunăm ambele cantități: 250 + 288 = 538.', 'Складываем оба количества: 250 + 288 = 538.'),
            t('Verificare: 288 − 250 = 38 ✓ (Bogdan are cu 38 mai multe).', 'Проверка: 288 − 250 = 38 ✓ (у Богдана на 38 больше).'),
          ],
          answer: t('538 de bile', '538 шариков'),
        },
      ],
      practice: [
        {
          q: t('Cât face 47 + 28?', 'Сколько будет 47 + 28?'),
          options: [t('65', '65'), t('75', '75'), t('85', '85'), t('74', '74')],
          correctIdx: 1,
          expl: t('7 + 8 = 15 → scriem 5, trecem 1; 4 + 2 + 1 = 7 → 75.', '7 + 8 = 15 → пишем 5, переносим 1; 4 + 2 + 1 = 7 → 75.'),
        },
        {
          q: t('Cât face 82 − 35?', 'Сколько будет 82 − 35?'),
          options: [t('47', '47'), t('53', '53'), t('43', '43'), t('57', '57')],
          correctIdx: 0,
          expl: t('2 − 5 nu se poate → 12 − 5 = 7; 7 − 3 = 4 → 47.', '2 − 5 нельзя → 12 − 5 = 7; 7 − 3 = 4 → 47.'),
        },
        {
          q: t('Calculează ușor: 198 + 203', 'Посчитай легко: 198 + 203'),
          options: [t('401', '401'), t('301', '301'), t('409', '409'), t('399', '399')],
          correctIdx: 0,
          expl: t('Truc: 198 = 200 − 2. Deci 200 + 203 = 403, apoi 403 − 2 = 401.', 'Приём: 198 = 200 − 2. Значит 200 + 203 = 403, а потом 403 − 2 = 401.'),
        },
        {
          q: t('Cât face 600 − 375?', 'Сколько будет 600 − 375?'),
          options: [t('235', '235'), t('225', '225'), t('325', '325'), t('275', '275')],
          correctIdx: 1,
          expl: t('Împrumutăm la unități și zeci: 600 − 375 = 225. Verificare: 225 + 375 = 600 ✓', 'Занимаем в единицах и десятках: 600 − 375 = 225. Проверка: 225 + 375 = 600 ✓'),
        },
        {
          q: t('Care număr este cu 12 mai mare decât 48?', 'Какое число на 12 больше, чем 48?'),
          options: [t('36', '36'), t('50', '50'), t('60', '60'), t('62', '62')],
          correctIdx: 2,
          expl: t('48 + 12 = 60.', '48 + 12 = 60.'),
        },
        {
          q: t('Mama a dat 20 de lei pe pâine și 15 lei pe lapte. Ce rest primește dintr-o bancnotă de 50 de lei?', 'Мама дала 20 леев за хлеб и 15 леев за молоко. Сколько сдачи она получит с 50 леев?'),
          options: [t('15 lei', '15 леев'), t('25 lei', '25 леев'), t('35 lei', '35 леев'), t('10 lei', '10 леев')],
          correctIdx: 0,
          expl: t('20 + 15 = 35 lei; 50 − 35 = 15 lei rest.', '20 + 15 = 35 леев; 50 − 35 = 15 леев сдачи.'),
        },
      ],
    },

    // ─────────────────────────── 3. ÎNMULȚIREA ───────────────────────────
    {
      id: 'inmultire',
      icon: '✖️',
      color: 'var(--h-ffe470)',
      lip: 'var(--h-dfb930)',
      grade: t('clasa 2–3', '2–3 класс'),
      title: t('Înmulțirea', 'Умножение'),
      intro: t(
        'Scurtătura pentru adunările repetate și tabla înmulțirii cu trucuri de memorat ușor.',
        'Сокращение повторяющегося сложения и таблица умножения с приёмами для лёгкого запоминания.',
      ),
      img: 'courses/ch3.jpg',
      fact: t(
        'Tabla înmulțirii se învăța acum peste 2000 de ani, în China antică — era scrisă pe bețișoare de bambus!',
        'Таблицу умножения учили ещё больше 2000 лет назад в древнем Китае — её записывали на бамбуковых палочках!',
      ),
      theory: [
        {
          title: t('Înmulțirea = adunare repetată', 'Умножение — это повторяющееся сложение'),
          body: t(
            '4 × 3 înseamnă să aduni 3 de patru ori: 3 + 3 + 3 + 3 = 12. Numerele care se înmulțesc se numesc factori, iar rezultatul — produs.',
            '4 × 3 означает сложить 3 четыре раза: 3 + 3 + 3 + 3 = 12. Числа, которые умножаются, называются множителями, а результат — произведением.',
          ),
          example: t('5 × 2 = 2 + 2 + 2 + 2 + 2 = 10', '5 × 2 = 2 + 2 + 2 + 2 + 2 = 10'),
        },
        {
          title: t('Trucuri pentru tabla înmulțirii', 'Приёмы для таблицы умножения'),
          body: t(
            'Cu 10: adaugi un zero (10 × 7 = 70). Cu 5: rezultatul se termină în 0 sau 5 (5 × 6 = 30). Cu 2: este dublul (2 × 8 = 16). Cu 9: folosește degetele — îndoi al N-lea deget și citești câte degete sunt înainte și după. Cu 1: rămâne numărul. Cu 0: mereu 0.',
            'На 10: приписывай ноль (10 × 7 = 70). На 5: результат оканчивается на 0 или 5 (5 × 6 = 30). На 2: это удвоение (2 × 8 = 16). На 9: считай пальцами — загни N-й палец и посчитай пальцы до и после. На 1: число остаётся. На 0: всегда 0.',
          ),
          example: t('9 × 7: îndoi al 7-lea deget → 6 înainte, 3 după → 63.', '9 × 7: загибаем 7-й палец → 6 до, 3 после → 63.'),
        },
        {
          title: t('Proprietăți care ajută', 'Полезные свойства'),
          body: t(
            'Ordinea factorilor nu schimbă produsul: 4 × 7 = 7 × 4. Orice număr înmulțit cu 1 dă chiar numărul acela, iar cu 0 dă 0. Poți grupa factorii cum vrei: 8 × 5 × 2 devine 8 × 10 = 80.',
            'Порядок множителей не меняет произведение: 4 × 7 = 7 × 4. Любое число на 1 даёт само себя, а на 0 — ноль. Множители можно группировать как удобно: 8 × 5 × 2 превращается в 8 × 10 = 80.',
          ),
          example: t('25 × 4 = 100 (o pereche foarte utilă!)', '25 × 4 = 100 (очень полезная пара!)'),
        },
        {
          title: t('Ordinea operațiilor', 'Порядок действий'),
          body: t(
            'Mai întâi facem înmulțirile și împărțirile, abia apoi adunările și scăderile. Altfel, rezultatul iese greșit!',
            'Сначала выполняем умножения и деления, только потом сложения и вычитания. Иначе результат получится неверным!',
          ),
          example: t('2 + 3 × 4 = 2 + 12 = 14 (nu 20!).', '2 + 3 × 4 = 2 + 12 = 14 (а не 20!).'),
        },
      ],
      solved: [
        {
          problem: t('Calculează 6 × 7.', 'Вычисли 6 × 7.'),
          steps: [
            t('Plecăm de la 5 × 7 = 35.', 'Отталкиваемся от 5 × 7 = 35.'),
            t('Mai adăugăm un 7: 35 + 7 = 42.', 'Добавляем ещё 7: 35 + 7 = 42.'),
            t('Sau: 6 × 6 = 36, apoi 36 + 6 = 42.', 'Или: 6 × 6 = 36, потом 36 + 6 = 42.'),
          ],
          answer: t('6 × 7 = 42', '6 × 7 = 42'),
        },
        {
          problem: t('Calculează 8 × 5 × 2.', 'Вычисли 8 × 5 × 2.'),
          steps: [
            t('Grupăm 5 × 2 = 10.', 'Группируем 5 × 2 = 10.'),
            t('Apoi 8 × 10 = 80.', 'Потом 8 × 10 = 80.'),
            t('Am folosit 10 ca să calculăm mai ușor!', 'Мы использовали 10, чтобы считать легче!'),
          ],
          answer: t('8 × 5 × 2 = 80', '8 × 5 × 2 = 80'),
        },
        {
          problem: t('Într-o cutie sunt 12 creioane. Câte creioane sunt în 5 cutii?', 'В одной коробке 12 карандашей. Сколько карандашей в 5 коробках?'),
          steps: [
            t('Căutăm 5 grupe a câte 12.', 'Ищем 5 групп по 12.'),
            t('5 × 12 = 5 × 10 + 5 × 2 = 50 + 10.', '5 × 12 = 5 × 10 + 5 × 2 = 50 + 10.'),
            t('50 + 10 = 60.', '50 + 10 = 60.'),
          ],
          answer: t('60 de creioane', '60 карандашей'),
        },
      ],
      practice: [
        {
          q: t('Cât face 7 × 6?', 'Сколько будет 7 × 6?'),
          options: [t('42', '42'), t('36', '36'), t('48', '48'), t('56', '56')],
          correctIdx: 0,
          expl: t('6 × 7 = 42 — unul dintre cele mai importante rezultate de memorat!', '6 × 7 = 42 — один из самых важных результатов для запоминания!'),
        },
        {
          q: t('Cât face 9 × 4?', 'Сколько будет 9 × 4?'),
          options: [t('32', '32'), t('36', '36'), t('45', '45'), t('28', '28')],
          correctIdx: 1,
          expl: t('Cu degetele la ×9: îndoi al 4-lea deget → 3 înainte și 6 după → 36.', 'Пальцами на ×9: загибаем 4-й палец → 3 до и 6 после → 36.'),
        },
        {
          q: t('Cât face 12 × 5?', 'Сколько будет 12 × 5?'),
          options: [t('50', '50'), t('55', '55'), t('60', '60'), t('65', '65')],
          correctIdx: 2,
          expl: t('12 × 5 = 12 × 10 : 2 = 120 : 2 = 60.', '12 × 5 = 12 × 10 : 2 = 120 : 2 = 60.'),
        },
        {
          q: t('Cât face 3 × 0 + 5?', 'Сколько будет 3 × 0 + 5?'),
          options: [t('0', '0'), t('8', '8'), t('15', '15'), t('5', '5')],
          correctIdx: 3,
          expl: t('Mai întâi înmulțirea: 3 × 0 = 0; apoi 0 + 5 = 5.', 'Сначала умножение: 3 × 0 = 0; потом 0 + 5 = 5.'),
        },
        {
          q: t('Calculează: 2 + 3 × 5', 'Вычисли: 2 + 3 × 5'),
          options: [t('25', '25'), t('17', '17'), t('10', '10'), t('15', '15')],
          correctIdx: 1,
          expl: t('Mai întâi înmulțirea: 3 × 5 = 15; apoi 2 + 15 = 17.', 'Сначала умножение: 3 × 5 = 15; потом 2 + 15 = 17.'),
        },
        {
          q: t('Bunica a cumpărat 5 pungi cu câte 8 mere. Câte mere are în total?', 'Бабушка купила 5 пакетов по 8 яблок. Сколько яблок всего?'),
          options: [t('40', '40'), t('35', '35'), t('45', '45'), t('30', '30')],
          correctIdx: 0,
          expl: t('5 × 8 = 40 de mere.', '5 × 8 = 40 яблок.'),
        },
      ],
    },

    // ─────────────────────────── 4. ÎMPĂRȚIREA ───────────────────────────
    {
      id: 'impartire',
      icon: '➗',
      color: 'var(--h-ffc882)',
      lip: 'var(--h-e09a45)',
      grade: t('clasa 3', '3 класс'),
      title: t('Împărțirea', 'Деление'),
      intro: t(
        'Împărțim în părți egale — corect, cu rest și verificat cu înmulțirea.',
        'Делим на равные части — правильно, с остатком и с проверкой умножением.',
      ),
      img: 'courses/ch4.jpg',
      fact: t(
        'Împărțirea cu rest se numește „împărțire euclidiană” — după numele matematicianului grec Euclid, care a trăit acum peste 2000 de ani.',
        'Деление с остатком называют «евклидовым делением» — в честь греческого математика Евклида, жившего больше 2000 лет назад.',
      ),
      theory: [
        {
          title: t('Ce înseamnă să împărțim', 'Что значит делить'),
          body: t(
            'Împărțim în părți egale. 12 : 3 = 4, pentru că 3 × 4 = 12. Numărul care se împarte se numește de împărțit, cel cu care împărțim — împărțitor, iar rezultatul — cât.',
            'Делим на равные части. 12 : 3 = 4, потому что 3 × 4 = 12. Число, которое делим, — делимое, число, на которое делим, — делитель, а результат — частное.',
          ),
          example: t('15 bomboane la 3 prieteni → 15 : 3 = 5 bomboane fiecăruia.', '15 конфет трём друзьям → 15 : 3 = 5 конфет каждому.'),
        },
        {
          title: t('Împărțirea și înmulțirea sunt surori', 'Деление и умножение — родные брат и сестра'),
          body: t(
            'Tabla împărțirii este tabla înmulțirii citită invers. Dacă 7 × 8 = 56, atunci 56 : 7 = 8 și 56 : 8 = 7. Verifică mereu rezultatul cu înmulțirea!',
            'Таблица деления — это таблица умножения, прочитанная наоборот. Если 7 × 8 = 56, то 56 : 7 = 8 и 56 : 8 = 7. Всегда проверяй результат умножением!',
          ),
          example: t('48 : 6 = 8, pentru că 6 × 8 = 48.', '48 : 6 = 8, потому что 6 × 8 = 48.'),
        },
        {
          title: t('Împărțire cu rest', 'Деление с остатком'),
          body: t(
            'Uneori nu împărțim exact. 17 : 5 = 3 rest 2, pentru că 5 × 3 + 2 = 17. Restul este întotdeauna mai mic decât împărțitorul!',
            'Иногда делится не нацело. 17 : 5 = 3 в остатке 2, потому что 5 × 3 + 2 = 17. Остаток всегда меньше делителя!',
          ),
          example: t('23 : 4 = 5 rest 3 (verificare: 4 × 5 + 3 = 23).', '23 : 4 = 5 в остатке 3 (проверка: 4 × 5 + 3 = 23).'),
        },
        {
          title: t('Cazuri speciale', 'Особые случаи'),
          body: t(
            'Orice număr împărțit la 1 dă chiar numărul acela. Orice număr împărțit la el însuși dă 1. Zero împărțit la orice număr dă 0. Dar la zero NU împărțim niciodată — acest lucru nu are sens!',
            'Любое число, разделённое на 1, даёт само себя. Любое число, разделённое на себя, даёт 1. Ноль, разделённый на любое число, даёт 0. Но на ноль мы НИКОГДА не делим — это не имеет смысла!',
          ),
          example: t('9 : 1 = 9; 9 : 9 = 1; 0 : 7 = 0.', '9 : 1 = 9; 9 : 9 = 1; 0 : 7 = 0.'),
        },
      ],
      solved: [
        {
          problem: t('Calculează 56 : 7.', 'Вычисли 56 : 7.'),
          steps: [
            t('Ne gândim: 7 × ? = 56.', 'Думаем: 7 × ? = 56.'),
            t('Știm că 7 × 8 = 56.', 'Мы знаем, что 7 × 8 = 56.'),
            t('Deci câtul este 8.', 'Значит, частное — 8.'),
          ],
          answer: t('56 : 7 = 8', '56 : 7 = 8'),
        },
        {
          problem: t('Calculează 23 : 4, cu rest.', 'Вычисли 23 : 4 с остатком.'),
          steps: [
            t('Cel mai mare multiplu al lui 4 sub 23 este 4 × 5 = 20.', 'Самое большое произведение 4 меньше 23 — это 4 × 5 = 20.'),
            t('23 − 20 = 3, acesta este restul.', '23 − 20 = 3, это остаток.'),
            t('Verificare: 4 × 5 + 3 = 23 ✓', 'Проверка: 4 × 5 + 3 = 23 ✓'),
            t('Restul 3 este mai mic decât împărțitorul 4 ✓', 'Остаток 3 меньше делителя 4 ✓'),
          ],
          answer: t('23 : 4 = 5 rest 3', '23 : 4 = 5, остаток 3'),
        },
        {
          problem: t('45 de copii merg în excursie. O mașină duce 4 copii. Câte mașini trebuie?', '45 детей едут на экскурсию. Одна машина везёт 4 ребёнка. Сколько машин нужно?'),
          steps: [
            t('Împărțim: 45 : 4 = 11 rest 1.', 'Делим: 45 : 4 = 11 в остатке 1.'),
            t('11 mașini duc 44 de copii, dar mai rămâne un copil.', '11 машин везут 44 детей, но один ребёнок остаётся.'),
            t('Pentru el avem nevoie de încă o mașină: 11 + 1 = 12.', 'Для него нужна ещё одна машина: 11 + 1 = 12.'),
          ],
          answer: t('12 mașini', '12 машин'),
        },
      ],
      practice: [
        {
          q: t('Cât face 42 : 6?', 'Сколько будет 42 : 6?'),
          options: [t('6', '6'), t('7', '7'), t('8', '8'), t('9', '9')],
          correctIdx: 1,
          expl: t('6 × 7 = 42, deci 42 : 6 = 7.', '6 × 7 = 42, значит 42 : 6 = 7.'),
        },
        {
          q: t('Completează: ? × 8 = 72', 'Заполни: ? × 8 = 72'),
          options: [t('8', '8'), t('9', '9'), t('6', '6'), t('7', '7')],
          correctIdx: 1,
          expl: t('72 : 8 = 9, deci 9 × 8 = 72.', '72 : 8 = 9, значит 9 × 8 = 72.'),
        },
        {
          q: t('Cum împărțim 30 la 7?', 'Как разделим 30 на 7?'),
          options: [t('4 rest 2', '4 в остатке 2'), t('5 rest 5', '5 в остатке 5'), t('4 rest 3', '4 в остатке 3'), t('5 rest 2', '5 в остатке 2')],
          correctIdx: 0,
          expl: t('7 × 4 = 28; 30 − 28 = 2. Verificare: 28 + 2 = 30 ✓', '7 × 4 = 28; 30 − 28 = 2. Проверка: 28 + 2 = 30 ✓'),
        },
        {
          q: t('Cât face 0 : 5?', 'Сколько будет 0 : 5?'),
          options: [t('5', '5'), t('0', '0'), t('Nu se poate', 'Нельзя'), t('1', '1')],
          correctIdx: 1,
          expl: t('Zero împărțit la orice număr mai mare ca zero dă 0.', 'Ноль, разделённый на любое число больше нуля, даёт 0.'),
        },
        {
          q: t('Împărțitorul este 4, iar câtul este 6. Care este numărul împărțit?', 'Делитель — 4, а частное — 6. Какое делимое?'),
          options: [t('10', '10'), t('24', '24'), t('2', '2'), t('20', '20')],
          correctIdx: 1,
          expl: t('4 × 6 = 24.', '4 × 6 = 24.'),
        },
        {
          q: t('50 de bomboane se pun în pungi a câte 8. Câte pungi pline ies și câte bomboane rămân?', '50 конфет кладут в пакеты по 8. Сколько полных пакетов получится и сколько конфет останется?'),
          options: [t('6 pungi și 2 rămase', '6 пакетов и 2 останется'), t('7 pungi și 6 rămase', '7 пакетов и 6 останется'), t('6 pungi și 4 rămase', '6 пакетов и 4 останется'), t('5 pungi și 10 rămase', '5 пакетов и 10 останется')],
          correctIdx: 0,
          expl: t('50 : 8 = 6 rest 2. Verificare: 6 × 8 + 2 = 50 ✓', '50 : 8 = 6 в остатке 2. Проверка: 6 × 8 + 2 = 50 ✓'),
        },
      ],
    },

    // ─────────────────────────── 5. FIGURI, LUNGIMI, TIMP ───────────────────────────
    {
      id: 'figuri',
      icon: '📏',
      color: 'var(--h-c7bdf3)',
      lip: 'var(--h-8577d0)',
      grade: t('clasa 3–4', '3–4 класс'),
      title: t('Figuri, lungimi și timp', 'Фигуры, длины и время'),
      intro: t(
        'Forme din jurul nostru, perimetru, centimetri și kilometri, ceasul și banii.',
        'Формы вокруг нас, периметр, сантиметры и километры, часы и деньги.',
      ),
      img: 'courses/ch5.jpg',
      fact: t(
        'Primele ceasuri cu rotițe, de acum peste 700 de ani, băteau orele, dar nu aveau ace! Trebuia să asculți ca să știi cât e ora.',
        'Первые шестерёночные часы, появившиеся больше 700 лет назад, отбивали часы, но стрелок у них не было! Приходилось слушать, чтобы узнать время.',
      ),
      theory: [
        {
          title: t('Figuri geometrice', 'Геометрические фигуры'),
          body: t(
            'Pătratul are 4 laturi egale și 4 colțuri drepte. Dreptunghiul are două perechi de laturi egale. Triunghiul are 3 laturi. Cercul nu are colțuri — toate punctele lui sunt la fel de departe de centru.',
            'У квадрата 4 равные стороны и 4 прямых угла. У прямоугольника две пары равных сторон. У треугольника 3 стороны. У круга нет углов — все его точки одинаково далеко от центра.',
          ),
          example: t('Fereastra — dreptunghi, tabla de șah — pătrat, acoperișul — triunghi, ceasul — cerc.', 'Окно — прямоугольник, шахматная доска — квадрат, крыша — треугольник, часы — круг.'),
        },
        {
          title: t('Perimetrul', 'Периметр'),
          body: t(
            'Perimetrul este lungimea conturului unei figuri — cât ai merge de-a lungul marginilor ei. Pentru pătrat: P = 4 × latura. Pentru dreptunghi: P = 2 × (lungimea + lățimea).',
            'Периметр — это длина контура фигуры — сколько пройдёшь вдоль её краёв. Для квадрата: P = 4 × сторона. Для прямоугольника: P = 2 × (длина + ширина).',
          ),
          example: t('Pătrat cu latura de 6 cm → P = 4 × 6 = 24 cm.', 'Квадрат со стороной 6 см → P = 4 × 6 = 24 см.'),
        },
        {
          title: t('Unități de măsură', 'Единицы измерения'),
          body: t(
            'Lungime: 10 mm = 1 cm, 100 cm = 1 m, 1000 m = 1 km. Masă: 1000 g = 1 kg. Timp: 1 oră = 60 de minute, 1 minut = 60 de secunde, o zi = 24 de ore. Bani: 1 leu = 100 de bani.',
            'Длина: 10 мм = 1 см, 100 см = 1 м, 1000 м = 1 км. Масса: 1000 г = 1 кг. Время: 1 час = 60 минут, 1 минута = 60 секунд, сутки = 24 часа. Деньги: 1 лей = 100 бань.',
          ),
          example: t('2 m 50 cm = 250 cm.', '2 м 50 см = 250 см.'),
        },
        {
          title: t('Ceasul și calendarul', 'Часы и календарь'),
          body: t(
            'Când arătătoarea mare este la 6, ora este și jumătate: 3:30. De la 10:15 la 11:00 trec 45 de minute. Săptămâna are 7 zile, iar anul — 12 luni.',
            'Когда большая стрелка на 6, время с половиной: 3:30. С 10:15 до 11:00 проходит 45 минут. В неделе 7 дней, а в году 12 месяцев.',
          ),
          example: t('De la ora 8:00 la 9:30 trece 1 oră și 30 de minute.', 'С 8:00 до 9:30 проходит 1 час 30 минут.'),
        },
      ],
      solved: [
        {
          problem: t('Află perimetrul unui dreptunghi cu lungimea 8 cm și lățimea 5 cm.', 'Найди периметр прямоугольника с длиной 8 см и шириной 5 см.'),
          steps: [
            t('Formula: P = 2 × (L + l).', 'Формула: P = 2 × (Д + ш).'),
            t('L + l = 8 + 5 = 13 cm.', 'Д + ш = 8 + 5 = 13 см.'),
            t('P = 2 × 13 = 26 cm.', 'P = 2 × 13 = 26 см.'),
          ],
          answer: t('P = 26 cm', 'P = 26 см'),
        },
        {
          problem: t('Transformă: 2 m 50 cm = ? cm', 'Переведи: 2 м 50 см = ? см'),
          steps: [
            t('1 m = 100 cm.', '1 м = 100 см.'),
            t('2 m = 200 cm.', '2 м = 200 см.'),
            t('200 + 50 = 250 cm.', '200 + 50 = 250 см.'),
          ],
          answer: t('2 m 50 cm = 250 cm', '2 м 50 см = 250 см'),
        },
        {
          problem: t('Emisiunea a început la 10:15 și s-a terminat la 11:00. Cât a durat?', 'Передача началась в 10:15 и закончилась в 11:00. Сколько она длилась?'),
          steps: [
            t('De la 10:15 până la 11:00.', 'С 10:15 до 11:00.'),
            t('Până la ora 11 mai erau 60 − 15 = 45 de minute.', 'До 11:00 оставалось 60 − 15 = 45 минут.'),
          ],
          answer: t('45 de minute', '45 минут'),
        },
      ],
      practice: [
        {
          q: t('Care este perimetrul unui pătrat cu latura 6 cm?', 'Каков периметр квадрата со стороной 6 см?'),
          options: [t('12 cm', '12 см'), t('24 cm', '24 см'), t('36 cm', '36 см'), t('18 cm', '18 см')],
          correctIdx: 1,
          expl: t('P = 4 × 6 = 24 cm.', 'P = 4 × 6 = 24 см.'),
        },
        {
          q: t('150 cm este egal cu…', '150 см равно…'),
          options: [t('1 m 5 cm', '1 м 5 см'), t('1 m 50 cm', '1 м 50 см'), t('15 m', '15 м'), t('1 m 5 mm', '1 м 5 мм')],
          correctIdx: 1,
          expl: t('100 cm = 1 m, iar 50 cm rămân → 1 m 50 cm.', '100 см = 1 м, а 50 см остаётся → 1 м 50 см.'),
        },
        {
          q: t('2 kg este egal cu…', '2 кг равно…'),
          options: [t('200 g', '200 г'), t('2000 g', '2000 г'), t('20 g', '20 г'), t('1000 g', '1000 г')],
          correctIdx: 1,
          expl: t('1 kg = 1000 g, deci 2 kg = 2000 g.', '1 кг = 1000 г, значит 2 кг = 2000 г.'),
        },
        {
          q: t('Ceasul arată 3:30. Cum spunem?', 'Часы показывают 3:30. Как мы это скажем?'),
          options: [t('ora trei fix', 'ровно три часа'), t('ora trei și jumătate', 'полчетвёртого'), t('ora patru și jumătate', 'полпятого'), t('ora trei minute', 'три минуты')],
          correctIdx: 1,
          expl: t('3:30 = ora trei și jumătate.', '3:30 — это полчетвёртого (три тридцать).'),
        },
        {
          q: t('Câte minute sunt în 2 ore?', 'Сколько минут в 2 часах?'),
          options: [t('60', '60'), t('100', '100'), t('120', '120'), t('200', '200')],
          correctIdx: 2,
          expl: t('1 oră = 60 de minute; 2 × 60 = 120 de minute.', '1 час = 60 минут; 2 × 60 = 120 минут.'),
        },
        {
          q: t('Ai 50 de lei și cumperi o carte de 27 de lei. Ce rest primești?', 'У тебя 50 леев и ты покупаешь книгу за 27 леев. Сколько сдачи ты получишь?'),
          options: [t('23 lei', '23 лея'), t('33 lei', '33 лея'), t('27 lei', '27 леев'), t('17 lei', '17 леев')],
          correctIdx: 0,
          expl: t('50 − 27 = 23 de lei.', '50 − 27 = 23 лея.'),
        },
      ],
    },

    // ─────────────────────────── 6. FRACȚII ȘI PROBLEME ───────────────────────────
    {
      id: 'fractii',
      icon: '🍕',
      color: 'var(--h-ffa4a4)',
      lip: 'var(--h-dc6c6c)',
      grade: t('clasa 4', '4 класс'),
      title: t('Fracții și probleme', 'Дроби и задачи'),
      intro: t(
        'Jumătate, treimi, sferturi — și cum rezolvăm orice problemă pas cu pas.',
        'Половина, трети, четверти — и как решать любую задачу шаг за шагом.',
      ),
      img: 'courses/ch6.jpg',
      fact: t(
        'Pizza se taie tradițional în 8 felii — pentru că 1/8 se împarte ușor între prieteni și fiecare primește la fel!',
        'Пиццу традиционно режут на 8 кусочков — потому что 1/8 легко поделить между друзьями, и всем достаётся поровну!',
      ),
      theory: [
        {
          title: t('Ce este o fracție', 'Что такое дробь'),
          body: t(
            'O fracție arată o parte dintr-un întreg. Împărțim în părți egale și numărăm câte luăm: 1/2 este jumătate, 1/3 este o treime, 1/4 este un sfert. Numărul de sus se numește numărător, cel de jos — numitor.',
            'Дробь показывает часть целого. Делим на равные части и считаем, сколько берём: 1/2 — это половина, 1/3 — треть, 1/4 — четверть. Верхнее число — числитель, нижнее — знаменатель.',
          ),
          example: t('O pizza împărțită în 4 felii egale: o felie este 1/4 din pizza.', 'Пицца, разрезанная на 4 равных кусочка: один кусочек — это 1/4 пиццы.'),
        },
        {
          title: t('Fracții dintr-un număr', 'Дробь от числа'),
          body: t(
            'Pentru a afla 1/2 dintr-un număr, împărțim la 2. Pentru 1/3, împărțim la 3. Pentru 1/4, împărțim la 4. Ușor și repede!',
            'Чтобы найти 1/2 числа, делим на 2. Для 1/3 — делим на 3. Для 1/4 — делим на 4. Легко и быстро!',
          ),
          example: t('1/4 din 20 = 20 : 4 = 5.', '1/4 от 20 = 20 : 4 = 5.'),
        },
        {
          title: t('Comparăm fracțiile simple', 'Сравниваем простые дроби'),
          body: t(
            'Când amândouă fracțiile au numărătorul 1, fracția cu numitorul mai MARE este mai MICĂ. De ce? Pentru că împărțim în mai multe bucăți, iar fiecare bucată devine mai mică.',
            'Когда у обеих дробей числитель 1, дробь с БОЛЬШИМ знаменателем — МЕНЬШЕ. Почему? Потому что мы делим на больше частей, и каждая часть становится меньше.',
          ),
          example: t('1/2 > 1/4: jumătate de pizza este mai mare decât un sfert.', '1/2 > 1/4: половина пиццы больше, чем четверть.'),
        },
        {
          title: t('Cum rezolvăm o problemă', 'Как решать задачу'),
          body: t(
            '1) Citește cu atenție. 2) Găsește ce știm și ce ne cer. 3) Alege operația potrivită. 4) Calculează. 5) Scrie răspunsul cu propoziție și verifică-l!',
            '1) Внимательно прочитай. 2) Найди, что известно и что спрашивают. 3) Выбери подходящее действие. 4) Посчитай. 5) Запиши ответ фразой и проверь его!',
          ),
          example: t('„Mai am 3 mere din 10" → 10 − 3 = 7 mere mâncate.', '«Осталось 3 яблока из 10» → 10 − 3 = 7 яблок съедено.'),
        },
      ],
      solved: [
        {
          problem: t('Cât este 1/3 din 18?', 'Сколько будет 1/3 от 18?'),
          steps: [
            t('1/3 din 18 înseamnă să împărțim 18 la 3.', '1/3 от 18 означает разделить 18 на 3.'),
            t('18 : 3 = 6.', '18 : 3 = 6.'),
          ],
          answer: t('1/3 din 18 = 6', '1/3 от 18 = 6'),
        },
        {
          problem: t('Într-o cutie erau 24 de creioane. S-au folosit 1/4 din ele. Câte creioane au rămas?', 'В коробке было 24 карандаша. Использовали 1/4 из них. Сколько карандашей осталось?'),
          steps: [
            t('1/4 din 24 = 24 : 4 = 6 creioane folosite.', '1/4 от 24 = 24 : 4 = 6 карандашей использовано.'),
            t('24 − 6 = 18 creioane rămase.', '24 − 6 = 18 карандашей осталось.'),
            t('Verificare: 18 + 6 = 24 ✓', 'Проверка: 18 + 6 = 24 ✓'),
          ],
          answer: t('18 creioane', '18 карандашей'),
        },
        {
          problem: t('Andrei are de 2 ori mai multe nasturi decât Ana. Ana are 7 nasturi. Câți nasturi au împreună?', 'У Андрея пуговиц в 2 раза больше, чем у Ани. У Ани 7 пуговиц. Сколько пуговиц у них вместе?'),
          steps: [
            t('Andrei are 2 × 7 = 14 nasturi.', 'У Андрея 2 × 7 = 14 пуговиц.'),
            t('Împreună: 7 + 14 = 21.', 'Вместе: 7 + 14 = 21.'),
          ],
          answer: t('21 de nasturi', '21 пуговица'),
        },
      ],
      practice: [
        {
          q: t('Cât este 1/2 din 16?', 'Сколько будет 1/2 от 16?'),
          options: [t('8', '8'), t('4', '4'), t('6', '6'), t('2', '2')],
          correctIdx: 0,
          expl: t('16 : 2 = 8.', '16 : 2 = 8.'),
        },
        {
          q: t('Cât este 1/4 din 12?', 'Сколько будет 1/4 от 12?'),
          options: [t('3', '3'), t('4', '4'), t('6', '6'), t('2', '2')],
          correctIdx: 0,
          expl: t('12 : 4 = 3.', '12 : 4 = 3.'),
        },
        {
          q: t('Care fracție este mai mare?', 'Какая дробь больше?'),
          options: [t('1/3', '1/3'), t('1/2', '1/2'), t('Sunt egale', 'Они равны'), t('Nu se compară', 'Не сравниваются')],
          correctIdx: 1,
          expl: t('Cu cât împărțim în mai puține părți, cu atât fiecare parte e mai mare: 1/2 > 1/3.', 'Чем меньше частей мы делим, тем больше каждая часть: 1/2 > 1/3.'),
        },
        {
          q: t('Un pătrat este împărțit în 4 părți egale, iar 3 sunt colorate. Ce fracție este colorată?', 'Квадрат разделён на 4 равные части, 3 из них закрашены. Какая доля закрашена?'),
          options: [t('1/4', '1/4'), t('3/4', '3/4'), t('4/3', '4/3'), t('1/3', '1/3')],
          correctIdx: 1,
          expl: t('3 părți colorate din 4 → 3/4.', '3 закрашенные части из 4 → 3/4.'),
        },
        {
          q: t('3 prieteni primesc câte 5 bomboane. Câte bomboane au în total?', '3 друга получают по 5 конфет. Сколько конфет у них всего?'),
          options: [t('8', '8'), t('15', '15'), t('20', '20'), t('10', '10')],
          correctIdx: 1,
          expl: t('3 × 5 = 15 bomboane.', '3 × 5 = 15 конфет.'),
        },
        {
          q: t('Mara are 4 stickere. Luca are de 3 ori mai multe. Câte stickere au împreună?', 'У Мары 4 наклейки. У Луки в 3 раза больше. Сколько наклеек у них вместе?'),
          options: [t('12', '12'), t('16', '16'), t('8', '8'), t('20', '20')],
          correctIdx: 1,
          expl: t('Luca are 3 × 4 = 12; împreună: 4 + 12 = 16.', 'У Луки 3 × 4 = 12; вместе: 4 + 12 = 16.'),
        },
      ],
    },
  ],
};

export interface CourseProgress {
  scores: Record<string, number>;
}

export function loadCourseProgress(): CourseProgress {
  try {
    const raw = localStorage.getItem('mr_course_math');
    if (raw) {
      const parsed = JSON.parse(raw) as CourseProgress;
      if (parsed && typeof parsed.scores === 'object' && parsed.scores) {
        return { scores: { ...parsed.scores } };
      }
    }
  } catch {
    // ignore
  }
  return { scores: {} };
}

export function saveCourseProgress(scores: Record<string, number>): void {
  try {
    localStorage.setItem('mr_course_math', JSON.stringify({ scores }));
  } catch {
    // ignore quota/private-mode errors
  }
}

export function starsFor(score: number, total: number): number {
  const ratio = total > 0 ? score / total : 0;
  if (ratio >= 0.83) return 3;
  if (ratio >= 0.66) return 2;
  if (ratio >= 0.5) return 1;
  return 0;
}
