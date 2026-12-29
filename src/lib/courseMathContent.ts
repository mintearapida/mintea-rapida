// Conținutul cursului de matematică (date pure).
// Mutat verbatim din courseMath.ts — NU modifica fără să actualizezi și testele.
// Curs: Matematică pentru clasele 1–4.
// Conținutul este definit în RO (sursa de adevăr) și RU (rescris natural, alături).
// Fiecare capitol: teorie → exerciții rezolvate → exerciții de rezolvat.

export interface LangText {
  ro: string;
  ru: string;
}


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
  /**
   * Indiciu pedagogic afișat la prima greșeală, înaintea răspunsului corect
   * (ex. „Cât îi lipsește lui 8 până la 10?”) — pilot pentru adunări.
   */
  hint?: LangText;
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

const t = (ro: string, ru: string): LangText => ({ ro, ru });

export const MATH_COURSE: CourseDef = {
  id: 'math-1-4',
  icon: '🧮',
  title: t('Matematică pentru clasele 1–4', 'Математика для 1–4 классов'),
  desc: t(
    'Numere, calcule, figuri și probleme — explicate simplu, cu exemple și exerciții. Înveți pas cu pas și vezi imediat cât ai progresat!',
    'Числа, вычисления, фигуры и задачи — просто и понятно, с примерами и упражнениями. Учись шаг за шагом и сразу видишь свой прогресс!',
  ),
  img: '/courses/p24/cover.webp',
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
      img: '/courses/p24/ch1.webp',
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
        {
          problem: t('Scrie numărul: 6 sute, 0 zeci și 2 unități. Apoi scrie vecinii lui.', 'Запиши число: 6 сотен, 0 десятков и 2 единицы. Затем запиши его соседей.'),
          steps: [
            t('6 sute = 600, 0 zeci = 0, 2 unități = 2.', '6 сотен = 600, 0 десятков = 0, 2 единицы = 2.'),
            t('600 + 0 + 2 = 602.', '600 + 0 + 2 = 602.'),
            t('Vecinul din stânga: 602 − 1 = 601.', 'Сосед слева: 602 − 1 = 601.'),
            t('Vecinul din dreapta: 602 + 1 = 603.', 'Сосед справа: 602 + 1 = 603.'),
          ],
          answer: t('602; vecinii: 601 și 603', '602; соседи: 601 и 603'),
        },
        {
          problem: t('Compară numerele 345 și 354 folosind semnul < sau >.', 'Сравни числа 345 и 354, поставив знак < или >.'),
          steps: [
            t('Ambele numere au 3 cifre.', 'Оба числа трёхзначные.'),
            t('Comparăm sutele: 3 = 3.', 'Сравниваем сотни: 3 = 3.'),
            t('Comparăm zecile: 4 < 5.', 'Сравниваем десятки: 4 < 5.'),
            t('Deci 345 < 354.', 'Значит, 345 < 354.'),
          ],
          answer: t('345 < 354', '345 < 354'),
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
        {
          q: t('Ce valoare are cifra 7 în numărul 274?', 'Какое значение имеет цифра 7 в числе 274?'),
          options: [t('7', '7'), t('70', '70'), t('700', '700'), t('74', '74')],
          correctIdx: 1,
          expl: t('7 este la locul zecilor, deci valoarea ei este 70.', '7 стоит в разряде десятков, значит её значение — 70.'),
        },
        {
          q: t('Ce număr se scrie: 5 sute, 3 zeci și 8 unități?', 'Какое число записано: 5 сотен, 3 десятка и 8 единиц?'),
          options: [t('538', '538'), t('583', '583'), t('358', '358'), t('5308', '5308')],
          correctIdx: 0,
          expl: t('5 sute = 500, 3 zeci = 30, 8 unități = 8; 500 + 30 + 8 = 538.', '5 сотен = 500, 3 десятка = 30, 8 единиц = 8; 500 + 30 + 8 = 538.'),
        },
        {
          q: t('Ce număr vine înaintea lui 400?', 'Какое число идёт перед 400?'),
          options: [t('399', '399'), t('401', '401'), t('398', '398'), t('410', '410')],
          correctIdx: 0,
          expl: t('Vecinul din stânga al lui 400 este 400 − 1 = 399.', 'Сосед слева от 400 — это 400 − 1 = 399.'),
        },
        {
          q: t('Care este cel mai mic număr: 305, 350, 300 sau 53?', 'Какое число наименьшее: 305, 350, 300 или 53?'),
          options: [t('305', '305'), t('350', '350'), t('300', '300'), t('53', '53')],
          correctIdx: 3,
          expl: t('53 are doar 2 cifre, deci este mai mic decât toate numerele cu 3 cifre.', 'У 53 только две цифры, значит оно меньше всех трёхзначных.'),
        },
        {
          q: t('Continuă șirul: 250, 260, 270, …', 'Продолжи ряд: 250, 260, 270, …'),
          options: [t('275', '275'), t('280', '280'), t('290', '290'), t('300', '300')],
          correctIdx: 1,
          expl: t('Șirul crește cu 10: 270 + 10 = 280.', 'Ряд увеличивается на 10: 270 + 10 = 280.'),
        },
        {
          q: t('Maria are 4 zeci de abțibilduri și 7 unități. Câte abțibilduri are?', 'У Марии 4 десятка наклеек и 7 единиц. Сколько наклеек у Марии?'),
          options: [t('47', '47'), t('74', '74'), t('407', '407'), t('470', '470')],
          correctIdx: 0,
          expl: t('4 zeci = 40 și 7 unități = 7; 40 + 7 = 47.', '4 десятка = 40 и 7 единиц = 7; 40 + 7 = 47.'),
        },
        {
          q: t('Ce număr se scrie: 8 sute și 4 unități?', 'Какое число записано: 8 сотен и 4 единицы?'),
          options: [t('804', '804'), t('840', '840'), t('84', '84'), t('8004', '8004')],
          correctIdx: 0,
          expl: t('8 sute = 800 și 4 unități = 4; 800 + 4 = 804.', '8 сотен = 800 и 4 единицы = 4; 800 + 4 = 804.'),
        },
        {
          q: t('Ce valoare are cifra 5 în numărul 512?', 'Какое значение имеет цифра 5 в числе 512?'),
          options: [t('5', '5'), t('50', '50'), t('500', '500'), t('512', '512')],
          correctIdx: 2,
          expl: t('5 este la locul sutelor, deci valoarea ei este 500.', '5 стоит в разряде сотен, значит её значение — 500.'),
        },
        {
          q: t('Care este vecinul din dreapta al lui 349?', 'Кто сосед справа от 349?'),
          options: [t('350', '350'), t('348', '348'), t('340', '340'), t('339', '339')],
          correctIdx: 0,
          expl: t('349 + 1 = 350.', '349 + 1 = 350.'),
        },
        {
          q: t('Care este vecinul din stânga al lui 100?', 'Кто сосед слева от 100?'),
          options: [t('99', '99'), t('101', '101'), t('90', '90'), t('98', '98')],
          correctIdx: 0,
          expl: t('100 − 1 = 99.', '100 − 1 = 99.'),
        },
        {
          q: t('Care este mai mare: 412 sau 421?', 'Что больше: 412 или 421?'),
          options: [t('421', '421'), t('412', '412'), t('Sunt egale', 'Они равны')],
          correctIdx: 0,
          expl: t('La zeci: 2 > 1, deci 421 > 412.', 'В десятках: 2 > 1, значит 421 > 412.'),
        },
        {
          q: t('Continuă șirul: 100, 200, 300, …', 'Продолжи ряд: 100, 200, 300, …'),
          options: [t('350', '350'), t('400', '400'), t('500', '500'), t('310', '310')],
          correctIdx: 1,
          expl: t('Șirul crește cu 100: 300 + 100 = 400.', 'Ряд увеличивается на 100: 300 + 100 = 400.'),
        },
        {
          q: t('Continuă șirul: 97, 98, 99, …', 'Продолжи ряд: 97, 98, 99, …'),
          options: [t('100', '100'), t('96', '96'), t('101', '101'), t('110', '110')],
          correctIdx: 0,
          expl: t('99 + 1 = 100.', '99 + 1 = 100.'),
        },
        {
          q: t('Continuă șirul: 520, 510, 500, …', 'Продолжи ряд: 520, 510, 500, …'),
          options: [t('480', '480'), t('490', '490'), t('510', '510'), t('450', '450')],
          correctIdx: 1,
          expl: t('Șirul scade cu 10: 500 − 10 = 490.', 'Ряд уменьшается на 10: 500 − 10 = 490.'),
        },
        {
          q: t('Ce număr este între 299 și 301?', 'Какое число между 299 и 301?'),
          options: [t('300', '300'), t('298', '298'), t('302', '302'), t('290', '290')],
          correctIdx: 0,
          expl: t('299 < 300 < 301.', '299 < 300 < 301.'),
        },
        {
          q: t('Scrie în ordine crescătoare: 205, 250, 25, 52.', 'Запиши по возрастанию: 205, 250, 25, 52.'),
          options: [t('25, 52, 205, 250', '25, 52, 205, 250'), t('250, 205, 52, 25', '250, 205, 52, 25'), t('25, 205, 52, 250', '25, 205, 52, 250'), t('52, 25, 250, 205', '52, 25, 250, 205')],
          correctIdx: 0,
          expl: t('Mai întâi numerele cu 2 cifre (25, 52), apoi cu 3 cifre (205, 250).', 'Сначала двузначные (25, 52), затем трёхзначные (205, 250).'),
        },
        {
          q: t('Într-o clasă sunt 28 de băieți și 23 de fete. Câți copii sunt în clasă?', 'В классе 28 мальчиков и 23 девочки. Сколько детей в классе?'),
          options: [t('51', '51'), t('41', '41'), t('45', '45'), t('55', '55')],
          correctIdx: 0,
          expl: t('28 + 23 = 51.', '28 + 23 = 51.'),
        },
        {
          q: t('Bunica are 65 de ouă. A vândut 40. Câte ouă mai are?', 'У бабушки 65 яиц. Она продала 40. Сколько яиц осталось?'),
          options: [t('25', '25'), t('35', '35'), t('105', '105'), t('15', '15')],
          correctIdx: 0,
          expl: t('65 − 40 = 25.', '65 − 40 = 25.'),
          hint: t('Scade zecile separat de unități: câte zeci sunt în 65 și câte zeci ai dat?', 'Вычитай десятки отдельно от единиц: сколько десятков в 65 и сколько десятков отдали?'),
        },
        {
          q: t('Cât face 300 + 60 + 7?', 'Сколько будет 300 + 60 + 7?'),
          options: [t('367', '367'), t('307', '307'), t('376', '376'), t('3067', '3067')],
          correctIdx: 0,
          expl: t('300 + 60 + 7 = 367.', '300 + 60 + 7 = 367.'),
        },
        {
          q: t('Cât face 900 + 9?', 'Сколько будет 900 + 9?'),
          options: [t('909', '909'), t('990', '990'), t('99', '99'), t('9009', '9009')],
          correctIdx: 0,
          expl: t('900 + 9 = 909.', '900 + 9 = 909.'),
        },
        {
          q: t('Care număr este egal cu 4 sute + 5 zeci + 2 unități?', 'Какое число равно 4 сотням + 5 десяткам + 2 единицам?'),
          options: [t('452', '452'), t('425', '425'), t('542', '542'), t('4502', '4502')],
          correctIdx: 0,
          expl: t('400 + 50 + 2 = 452.', '400 + 50 + 2 = 452.'),
        },
        {
          q: t('Completează: 300 + ? + 6 = 306', 'Заполни: 300 + ? + 6 = 306'),
          options: [t('0', '0'), t('6', '6'), t('30', '30'), t('60', '60')],
          correctIdx: 0,
          expl: t('300 + 0 + 6 = 306.', '300 + 0 + 6 = 306.'),
        },
        {
          q: t('Care este cel mai mare număr cu 3 cifre?', 'Какое наибольшее трёхзначное число?'),
          options: [t('999', '999'), t('900', '900'), t('990', '990'), t('100', '100')],
          correctIdx: 0,
          expl: t('999 este cel mai mare număr cu 3 cifre.', '999 — наибольшее трёхзначное число.'),
        },
        {
          q: t('Care este cel mai mic număr cu 3 cifre?', 'Какое наименьшее трёхзначное число?'),
          options: [t('100', '100'), t('99', '99'), t('101', '101'), t('110', '110')],
          correctIdx: 0,
          expl: t('100 este cel mai mic număr cu 3 cifre.', '100 — наименьшее трёхзначное число.'),
        },
        {
          q: t('Andrei a strâns 120 de timbre, iar Mihai 80. Câte timbre au împreună?', 'Андрей собрал 120 марок, а Михай — 80. Сколько марок у них вместе?'),
          options: [t('200', '200'), t('40', '40'), t('180', '180'), t('220', '220')],
          correctIdx: 0,
          expl: t('120 + 80 = 200.', '120 + 80 = 200.'),
        },
        {
          q: t('O cutie are 100 de creioane. S-au dat 35. Câte creioane au rămas?', 'В коробке 100 карандашей. Отдали 35. Сколько карандашей осталось?'),
          options: [t('65', '65'), t('75', '75'), t('135', '135'), t('55', '55')],
          correctIdx: 0,
          expl: t('100 − 35 = 65.', '100 − 35 = 65.'),
          hint: t('Scade mai întâi zecile (100 − 30), apoi unitățile (− 5).', 'Сначала вычти десятки (100 − 30), потом единицы (− 5).'),
        },
        {
          q: t('Scrie cu cifre: două sute douăzeci și doi', 'Запиши цифрами: двести двадцать два'),
          options: [t('222', '222'), t('220', '220'), t('202', '202'), t('2022', '2022')],
          correctIdx: 0,
          expl: t('Două sute = 200, douăzeci = 20, doi = 2; total 222.', 'Двести = 200, двадцать = 20, два = 2; всего 222.'),
        },
        {
          q: t('Scrie cu cifre: nouă sute nouăzeci', 'Запиши цифрами: девятьсот девяносто'),
          options: [t('990', '990'), t('909', '909'), t('900', '900'), t('999', '999')],
          correctIdx: 0,
          expl: t('900 + 90 = 990.', '900 + 90 = 990.'),
        },
        {
          q: t('Cum se citește numărul 508?', 'Как читается число 508?'),
          options: [t('cinci sute opt', 'пятьсот восемь'), t('cincizeci și opt', 'пятьдесят восемь'), t('cinci opt sute', 'пять восемьсот'), t('cinci sute optzeci', 'пятьсот восемьдесят')],
          correctIdx: 0,
          expl: t('508 = 5 sute și 8 unități.', '508 = 5 сотен и 8 единиц.'),
        },
        {
          q: t('Care număr NU are cifra 2?', 'В каком числе НЕТ цифры 2?'),
          options: [t('333', '333'), t('245', '245'), t('632', '632'), t('208', '208')],
          correctIdx: 0,
          expl: t('333 este format doar din cifra 3.', '333 состоит только из цифры 3.'),
        },
        {
          q: t('Care este mai mare: 400 + 6 sau 400 + 60?', 'Что больше: 400 + 6 или 400 + 60?'),
          options: [t('400 + 60', '400 + 60'), t('400 + 6', '400 + 6'), t('Sunt egale', 'Они равны')],
          correctIdx: 0,
          expl: t('406 < 460.', '406 < 460.'),
        },
        {
          q: t('Ce număr lipsește: 410, 420, ?, 440', 'Какое число пропущено: 410, 420, ?, 440'),
          options: [t('425', '425'), t('430', '430'), t('435', '435'), t('450', '450')],
          correctIdx: 1,
          expl: t('Șirul crește cu 10: 420 + 10 = 430.', 'Ряд увеличивается на 10: 420 + 10 = 430.'),
        },
        {
          q: t('Câte sute sunt în 850?', 'Сколько сотен в 850?'),
          options: [t('8', '8'), t('85', '85'), t('5', '5'), t('850', '850')],
          correctIdx: 0,
          expl: t('850 = 8 sute și 5 zeci.', '850 = 8 сотен и 5 десятков.'),
        },
        {
          q: t('Ce valoare are cifra 2 în numărul 729?', 'Какое значение имеет цифра 2 в числе 729?'),
          options: [t('2', '2'), t('20', '20'), t('200', '200'), t('9', '9')],
          correctIdx: 1,
          expl: t('2 este la locul zecilor: 2 × 10 = 20.', '2 стоит в разряде десятков: 2 × 10 = 20.'),
        },
        {
          q: t('La spectacol au venit 150 de copii și 80 de adulți. Câți spectatori sunt în total?', 'На спектакль пришли 150 детей и 80 взрослых. Сколько зрителей всего?'),
          options: [t('230', '230'), t('70', '70'), t('220', '220'), t('240', '240')],
          correctIdx: 0,
          expl: t('150 + 80 = 230.', '150 + 80 = 230.'),
        },
        {
          q: t('Într-un parc sunt 240 de pomi, dintre care 60 de salcâmi. Câți pomi NU sunt salcâmi?', 'В парке 240 деревьев, из них 60 акаций. Сколько деревьев НЕ акации?'),
          options: [t('180', '180'), t('300', '300'), t('160', '160'), t('170', '170')],
          correctIdx: 0,
          expl: t('240 − 60 = 180.', '240 − 60 = 180.'),
        },
        {
          q: t('Ce număr are 7 zeci și 0 unități?', 'Какое число имеет 7 десятков и 0 единиц?'),
          options: [t('70', '70'), t('7', '7'), t('700', '700'), t('707', '707')],
          correctIdx: 0,
          expl: t('7 zeci = 70.', '7 десятков = 70.'),
        },
        {
          q: t('Numărul imediat următor lui 999 este…', 'Число, следующее за 999, — это…'),
          options: [t('1000', '1000'), t('998', '998'), t('1001', '1001'), t('990', '990')],
          correctIdx: 0,
          expl: t('999 + 1 = 1000.', '999 + 1 = 1000.'),
        },
        {
          q: t('Scrie numărul: 4 zeci și 9 unități', 'Запиши число: 4 десятка и 9 единиц'),
          options: [t('49', '49'), t('94', '94'), t('409', '409'), t('490', '490')],
          correctIdx: 0,
          expl: t('4 zeci = 40 și 9 unități = 9; 40 + 9 = 49.', '4 десятка = 40 и 9 единиц = 9; 40 + 9 = 49.'),
        },
        {
          q: t('Ce număr lipsește: 105, ?, 115, 120', 'Какое число пропущено: 105, ?, 115, 120'),
          options: [t('108', '108'), t('110', '110'), t('112', '112'), t('125', '125')],
          correctIdx: 1,
          expl: t('Șirul crește cu 5: 105 + 5 = 110.', 'Ряд увеличивается на 5: 105 + 5 = 110.'),
        },
        {
          q: t('Ana are 45 de lei, iar mama i-a mai dat 25. Câți lei are acum?', 'У Аны 45 леев, мама дала ещё 25. Сколько леев у неё теперь?'),
          options: [t('70', '70'), t('20', '20'), t('65', '65'), t('75', '75')],
          correctIdx: 0,
          expl: t('45 + 25 = 70.', '45 + 25 = 70.'),
        },
        {
          q: t('Într-o cutie sunt 90 de bomboane: 50 cu ciocolată, restul cu vanilie. Câte bomboane cu vanilie sunt?', 'В коробке 90 конфет: 50 шоколадных, остальные ванильные. Сколько ванильных конфет?'),
          options: [t('40', '40'), t('50', '50'), t('30', '30'), t('140', '140')],
          correctIdx: 0,
          expl: t('90 − 50 = 40.', '90 − 50 = 40.'),
          hint: t('„Restul” e ce rămâne din total după ce scoți partea cu ciocolată. Ce scazi din 90?', '„Остальные” — это то, что осталось от всех после шоколадных. Что нужно вычесть из 90?'),
        },
        {
          q: t('Care este mai mic: 300 + 30 sau 300 + 3?', 'Что меньше: 300 + 30 или 300 + 3?'),
          options: [t('300 + 3', '300 + 3'), t('300 + 30', '300 + 30'), t('Sunt egale', 'Они равны')],
          correctIdx: 0,
          expl: t('303 < 330.', '303 < 330.'),
        },
        {
          q: t('Care număr nu se potrivește în șirul: 200, 210, 220, 235?', 'Какое число не подходит в ряду: 200, 210, 220, 235?'),
          options: [t('235', '235'), t('200', '200'), t('210', '210'), t('220', '220')],
          correctIdx: 0,
          expl: t('Șirul crește cu 10 (…220, 230…), dar 235 strică regula.', 'Ряд увеличивается на 10 (…220, 230…), а 235 ломает правило.'),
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
      img: '/courses/p24/ch2.webp',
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
        {
          problem: t('Un magazin avea 540 de cutii. Dimineața a vândut 165 de cutii, iar după-amiaza 98. Câte cutii au rămas?', 'В магазине было 540 коробок. Утром продали 165 коробок, днём — 98. Сколько коробок осталось?'),
          steps: [
            t('Vândute în total: 165 + 98 = 263.', 'Продано всего: 165 + 98 = 263.'),
            t('Au rămas: 540 − 263 = 277.', 'Осталось: 540 − 263 = 277.'),
          ],
          answer: t('277 de cutii', '277 коробок'),
        },
        {
          problem: t('Calculează 346 + 279 și verifică rezultatul scăzând.', 'Посчитай 346 + 279 и проверь результат вычитанием.'),
          steps: [
            t('6 + 9 = 15 (scriem 5, ținem minte 1).', '6 + 9 = 15 (пишем 5, в уме 1).'),
            t('4 + 7 + 1 = 12 (scriem 2, ținem minte 1).', '4 + 7 + 1 = 12 (пишем 2, в уме 1).'),
            t('3 + 2 + 1 = 6.', '3 + 2 + 1 = 6.'),
            t('Verificare: 625 − 279 = 346 ✓', 'Проверка: 625 − 279 = 346 ✓'),
          ],
          answer: t('346 + 279 = 625', '346 + 279 = 625'),
        },
      ],
      practice: [
        {
          q: t('Cât face 47 + 28?', 'Сколько будет 47 + 28?'),
          options: [t('65', '65'), t('75', '75'), t('85', '85'), t('74', '74')],
          correctIdx: 1,
          expl: t('7 + 8 = 15 → scriem 5, trecem 1; 4 + 2 + 1 = 7 → 75.', '7 + 8 = 15 → пишем 5, переносим 1; 4 + 2 + 1 = 7 → 75.'),
          hint: t('Completează întâi până la zecea următoare: cât îi lipsește lui 47 ca să ajungă la 50? Restul din 28 îl adaugi după.', 'Сначала доведи до ближайшего десятка: сколько не хватает 47, чтобы стало 50? Остаток от 28 прибавишь после.'),
        },
        {
          q: t('Cât face 82 − 35?', 'Сколько будет 82 − 35?'),
          options: [t('47', '47'), t('53', '53'), t('43', '43'), t('57', '57')],
          correctIdx: 0,
          expl: t('2 − 5 nu se poate → 12 − 5 = 7; 7 − 3 = 4 → 47.', '2 − 5 нельзя → 12 − 5 = 7; 7 − 3 = 4 → 47.'),
          hint: t('Unitățile 2 nu ajung pentru 5. Împrumută o zecime de la zeci și lucrează cu 12 unități.', 'Единиц 2 не хватает для 5. Займи один десяток у десятков и работай с 12 единицами.'),
        },
        {
          q: t('Calculează ușor: 198 + 203', 'Посчитай легко: 198 + 203'),
          options: [t('401', '401'), t('301', '301'), t('409', '409'), t('399', '399')],
          correctIdx: 0,
          expl: t('Truc: 198 = 200 − 2. Deci 200 + 203 = 403, apoi 403 − 2 = 401.', 'Приём: 198 = 200 − 2. Значит 200 + 203 = 403, а потом 403 − 2 = 401.'),
          hint: t('198 este aproape de 200: 198 + 203 = 200 + 203 − 2.', '198 близко к 200: 198 + 203 = 200 + 203 − 2.'),
        },
        {
          q: t('Cât face 600 − 375?', 'Сколько будет 600 − 375?'),
          options: [t('235', '235'), t('225', '225'), t('325', '325'), t('275', '275')],
          correctIdx: 1,
          expl: t('Împrumutăm la unități și zeci: 600 − 375 = 225. Verificare: 225 + 375 = 600 ✓', 'Занимаем в единицах и десятках: 600 − 375 = 225. Проверка: 225 + 375 = 600 ✓'),
          hint: t('Zecile și unitățile sunt 0, deci împrumută dintr-o sută, apoi din zeci, pe rând.', 'Десятков и единиц нет (0), поэтому займи из сотни, потом из десятков, по шагам.'),
        },
        {
          q: t('Care număr este cu 12 mai mare decât 48?', 'Какое число на 12 больше, чем 48?'),
          options: [t('36', '36'), t('50', '50'), t('60', '60'), t('62', '62')],
          correctIdx: 2,
          expl: t('48 + 12 = 60.', '48 + 12 = 60.'),
          hint: t('Adună întâi cât trebuie ca să ajungi la zecea următoare: de la 48 la 50 sunt câte unități?', 'Сначала прибавь столько, чтобы дойти до следующего десятка: сколько единиц от 48 до 50?'),
        },
        {
          q: t('Mama a dat 20 de lei pe pâine și 15 lei pe lapte. Ce rest primește dintr-o bancnotă de 50 de lei?', 'Мама дала 20 леев за хлеб и 15 леев за молоко. Сколько сдачи она получит с 50 леев?'),
          options: [t('15 lei', '15 леев'), t('25 lei', '25 леев'), t('35 lei', '35 леев'), t('10 lei', '10 леев')],
          correctIdx: 0,
          expl: t('20 + 15 = 35 lei; 50 − 35 = 15 lei rest.', '20 + 15 = 35 леев; 50 − 35 = 15 леев сдачи.'),
          hint: t('Întâi află cât ai cheltuit în total: pâine + lapte. Apoi scade suma din 50.', 'Сначала узнай, сколько потрачено всего: хлеб + молоко. Потом вычти эту сумму из 50.'),
        },
        {
          q: t('Completează: ? + 36 = 80', 'Заполни: ? + 36 = 80'),
          options: [t('44', '44'), t('46', '46'), t('54', '54'), t('116', '116')],
          correctIdx: 0,
          expl: t('? = 80 − 36 = 44.', '? = 80 − 36 = 44.'),
          hint: t('Întreabă-te cât îi lipsește lui 36 ca să ajungă la 80. Numără întâi zecile întregi, apoi verifică unitățile.', 'Спроси себя, сколько не хватает 36, чтобы стало 80. Сначала посчитай целые десятки, потом проверь единицы.'),
        },
        {
          q: t('Cât face 268 + 155?', 'Сколько будет 268 + 155?'),
          options: [t('413', '413'), t('423', '423'), t('313', '313'), t('422', '422')],
          correctIdx: 1,
          expl: t('8 + 5 = 13 (scriem 3, ținem minte 1); 6 + 5 + 1 = 12 (scriem 2, ținem minte 1); 2 + 1 + 1 = 4. Rezultatul: 423.', '8 + 5 = 13 (пишем 3, в уме 1); 6 + 5 + 1 = 12 (пишем 2, в уме 1); 2 + 1 + 1 = 4. Итог: 423.'),
          hint: t('Adună pe coloane, de la unități: 8 + 5. Ai trecut de 10? Dacă da, scrii doar cifra unităților și ții minte 1 pentru zeci.', 'Складывай столбиком, начиная с единиц: 8 + 5. Перешёл через 10? Если да, запиши только цифру единиц и держи 1 в уме для десятков.'),
        },
        {
          q: t('Cât face 403 − 168?', 'Сколько будет 403 − 168?'),
          options: [t('235', '235'), t('245', '245'), t('345', '345'), t('265', '265')],
          correctIdx: 0,
          expl: t('Împrumutăm din sute: 13 − 8 = 5; 9 − 6 = 3; 3 − 1 = 2. Rezultatul: 235.', 'Занимаем из сотен: 13 − 8 = 5; 9 − 6 = 3; 3 − 1 = 2. Итог: 235.'),
          hint: t('Unitățile 3 nu ajung pentru 8, iar zecile sunt 0. Împrumută din sute, apoi din zeci.', 'Единиц 3 не хватает для 8, а десятков нет (0). Займи из сотен, потом из десятков.'),
        },
        {
          q: t('Andrei avea 350 de lei. A primit 125 de lei și a cheltuit 80. Câți lei are acum?', 'У Андрея было 350 леев. Он получил 125 леев и потратил 80. Сколько леев у него теперь?'),
          options: [t('395', '395'), t('475', '475'), t('285', '285'), t('405', '405')],
          correctIdx: 0,
          expl: t('350 + 125 = 475; 475 − 80 = 395.', '350 + 125 = 475; 475 − 80 = 395.'),
          hint: t('Întâi adună ce a primit, apoi scade ce a cheltuit. 350 + 125 are zecile rotunde, deci e ușor.', 'Сначала прибавь полученное, потом вычти потраченное. 350 + 125 считается легко.'),
        },
        {
          q: t('Calculează ușor: 998 + 247', 'Посчитай легко: 998 + 247'),
          options: [t('1245', '1245'), t('1145', '1145'), t('1255', '1255'), t('1235', '1235')],
          correctIdx: 0,
          expl: t('998 este cu 2 mai mic decât 1000: 1000 + 247 = 1247, apoi 1247 − 2 = 1245.', '998 на 2 меньше 1000: 1000 + 247 = 1247, затем 1247 − 2 = 1245.'),
          hint: t('998 este aproape de 1000: 998 + 247 = 1000 + 247 − 2.', '998 близко к 1000: 998 + 247 = 1000 + 247 − 2.'),
        },
        {
          q: t('Găsește numărul: 72 − ? = 35', 'Найди число: 72 − ? = 35'),
          options: [t('37', '37'), t('47', '47'), t('35', '35'), t('43', '43')],
          correctIdx: 0,
          expl: t('? = 72 − 35 = 37.', '? = 72 − 35 = 37.'),
          hint: t('Întoarce problema: 35 + ? = 72. Adună întâi zecile, apoi unitățile.', 'Переверни задачу: 35 + ? = 72. Сначала добавь десятки, потом единицы.'),
        },
        {
          q: t('Cât face 25 + 47?', 'Сколько будет 25 + 47?'),
          options: [t('72', '72'), t('62', '62'), t('77', '77'), t('67', '67')],
          correctIdx: 0,
          expl: t('5 + 7 = 12 (scriem 2, trecem 1); 2 + 4 + 1 = 7. Rezultatul: 72.', '5 + 7 = 12 (пишем 2, в уме 1); 2 + 4 + 1 = 7. Итог: 72.'),
          hint: t('Adună separat zecile și separat unitățile, apoi unește cele două rezultate.', 'Сложи отдельно десятки и отдельно единицы, потом объедини два результата.'),
        },
        {
          q: t('Cât face 63 + 19?', 'Сколько будет 63 + 19?'),
          options: [t('82', '82'), t('72', '72'), t('81', '81'), t('92', '92')],
          correctIdx: 0,
          expl: t('3 + 9 = 12 (scriem 2, trecem 1); 6 + 1 + 1 = 8.', '3 + 9 = 12 (пишем 2, в уме 1); 6 + 1 + 1 = 8.'),
          hint: t('19 este aproape de 20: adună 20, apoi scade 1 din rezultat.', '19 близко к 20: прибавь 20, затем вычти 1 из результата.'),
        },
        {
          q: t('Cât face 91 − 36?', 'Сколько будет 91 − 36?'),
          options: [t('55', '55'), t('65', '65'), t('56', '56'), t('45', '45')],
          correctIdx: 0,
          expl: t('11 − 6 = 5; 8 − 3 = 5.', '11 − 6 = 5; 8 − 3 = 5.'),
          hint: t('Unitățile 1 nu ajung pentru 6. Împrumută o zecime (11 − 6), apoi scade zecile rămase.', 'Единиц 1 не хватает для 6. Займи десяток (11 − 6), потом вычти оставшиеся десятки.'),
        },
        {
          q: t('Cât face 72 − 28?', 'Сколько будет 72 − 28?'),
          options: [t('44', '44'), t('54', '54'), t('34', '34'), t('46', '46')],
          correctIdx: 0,
          expl: t('12 − 8 = 4; 6 − 2 = 4.', '12 − 8 = 4; 6 − 2 = 4.'),
          hint: t('Unitățile 2 nu ajung pentru 8. Împrumută o zecime (12 − 8), apoi scade zecile rămase.', 'Единиц 2 не хватает для 8. Займи десяток (12 − 8), потом вычти оставшиеся десятки.'),
        },
        {
          q: t('Cât face 345 + 123?', 'Сколько будет 345 + 123?'),
          options: [t('468', '468'), t('458', '458'), t('478', '478'), t('368', '368')],
          correctIdx: 0,
          expl: t('Fără trecere: 5 + 3 = 8; 4 + 2 = 6; 3 + 1 = 4.', 'Без переноса: 5 + 3 = 8; 4 + 2 = 6; 3 + 1 = 4.'),
          hint: t('Adună pe coloane, de la unități spre sute: fiecare coloană separat. Verifică dacă vreuna depășește 9.', 'Складывай столбиком, от единиц к сотням: каждый столбец отдельно. Проверь, не больше ли 9 в каком-то столбце.'),
        },
        {
          q: t('Cât face 456 + 234?', 'Сколько будет 456 + 234?'),
          options: [t('690', '690'), t('680', '680'), t('686', '686'), t('590', '590')],
          correctIdx: 0,
          expl: t('6 + 4 = 10 (scriem 0, trecem 1); 5 + 3 + 1 = 9; 4 + 2 = 6.', '6 + 4 = 10 (пишем 0, в уме 1); 5 + 3 + 1 = 9; 4 + 2 = 6.'),
          hint: t('Începe cu unitățile: 6 + 4 ajunge la zecea următoare? Dacă da, scrii doar cifra unităților și ții minte 1 pentru zeci.', 'Начни с единиц: 6 + 4 дают следующий десяток? Если да, запиши только цифру единиц и держи 1 для десятков.'),
        },
        {
          q: t('Cât face 500 − 246?', 'Сколько будет 500 − 246?'),
          options: [t('254', '254'), t('346', '346'), t('244', '244'), t('264', '264')],
          correctIdx: 0,
          expl: t('Împrumutăm: 10 − 6 = 4; 9 − 4 = 5; 4 − 2 = 2.', 'Занимаем: 10 − 6 = 4; 9 − 4 = 5; 4 − 2 = 2.'),
          hint: t('Zecile și unitățile nu ajung direct. Împrumută din sute, apoi scade pe rând.', 'Десятков и единиц не хватает. Займи из сотен и вычитай по разрядам по очереди.'),
        },
        {
          q: t('Cât face 321 − 159?', 'Сколько будет 321 − 159?'),
          options: [t('162', '162'), t('172', '172'), t('168', '168'), t('262', '262')],
          correctIdx: 0,
          expl: t('11 − 9 = 2; 11 − 5 = 6; 3 − 1 − 1 = 1.', '11 − 9 = 2; 11 − 5 = 6; 3 − 1 − 1 = 1.'),
          hint: t('Unitățile 1 nu ajung pentru 9: împrumută din zeci. Zecile rămase nu ajung nici ele pentru 5: împrumută și din sute.', 'Единиц 1 не хватает для 9: займи из десятков. Оставшихся десятков не хватает для 5: займи и из сотен.'),
        },
        {
          q: t('Completează: 58 + ? = 90', 'Заполни: 58 + ? = 90'),
          options: [t('32', '32'), t('42', '42'), t('22', '22'), t('132', '132')],
          correctIdx: 0,
          expl: t('? = 90 − 58 = 32.', '? = 90 − 58 = 32.'),
        },
        {
          q: t('Completează: ? − 45 = 28', 'Заполни: ? − 45 = 28'),
          options: [t('73', '73'), t('63', '63'), t('17', '17'), t('83', '83')],
          correctIdx: 0,
          expl: t('? = 45 + 28 = 73.', '? = 45 + 28 = 73.'),
          hint: t('Întoarce problema: 28 + 45 = ?. Adună întâi zecile, apoi unitățile.', 'Переверни задачу: 28 + 45 = ?. Сначала сложи десятки, потом единицы.'),
        },
        {
          q: t('Calculează ușor: 299 + 348', 'Посчитай легко: 299 + 348'),
          options: [t('647', '647'), t('547', '547'), t('657', '657'), t('637', '637')],
          correctIdx: 0,
          expl: t('299 este cu 1 mai mic decât 300: 300 + 348 = 648, apoi 648 − 1 = 647.', '299 на 1 меньше 300: 300 + 348 = 648, затем 648 − 1 = 647.'),
          hint: t('299 este aproape de 300: 299 + 348 = 300 + 348 − 1.', '299 близко к 300: 299 + 348 = 300 + 348 − 1.'),
        },
        {
          q: t('Calculează ușor: 501 + 299', 'Посчитай легко: 501 + 299'),
          options: [t('800', '800'), t('700', '700'), t('810', '810'), t('790', '790')],
          correctIdx: 0,
          expl: t('501 + 299 = 500 + 300 = 800.', '501 + 299 = 500 + 300 = 800.'),
          hint: t('299 este aproape de 300: adună 300, apoi scade 1 din rezultat.', '299 близко к 300: прибавь 300, затем вычти 1 из результата.'),
        },
        {
          q: t('Cât face 45 + 45?', 'Сколько будет 45 + 45?'),
          options: [t('90', '90'), t('80', '80'), t('100', '100'), t('85', '85')],
          correctIdx: 0,
          expl: t('45 + 45 = 90.', '45 + 45 = 90.'),
          hint: t('Gândește-te la dublu: câte sunt 40 + 40 și câte sunt 5 + 5? Apoi adună cele două rezultate parțiale.', 'Подумай про удвоение: сколько будет 40 + 40 и 5 + 5? Потом сложи два частичных результата.'),
        },
        {
          q: t('Cât face 80 − 45?', 'Сколько будет 80 − 45?'),
          options: [t('35', '35'), t('45', '45'), t('25', '25'), t('55', '55')],
          correctIdx: 0,
          expl: t('80 − 40 = 40; 40 − 5 = 35.', '80 − 40 = 40; 40 − 5 = 35.'),
          hint: t('Unitățile 0 nu ajung pentru 5. Împrumută un zece de la zeci, apoi scade zecile rămase și unitățile.', 'Единиц 0 не хватает для 5. Займи один десяток у десятков, потом вычти оставшиеся десятки и единицы.'),
        },
        {
          q: t('Mama a cumpărat 2 pâini a câte 4 lei și un lapte de 6 lei. Câți lei a plătit?', 'Мама купила 2 буханки хлеба по 4 лея и молоко за 6 леев. Сколько леев она заплатила?'),
          options: [t('14', '14'), t('12', '12'), t('16', '16'), t('8', '8')],
          correctIdx: 0,
          expl: t('4 + 4 + 6 = 14.', '4 + 4 + 6 = 14.'),
          hint: t('Calculează întâi pâinea: 2 × 4 = 8, apoi adaugă laptele: 8 + 6.', 'Сначала хлеб: 2 × 4 = 8, потом прибавь молоко: 8 + 6.'),
        },
        {
          q: t('Un tren avea 250 de călători. La prima stație au coborât 80, la a doua 60. Câți călători au rămas?', 'В поезде было 250 пассажиров. На первой станции вышло 80, на второй — 60. Сколько пассажиров осталось?'),
          options: [t('110', '110'), t('130', '130'), t('100', '100'), t('120', '120')],
          correctIdx: 0,
          expl: t('250 − 80 = 170; 170 − 60 = 110.', '250 − 80 = 170; 170 − 60 = 110.'),
          hint: t('Scade pe rând: din 250 scazi cine a coborât la prima stație, apoi cine a coborât la a doua.', 'Вычитай по очереди: из 250 вычти тех, кто вышел на первой станции, потом на второй.'),
        },
        {
          q: t('Ana are 120 de lei. A cumpărat o carte de 65 de lei și creioane de 15 lei. Câți lei mai are?', 'У Аны 120 леев. Она купила книгу за 65 леев и карандаши за 15 леев. Сколько леев осталось?'),
          options: [t('40', '40'), t('50', '50'), t('30', '30'), t('45', '45')],
          correctIdx: 0,
          expl: t('65 + 15 = 80; 120 − 80 = 40.', '65 + 15 = 80; 120 − 80 = 40.'),
        },
        {
          q: t('Care este suma lui 250 și 170?', 'Чему равна сумма 250 и 170?'),
          options: [t('420', '420'), t('320', '320'), t('380', '380'), t('430', '430')],
          correctIdx: 0,
          expl: t('250 + 170 = 420.', '250 + 170 = 420.'),
          hint: t('Adună întâi sutele, apoi zecile separat, apoi unește rezultatele.', 'Сначала сложи сотни, потом десятки отдельно, потом объедини результаты.'),
        },
        {
          q: t('Cât face 999 + 1?', 'Сколько будет 999 + 1?'),
          options: [t('1000', '1000'), t('998', '998'), t('1001', '1001'), t('100', '100')],
          correctIdx: 0,
          expl: t('999 + 1 = 1000.', '999 + 1 = 1000.'),
          hint: t('Gândește-te ce număr vine imediat după 999.', 'Подумай, какое число идёт сразу после 999.'),
        },
        {
          q: t('Cât face 1000 − 1?', 'Сколько будет 1000 − 1?'),
          options: [t('999', '999'), t('900', '900'), t('1001', '1001'), t('990', '990')],
          correctIdx: 0,
          expl: t('1000 − 1 = 999.', '1000 − 1 = 999.'),
          hint: t('Gândește-te ce număr vine chiar înainte de 1000.', 'Подумай, какое число стоит сразу перед 1000.'),
        },
        {
          q: t('Diferența dintre 85 și 39 este…', 'Разность 85 и 39 — это…'),
          options: [t('46', '46'), t('54', '54'), t('56', '56'), t('45', '45')],
          correctIdx: 0,
          expl: t('85 − 39 = 46.', '85 − 39 = 46.'),
          hint: t('Diferența e scăderea mai mare minus mai mică. 39 e aproape de 40: scade 40, apoi adaugă 1 înapoi.', 'Разность — большее минус меньшее. 39 близко к 40: вычти 40, потом прибавь 1 обратно.'),
        },
        {
          q: t('Cât face 123 + 456?', 'Сколько будет 123 + 456?'),
          options: [t('579', '579'), t('569', '569'), t('589', '589'), t('679', '679')],
          correctIdx: 0,
          expl: t('3 + 6 = 9; 2 + 5 = 7; 1 + 4 = 5.', '3 + 6 = 9; 2 + 5 = 7; 1 + 4 = 5.'),
          hint: t('Adună pe coloane, de la unități: 3 + 6, apoi zecile, apoi sutele. Nu e nevoie de transport.', 'Складывай столбиком, от единиц: 3 + 6, потом десятки, потом сотни. Перехода через десяток не будет.'),
        },
        {
          q: t('Cât face 789 − 456?', 'Сколько будет 789 − 456?'),
          options: [t('333', '333'), t('323', '323'), t('343', '343'), t('233', '233')],
          correctIdx: 0,
          expl: t('9 − 6 = 3; 8 − 5 = 3; 7 − 4 = 3.', '9 − 6 = 3; 8 − 5 = 3; 7 − 4 = 3.'),
          hint: t('Nu e nevoie să împrumuți: scade cifră cu cifră, începând de la unități.', 'Занимать не нужно: вычитай цифру из цифры, начиная с единиц.'),
        },
        {
          q: t('Cât face 258 + 258?', 'Сколько будет 258 + 258?'),
          options: [t('516', '516'), t('416', '416'), t('506', '506'), t('526', '526')],
          correctIdx: 0,
          expl: t('8 + 8 = 16 (scriem 6, trecem 1); 5 + 5 + 1 = 11 (scriem 1, trecem 1); 2 + 2 + 1 = 5.', '8 + 8 = 16 (пишем 6, в уме 1); 5 + 5 + 1 = 11 (пишем 1, в уме 1); 2 + 2 + 1 = 5.'),
          hint: t('258 + 258 = 2 × 258. Sau pe coloane: 8 + 8 = 16 (scriem 6, trecem 1).', '258 + 258 = 2 × 258. Или в столбик: 8 + 8 = 16 (пишем 6, в уме 1).'),
        },
        {
          q: t('Completează: 76 − ? = 28', 'Заполни: 76 − ? = 28'),
          options: [t('48', '48'), t('38', '38'), t('58', '58'), t('42', '42')],
          correctIdx: 0,
          expl: t('? = 76 − 28 = 48.', '? = 76 − 28 = 48.'),
          hint: t('Întoarce problema: 28 + ? = 76. Adună întâi zecile, apoi unitățile.', 'Переверни задачу: 28 + ? = 76. Сначала добавь десятки, потом единицы.'),
        },
        {
          q: t('Într-o zi, Andrei a citit 24 de pagini, iar în a doua zi cu 9 mai multe. Câte pagini a citit în a doua zi?', 'В первый день Андрей прочитал 24 страницы, а во второй на 9 больше. Сколько страниц он прочитал во второй день?'),
          options: [t('33', '33'), t('15', '15'), t('35', '35'), t('32', '32')],
          correctIdx: 0,
          expl: t('24 + 9 = 33.', '24 + 9 = 33.'),
          hint: t('În a doua zi a citit cu 9 pagini mai mult: 24 + 9.', 'Во второй день он прочитал на 9 страниц больше: 24 + 9.'),
        },
        {
          q: t('Din 150 de ouă s-au folosit 70 pentru prăjituri și 30 pentru clătite. Câte ouă au rămas?', 'Из 150 яиц 70 использовали для пирожных, а 30 — для блинов. Сколько яиц осталось?'),
          options: [t('50', '50'), t('60', '60'), t('40', '40'), t('80', '80')],
          correctIdx: 0,
          expl: t('70 + 30 = 100; 150 − 100 = 50.', '70 + 30 = 100; 150 − 100 = 50.'),
          hint: t('Întâi află cât s-a folosit în total: 70 + 30. Apoi scade din 150.', 'Сначала узнай, сколько использовали всего: 70 + 30. Потом вычти из 150.'),
        },
        {
          q: t('Cât face 400 + 400?', 'Сколько будет 400 + 400?'),
          options: [t('800', '800'), t('400', '400'), t('880', '880'), t('440', '440')],
          correctIdx: 0,
          expl: t('4 sute + 4 sute = 8 sute.', '4 сотни + 4 сотни = 8 сотен.'),
          hint: t('Gândește-te la sute: câte sute are numărul și câte sute adaugi?', 'Подумай о сотнях: сколько сотен в числе и сколько сотен прибавляешь?'),
        },
        {
          q: t('Cât face 640 − 60?', 'Сколько будет 640 − 60?'),
          options: [t('580', '580'), t('560', '560'), t('700', '700'), t('570', '570')],
          correctIdx: 0,
          expl: t('640 − 60 = 580.', '640 − 60 = 580.'),
          hint: t('Scade zecile: câte zeci sunt în 640 și câte zeci scazi? Unitățile rămân la fel.', 'Вычти десятки: сколько десятков в 640 и сколько вычитаешь? Единицы остаются прежними.'),
        },
        {
          q: t('Cât face 37 + 65?', 'Сколько будет 37 + 65?'),
          options: [t('102', '102'), t('92', '92'), t('112', '112'), t('101', '101')],
          correctIdx: 0,
          expl: t('7 + 5 = 12 (scriem 2, trecem 1); 3 + 6 + 1 = 10. Rezultatul: 102.', '7 + 5 = 12 (пишем 2, в уме 1); 3 + 6 + 1 = 10. Итог: 102.'),
          hint: t('Completează întâi până la zecea următoare: cât îi lipsește lui 37 ca să ajungă la 40? Restul din 65 îl adaugi după.', 'Сначала доведи до ближайшего десятка: сколько не хватает 37, чтобы стало 40? Остаток от 65 прибавишь после.'),
        },
        {
          q: t('Cât face 102 − 58?', 'Сколько будет 102 − 58?'),
          options: [t('44', '44'), t('54', '54'), t('46', '46'), t('34', '34')],
          correctIdx: 0,
          expl: t('12 − 8 = 4; 9 − 5 = 4.', '12 − 8 = 4; 9 − 5 = 4.'),
          hint: t('Unitățile 2 nu ajung pentru 8, iar zecile sunt 0. Împrumută din sute, apoi din zeci.', 'Единиц 2 не хватает для 8, а десятков нет (0). Займи из сотен, потом из десятков.'),
        },
        {
          q: t('Cu cât mai mare este 72 decât 38?', 'На сколько 72 больше, чем 38?'),
          options: [t('34', '34'), t('44', '44'), t('24', '24'), t('36', '36')],
          correctIdx: 0,
          expl: t('72 − 38 = 34.', '72 − 38 = 34.'),
          hint: t('„Cu cât mai mare” înseamnă o diferență: scazi numărul mai mic din cel mai mare. 38 e aproape de 40.', '„На сколько больше” — это разность: меньшее вычитаем из большего. 38 близко к 40.'),
        },
        {
          q: t('Adună: 15 + 25 + 35', 'Посчитай: 15 + 25 + 35'),
          options: [t('75', '75'), t('65', '65'), t('80', '80'), t('70', '70')],
          correctIdx: 0,
          expl: t('15 + 25 = 40; 40 + 35 = 75.', '15 + 25 = 40; 40 + 35 = 75.'),
          hint: t('Adună primele două numere dacă dau un număr rotund, apoi adaugă al treilea.', 'Сложи первые два числа, если получается круглое число, потом прибавь третье.'),
        },
        {
          q: t('Scade: 100 − 30 − 25', 'Вычти: 100 − 30 − 25'),
          options: [t('45', '45'), t('55', '55'), t('35', '35'), t('50', '50')],
          correctIdx: 0,
          expl: t('100 − 30 = 70; 70 − 25 = 45.', '100 − 30 = 70; 70 − 25 = 45.'),
          hint: t('Scade pe rând: întâi 30, apoi din ce rămâne scade 25.', 'Вычитай по очереди: сначала 30, потом из остатка 25.'),
        },
        {
          q: t('O fermă are 320 de găini și 180 de rațe. Câte păsări sunt în total?', 'На ферме 320 кур и 180 уток. Сколько птиц всего?'),
          options: [t('500', '500'), t('400', '400'), t('480', '480'), t('520', '520')],
          correctIdx: 0,
          expl: t('320 + 180 = 500.', '320 + 180 = 500.'),
          hint: t('Adună separat sutele, apoi zecile, apoi unește rezultatele.', 'Сложи отдельно сотни, потом десятки, потом объедини результаты.'),
        },
        {
          q: t('Tata a mers 245 km în prima zi și 198 km în a doua. Câți km a mers în total?', 'Папа проехал 245 км в первый день и 198 км во второй. Сколько км всего?'),
          options: [t('443', '443'), t('433', '433'), t('343', '343'), t('453', '453')],
          correctIdx: 0,
          expl: t('245 + 198 = 443 (198 = 200 − 2: 245 + 200 = 445, apoi 445 − 2 = 443).', '245 + 198 = 443 (198 = 200 − 2: 245 + 200 = 445, затем 445 − 2 = 443).'),
          hint: t('198 este aproape de 200: adună 200, apoi scade 2 din rezultat.', '198 близко к 200: прибавь 200, затем вычти 2 из результата.'),
        },
        {
          q: t('Cât face 900 − 350?', 'Сколько будет 900 − 350?'),
          options: [t('550', '550'), t('650', '650'), t('540', '540'), t('450', '450')],
          correctIdx: 0,
          expl: t('900 − 300 = 600; 600 − 50 = 550.', '900 − 300 = 600; 600 − 50 = 550.'),
          hint: t('Zecile și unitățile sunt 0: împrumută dintr-o sută, apoi scade 350 pe rând.', 'Десятков и единиц нет (0): займи из сотни и вычитай 350 по разрядам.'),
        },
        {
          q: t('Găsește numărul: 120 + ? − 40 = 100', 'Найди число: 120 + ? − 40 = 100'),
          options: [t('20', '20'), t('40', '40'), t('60', '60'), t('10', '10')],
          correctIdx: 0,
          expl: t('120 + 20 = 140; 140 − 40 = 100.', '120 + 20 = 140; 140 − 40 = 100.'),
          hint: t('Calculează întâi 120 − 40. Apoi întreabă-te cât trebuie adăugat ca să ajungi la 100.', 'Сначала посчитай 120 − 40. Потом спроси себя, сколько нужно прибавить, чтобы получить 100.'),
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
      img: '/courses/p24/ch3.webp',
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
            'На 10: приписывай ноль (10 × 7 = 70). На 5: результат оканчивается на 0 или 5 (5 × 6 = 30). На 2: это удвоение (2 × 8 = 16). На 9: считай пальцами — загни нужный палец и посчитай пальцы до и после. На 1: число остаётся. На 0: всегда 0.',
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
        {
          problem: t('Calculează 7 × 14 folosind proprietățile înmulțirii.', 'Посчитай 7 × 14, используя свойства умножения.'),
          steps: [
            t('14 = 10 + 4.', '14 = 10 + 4.'),
            t('7 × 10 = 70.', '7 × 10 = 70.'),
            t('7 × 4 = 28.', '7 × 4 = 28.'),
            t('70 + 28 = 98.', '70 + 28 = 98.'),
          ],
          answer: t('7 × 14 = 98', '7 × 14 = 98'),
        },
        {
          problem: t('5 prieteni cumpără câte 8 bilete. Câte bilete cumpără în total? Scrie două moduri.', '5 друзей покупают по 8 билетов. Сколько билетов они купят всего? Запиши двумя способами.'),
          steps: [
            t('8 + 8 + 8 + 8 + 8 = 40.', '8 + 8 + 8 + 8 + 8 = 40.'),
            t('5 × 8 = 40.', '5 × 8 = 40.'),
            t('Ambele moduri dau 40.', 'Оба способа дают 40.'),
          ],
          answer: t('5 × 8 = 40 de bilete', '5 × 8 = 40 билетов'),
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
        {
          q: t('Completează: ? × 7 = 42', 'Заполни: ? × 7 = 42'),
          options: [t('5', '5'), t('6', '6'), t('7', '7'), t('8', '8')],
          correctIdx: 1,
          expl: t('42 : 7 = 6, deci 6 × 7 = 42.', '42 : 7 = 6, значит 6 × 7 = 42.'),
        },
        {
          q: t('Dacă 8 × 3 = 24, atunci 3 × 8 = ?', 'Если 8 × 3 = 24, то 3 × 8 = ?'),
          options: [t('24', '24'), t('38', '38'), t('11', '11'), t('28', '28')],
          correctIdx: 0,
          expl: t('Ordinea factorilor nu schimbă produsul: 3 × 8 = 8 × 3 = 24.', 'Порядок множителей не меняет произведение: 3 × 8 = 8 × 3 = 24.'),
        },
        {
          q: t('Cât face 9 × 6?', 'Сколько будет 9 × 6?'),
          options: [t('45', '45'), t('54', '54'), t('63', '63'), t('56', '56')],
          correctIdx: 1,
          expl: t('9 × 6 = 54. Truc: cifrele rezultatului însumate dau 9 (5 + 4 = 9).', '9 × 6 = 54. Приём: цифры результата в сумме дают 9 (5 + 4 = 9).'),
        },
        {
          q: t('Cât face 7 × 2 + 7?', 'Сколько будет 7 × 2 + 7?'),
          options: [t('14', '14'), t('21', '21'), t('27', '27'), t('70', '70')],
          correctIdx: 1,
          expl: t('7 × 2 + 7 = 7 × 3 = 21.', '7 × 2 + 7 = 7 × 3 = 21.'),
        },
        {
          q: t('Calculează: 20 − 4 × 3', 'Посчитай: 20 − 4 × 3'),
          options: [t('48', '48'), t('12', '12'), t('8', '8'), t('16', '16')],
          correctIdx: 2,
          expl: t('Mai întâi înmulțirea: 4 × 3 = 12. Apoi: 20 − 12 = 8.', 'Сначала умножение: 4 × 3 = 12. Затем: 20 − 12 = 8.'),
          hint: t('Întâi înmulțirea: 4 × 3. Apoi scade rezultatul din 20.', 'Сначала умножение: 4 × 3. Потом вычти результат из 20.'),
        },
        {
          q: t('Într-o cutie sunt 6 rânduri cu câte 7 creioane. Câte creioane sunt în 3 astfel de cutii?', 'В коробке 6 рядов по 7 карандашей. Сколько карандашей в 3 таких коробках?'),
          options: [t('21', '21'), t('42', '42'), t('105', '105'), t('126', '126')],
          correctIdx: 3,
          expl: t('Într-o cutie: 6 × 7 = 42. În 3 cutii: 42 × 3 = 126.', 'В одной коробке: 6 × 7 = 42. В 3 коробках: 42 × 3 = 126.'),
        },
        {
          q: t('Cât face 2 × 8?', 'Сколько будет 2 × 8?'),
          options: [t('16', '16'), t('10', '10'), t('18', '18'), t('12', '12')],
          correctIdx: 0,
          expl: t('2 × 8 = 16.', '2 × 8 = 16.'),
        },
        {
          q: t('Cât face 3 × 7?', 'Сколько будет 3 × 7?'),
          options: [t('21', '21'), t('24', '24'), t('17', '17'), t('28', '28')],
          correctIdx: 0,
          expl: t('3 × 7 = 21.', '3 × 7 = 21.'),
        },
        {
          q: t('Cât face 5 × 5?', 'Сколько будет 5 × 5?'),
          options: [t('25', '25'), t('30', '30'), t('20', '20'), t('15', '15')],
          correctIdx: 0,
          expl: t('5 × 5 = 25.', '5 × 5 = 25.'),
        },
        {
          q: t('Cât face 8 × 8?', 'Сколько будет 8 × 8?'),
          options: [t('64', '64'), t('56', '56'), t('72', '72'), t('48', '48')],
          correctIdx: 0,
          expl: t('8 × 8 = 64.', '8 × 8 = 64.'),
        },
        {
          q: t('Cât face 6 × 9?', 'Сколько будет 6 × 9?'),
          options: [t('54', '54'), t('45', '45'), t('63', '63'), t('56', '56')],
          correctIdx: 0,
          expl: t('6 × 9 = 54.', '6 × 9 = 54.'),
        },
        {
          q: t('Cât face 7 × 7?', 'Сколько будет 7 × 7?'),
          options: [t('49', '49'), t('42', '42'), t('56', '56'), t('63', '63')],
          correctIdx: 0,
          expl: t('7 × 7 = 49.', '7 × 7 = 49.'),
        },
        {
          q: t('Cât face 4 × 12?', 'Сколько будет 4 × 12?'),
          options: [t('48', '48'), t('36', '36'), t('44', '44'), t('32', '32')],
          correctIdx: 0,
          expl: t('4 × 12 = 48.', '4 × 12 = 48.'),
        },
        {
          q: t('Cât face 10 × 10?', 'Сколько будет 10 × 10?'),
          options: [t('100', '100'), t('10', '10'), t('20', '20'), t('110', '110')],
          correctIdx: 0,
          expl: t('10 × 10 = 100.', '10 × 10 = 100.'),
        },
        {
          q: t('Completează: 6 × ? = 36', 'Заполни: 6 × ? = 36'),
          options: [t('6', '6'), t('4', '4'), t('9', '9'), t('3', '3')],
          correctIdx: 0,
          expl: t('36 : 6 = 6.', '36 : 6 = 6.'),
        },
        {
          q: t('Completează: ? × 9 = 63', 'Заполни: ? × 9 = 63'),
          options: [t('6', '6'), t('7', '7'), t('8', '8'), t('5', '5')],
          correctIdx: 1,
          expl: t('63 : 9 = 7.', '63 : 9 = 7.'),
        },
        {
          q: t('Cât face 0 × 15?', 'Сколько будет 0 × 15?'),
          options: [t('0', '0'), t('15', '15'), t('1', '1'), t('25', '25')],
          correctIdx: 0,
          expl: t('Orice număr înmulțit cu 0 dă 0.', 'Любое число, умноженное на 0, даёт 0.'),
        },
        {
          q: t('Cât face 1 × 25?', 'Сколько будет 1 × 25?'),
          options: [t('25', '25'), t('1', '1'), t('24', '24'), t('26', '26')],
          correctIdx: 0,
          expl: t('Orice număr înmulțit cu 1 dă el însuși.', 'Любое число, умноженное на 1, даёт само себя.'),
        },
        {
          q: t('Cât face 11 × 3?', 'Сколько будет 11 × 3?'),
          options: [t('33', '33'), t('23', '23'), t('13', '13'), t('44', '44')],
          correctIdx: 0,
          expl: t('11 × 3 = 33.', '11 × 3 = 33.'),
        },
        {
          q: t('Cât face 9 × 9?', 'Сколько будет 9 × 9?'),
          options: [t('81', '81'), t('72', '72'), t('99', '99'), t('63', '63')],
          correctIdx: 0,
          expl: t('9 × 9 = 81.', '9 × 9 = 81.'),
        },
        {
          q: t('Calculează: 5 × 4 + 20', 'Посчитай: 5 × 4 + 20'),
          options: [t('40', '40'), t('30', '30'), t('45', '45'), t('60', '60')],
          correctIdx: 0,
          expl: t('Mai întâi înmulțirea: 5 × 4 = 20; 20 + 20 = 40.', 'Сначала умножение: 5 × 4 = 20; 20 + 20 = 40.'),
        },
        {
          q: t('Calculează: 30 − 3 × 6', 'Посчитай: 30 − 3 × 6'),
          options: [t('12', '12'), t('162', '162'), t('24', '24'), t('18', '18')],
          correctIdx: 0,
          expl: t('Mai întâi înmulțirea: 3 × 6 = 18; 30 − 18 = 12.', 'Сначала умножение: 3 × 6 = 18; 30 − 18 = 12.'),
          hint: t('Ordinea: întâi înmulțirea 3 × 6, apoi scăderea din 30.', 'Порядок: сначала умножение 3 × 6, потом вычитание из 30.'),
        },
        {
          q: t('Cât face 2 × 3 × 5?', 'Сколько будет 2 × 3 × 5?'),
          options: [t('30', '30'), t('25', '25'), t('10', '10'), t('60', '60')],
          correctIdx: 0,
          expl: t('(2 × 3) × 5 = 6 × 5 = 30.', '(2 × 3) × 5 = 6 × 5 = 30.'),
        },
        {
          q: t('Într-un coș sunt 6 lăzi cu câte 8 mere. Câte mere sunt în coș?', 'В корзине 6 ящиков по 8 яблок. Сколько яблок в корзине?'),
          options: [t('48', '48'), t('14', '14'), t('42', '42'), t('54', '54')],
          correctIdx: 0,
          expl: t('6 × 8 = 48.', '6 × 8 = 48.'),
        },
        {
          q: t('Un bilet costă 4 lei. Cât plătesc 7 copii?', 'Билет стоит 4 лея. Сколько заплатят 7 детей?'),
          options: [t('28', '28'), t('21', '21'), t('32', '32'), t('24', '24')],
          correctIdx: 0,
          expl: t('4 × 7 = 28.', '4 × 7 = 28.'),
        },
        {
          q: t('O săptămână are 7 zile. Câte zile au 4 săptămâni?', 'В неделе 7 дней. Сколько дней в 4 неделях?'),
          options: [t('28', '28'), t('21', '21'), t('24', '24'), t('35', '35')],
          correctIdx: 0,
          expl: t('7 × 4 = 28.', '7 × 4 = 28.'),
        },
        {
          q: t('O mașină are 4 roți. Câte roți au 5 mașini?', 'У машины 4 колеса. Сколько колёс у 5 машин?'),
          options: [t('20', '20'), t('25', '25'), t('9', '9'), t('15', '15')],
          correctIdx: 0,
          expl: t('4 × 5 = 20.', '4 × 5 = 20.'),
        },
        {
          q: t('Cât face 12 × 2?', 'Сколько будет 12 × 2?'),
          options: [t('24', '24'), t('14', '14'), t('22', '22'), t('32', '32')],
          correctIdx: 0,
          expl: t('12 × 2 = 24.', '12 × 2 = 24.'),
        },
        {
          q: t('Cât face 12 × 4?', 'Сколько будет 12 × 4?'),
          options: [t('48', '48'), t('36', '36'), t('44', '44'), t('28', '28')],
          correctIdx: 0,
          expl: t('12 × 4 = 48.', '12 × 4 = 48.'),
        },
        {
          q: t('Cât face 3 × 3 + 3 + 3?', 'Сколько будет 3 × 3 + 3 + 3?'),
          options: [t('15', '15'), t('18', '18'), t('27', '27'), t('12', '12')],
          correctIdx: 0,
          expl: t('3 × 3 = 9; 9 + 3 + 3 = 15.', '3 × 3 = 9; 9 + 3 + 3 = 15.'),
        },
        {
          q: t('Cât face 8 × 5 − 10?', 'Сколько будет 8 × 5 − 10?'),
          options: [t('30', '30'), t('20', '20'), t('40', '40'), t('25', '25')],
          correctIdx: 0,
          expl: t('8 × 5 = 40; 40 − 10 = 30.', '8 × 5 = 40; 40 − 10 = 30.'),
          hint: t('Întâi înmulțirea 8 × 5, apoi scade 10 din rezultat.', 'Сначала умножь 8 × 5, потом вычти 10 из результата.'),
        },
        {
          q: t('Cât face 4 × 9 + 4?', 'Сколько будет 4 × 9 + 4?'),
          options: [t('40', '40'), t('32', '32'), t('44', '44'), t('36', '36')],
          correctIdx: 0,
          expl: t('4 × 9 = 36; 36 + 4 = 40 (adică 4 × 10 = 40).', '4 × 9 = 36; 36 + 4 = 40 (то есть 4 × 10 = 40).'),
        },
        {
          q: t('Cât face 7 × 3 × 1?', 'Сколько будет 7 × 3 × 1?'),
          options: [t('21', '21'), t('7', '7'), t('3', '3'), t('28', '28')],
          correctIdx: 0,
          expl: t('7 × 3 = 21; 21 × 1 = 21.', '7 × 3 = 21; 21 × 1 = 21.'),
        },
        {
          q: t('3 echipe au câte 11 jucători. Câți jucători sunt în total?', 'В 3 командах по 11 игроков. Сколько игроков всего?'),
          options: [t('33', '33'), t('14', '14'), t('44', '44'), t('22', '22')],
          correctIdx: 0,
          expl: t('3 × 11 = 33.', '3 × 11 = 33.'),
        },
        {
          q: t('Într-o cutie sunt 9 ouă. Câte ouă sunt în 6 cutii?', 'В коробке 9 яиц. Сколько яиц в 6 коробках?'),
          options: [t('54', '54'), t('45', '45'), t('36', '36'), t('15', '15')],
          correctIdx: 0,
          expl: t('9 × 6 = 54.', '9 × 6 = 54.'),
        },
        {
          q: t('Care este produsul lui 6 cu 6?', 'Чему равно произведение 6 и 6?'),
          options: [t('36', '36'), t('12', '12'), t('66', '66'), t('32', '32')],
          correctIdx: 0,
          expl: t('6 × 6 = 36.', '6 × 6 = 36.'),
        },
        {
          q: t('Cât face 2 × 2 × 2?', 'Сколько будет 2 × 2 × 2?'),
          options: [t('8', '8'), t('6', '6'), t('4', '4'), t('12', '12')],
          correctIdx: 0,
          expl: t('(2 × 2) × 2 = 4 × 2 = 8.', '(2 × 2) × 2 = 4 × 2 = 8.'),
        },
        {
          q: t('Cât face 15 × 2?', 'Сколько будет 15 × 2?'),
          options: [t('30', '30'), t('25', '25'), t('20', '20'), t('35', '35')],
          correctIdx: 0,
          expl: t('15 × 2 = 30.', '15 × 2 = 30.'),
        },
        {
          q: t('Cât face 20 × 3?', 'Сколько будет 20 × 3?'),
          options: [t('60', '60'), t('23', '23'), t('50', '50'), t('63', '63')],
          correctIdx: 0,
          expl: t('20 × 3 = 60.', '20 × 3 = 60.'),
        },
        {
          q: t('Cât face 50 × 2?', 'Сколько будет 50 × 2?'),
          options: [t('100', '100'), t('52', '52'), t('70', '70'), t('120', '120')],
          correctIdx: 0,
          expl: t('50 × 2 = 100.', '50 × 2 = 100.'),
        },
        {
          q: t('Un caiet costă 3 lei. Cât costă 12 caiete?', 'Тетрадь стоит 3 лея. Сколько стоят 12 тетрадей?'),
          options: [t('36', '36'), t('15', '15'), t('26', '26'), t('33', '33')],
          correctIdx: 0,
          expl: t('3 × 12 = 36.', '3 × 12 = 36.'),
        },
        {
          q: t('Cât face 13 × 3?', 'Сколько будет 13 × 3?'),
          options: [t('39', '39'), t('26', '26'), t('29', '29'), t('36', '36')],
          correctIdx: 0,
          expl: t('13 × 3 = 39.', '13 × 3 = 39.'),
        },
        {
          q: t('Dacă 9 × 7 = 63, atunci 7 × 9 = ?', 'Если 9 × 7 = 63, то 7 × 9 = ?'),
          options: [t('63', '63'), t('79', '79'), t('16', '16'), t('73', '73')],
          correctIdx: 0,
          expl: t('Ordinea factorilor nu schimbă produsul: 7 × 9 = 63.', 'Порядок множителей не меняет произведение: 7 × 9 = 63.'),
        },
        {
          q: t('Cât face 6 × 5 + 5 × 4?', 'Сколько будет 6 × 5 + 5 × 4?'),
          options: [t('50', '50'), t('40', '40'), t('60', '60'), t('45', '45')],
          correctIdx: 0,
          expl: t('6 × 5 = 30; 5 × 4 = 20; 30 + 20 = 50.', '6 × 5 = 30; 5 × 4 = 20; 30 + 20 = 50.'),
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
      img: '/courses/p24/ch4.webp',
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
        {
          problem: t('90 de copii se împart în grupuri egale de câte 25. Câte grupuri complete se formează și câți copii rămân?', '90 детей делят на равные группы по 25. Сколько полных групп получится и сколько детей останется?'),
          steps: [
            t('25 × 3 = 75.', '25 × 3 = 75.'),
            t('90 − 75 = 15.', '90 − 75 = 15.'),
            t('Deci se formează 3 grupuri complete și rămân 15 copii.', 'Значит, получается 3 полные группы и остаётся 15 детей.'),
          ],
          answer: t('3 grupuri și 15 copii', '3 группы и 15 детей'),
        },
        {
          problem: t('Împărțitorul este 6, câtul este 9, iar restul 4. Care este numărul împărțit?', 'Делитель — 6, частное — 9, остаток — 4. Какое число делили?'),
          steps: [
            t('6 × 9 = 54.', '6 × 9 = 54.'),
            t('54 + 4 = 58.', '54 + 4 = 58.'),
          ],
          answer: t('58', '58'),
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
        {
          q: t('Completează: 56 : ? = 7', 'Заполни: 56 : ? = 7'),
          options: [t('6', '6'), t('7', '7'), t('8', '8'), t('9', '9')],
          correctIdx: 2,
          expl: t('56 : 7 = 8, deci 56 : 8 = 7.', '56 : 7 = 8, значит 56 : 8 = 7.'),
        },
        {
          q: t('Cât face 48 : 4?', 'Сколько будет 48 : 4?'),
          options: [t('12', '12'), t('14', '14'), t('10', '10'), t('16', '16')],
          correctIdx: 0,
          expl: t('48 = 40 + 8; 40 : 4 = 10; 8 : 4 = 2; 10 + 2 = 12.', '48 = 40 + 8; 40 : 4 = 10; 8 : 4 = 2; 10 + 2 = 12.'),
        },
        {
          q: t('Ce înseamnă 17 : 5 = 3 rest 2?', 'Что означает 17 : 5 = 3, остаток 2?'),
          options: [t('17 = 5 × 3 + 2', '17 = 5 × 3 + 2'), t('17 = 5 × 2 + 3', '17 = 5 × 2 + 3'), t('17 = 5 + 3 × 2', '17 = 5 + 3 × 2'), t('17 = 5 × 3 × 2', '17 = 5 × 3 × 2')],
          correctIdx: 0,
          expl: t('Restul se adaugă la produs: 5 × 3 + 2 = 15 + 2 = 17.', 'Остаток прибавляется к произведению: 5 × 3 + 2 = 15 + 2 = 17.'),
        },
        {
          q: t('24 de copii se împart în echipe egale de câte 6. Câte echipe se formează?', '24 детей делят на равные команды по 6. Сколько команд получится?'),
          options: [t('3', '3'), t('4', '4'), t('5', '5'), t('6', '6')],
          correctIdx: 1,
          expl: t('24 : 6 = 4 echipe.', '24 : 6 = 4 команды.'),
        },
        {
          q: t('Cât este 9 : 9?', 'Сколько будет 9 : 9?'),
          options: [t('0', '0'), t('1', '1'), t('9', '9'), t('81', '81')],
          correctIdx: 1,
          expl: t('Orice număr mai mare ca 0, împărțit la el însuși, dă 1.', 'Любое число больше 0, делённое на само себя, даёт 1.'),
        },
        {
          q: t('48 de bomboane se împart egal la 4 prieteni, iar fiecare mănâncă 5 bomboane. Câte bomboane îi mai rămân fiecăruia?', '48 конфет делят поровну на 4 друзей, и каждый съедает 5 конфет. Сколько конфет останется у каждого?'),
          options: [t('7', '7'), t('11', '11'), t('3', '3'), t('19', '19')],
          correctIdx: 0,
          expl: t('Fiecare primește 48 : 4 = 12. După ce mănâncă 5: 12 − 5 = 7.', 'Каждому достаётся 48 : 4 = 12. После того как съели 5: 12 − 5 = 7.'),
          hint: t('Întâi împarte bomboanele la 4 prieteni (câte primește fiecare), apoi scade ce mănâncă fiecare.', 'Сначала раздели конфеты на 4 друзей (сколько получает каждый), потом вычти, сколько съедает каждый.'),
        },
        {
          q: t('Cât face 36 : 6?', 'Сколько будет 36 : 6?'),
          options: [t('6', '6'), t('9', '9'), t('4', '4'), t('7', '7')],
          correctIdx: 0,
          expl: t('36 : 6 = 6.', '36 : 6 = 6.'),
        },
        {
          q: t('Cât face 40 : 8?', 'Сколько будет 40 : 8?'),
          options: [t('5', '5'), t('4', '4'), t('8', '8'), t('6', '6')],
          correctIdx: 0,
          expl: t('40 : 8 = 5.', '40 : 8 = 5.'),
        },
        {
          q: t('Cât face 81 : 9?', 'Сколько будет 81 : 9?'),
          options: [t('9', '9'), t('7', '7'), t('8', '8'), t('6', '6')],
          correctIdx: 0,
          expl: t('81 : 9 = 9.', '81 : 9 = 9.'),
        },
        {
          q: t('Cât face 64 : 8?', 'Сколько будет 64 : 8?'),
          options: [t('8', '8'), t('7', '7'), t('9', '9'), t('6', '6')],
          correctIdx: 0,
          expl: t('64 : 8 = 8.', '64 : 8 = 8.'),
        },
        {
          q: t('Cât face 100 : 10?', 'Сколько будет 100 : 10?'),
          options: [t('10', '10'), t('1', '1'), t('100', '100'), t('5', '5')],
          correctIdx: 0,
          expl: t('100 : 10 = 10.', '100 : 10 = 10.'),
        },
        {
          q: t('Cât face 20 : 4?', 'Сколько будет 20 : 4?'),
          options: [t('5', '5'), t('4', '4'), t('6', '6'), t('10', '10')],
          correctIdx: 0,
          expl: t('20 : 4 = 5.', '20 : 4 = 5.'),
        },
        {
          q: t('Cât face 27 : 3?', 'Сколько будет 27 : 3?'),
          options: [t('9', '9'), t('6', '6'), t('7', '7'), t('8', '8')],
          correctIdx: 0,
          expl: t('27 : 3 = 9.', '27 : 3 = 9.'),
        },
        {
          q: t('Cât face 35 : 5?', 'Сколько будет 35 : 5?'),
          options: [t('7', '7'), t('5', '5'), t('6', '6'), t('8', '8')],
          correctIdx: 0,
          expl: t('35 : 5 = 7.', '35 : 5 = 7.'),
        },
        {
          q: t('Dacă 7 × 8 = 56, atunci 56 : 7 = ?', 'Если 7 × 8 = 56, то 56 : 7 = ?'),
          options: [t('8', '8'), t('7', '7'), t('6', '6'), t('9', '9')],
          correctIdx: 0,
          expl: t('Împărțirea este operația inversă înmulțirii: 56 : 7 = 8.', 'Деление — обратное умножению: 56 : 7 = 8.'),
        },
        {
          q: t('Completează: ? : 5 = 6', 'Заполни: ? : 5 = 6'),
          options: [t('30', '30'), t('11', '11'), t('25', '25'), t('35', '35')],
          correctIdx: 0,
          expl: t('5 × 6 = 30.', '5 × 6 = 30.'),
        },
        {
          q: t('Cât este 13 : 4?', 'Сколько будет 13 : 4?'),
          options: [t('3 rest 1', '3, остаток 1'), t('2 rest 5', '2, остаток 5'), t('3 rest 2', '3, остаток 2'), t('4 rest 1', '4, остаток 1')],
          correctIdx: 0,
          expl: t('13 = 4 × 3 + 1.', '13 = 4 × 3 + 1.'),
        },
        {
          q: t('Cât este 25 : 6?', 'Сколько будет 25 : 6?'),
          options: [t('4 rest 1', '4, остаток 1'), t('3 rest 7', '3, остаток 7'), t('5 rest 5', '5, остаток 5'), t('4 rest 2', '4, остаток 2')],
          correctIdx: 0,
          expl: t('25 = 6 × 4 + 1.', '25 = 6 × 4 + 1.'),
        },
        {
          q: t('Cât este 19 : 2?', 'Сколько будет 19 : 2?'),
          options: [t('9 rest 1', '9, остаток 1'), t('8 rest 3', '8, остаток 3'), t('9 rest 2', '9, остаток 2'), t('10 rest 1', '10, остаток 1')],
          correctIdx: 0,
          expl: t('19 = 2 × 9 + 1.', '19 = 2 × 9 + 1.'),
        },
        {
          q: t('Ce rest poate rămâne la împărțirea cu 5?', 'Какой остаток может быть при делении на 5?'),
          options: [t('0, 1, 2, 3 sau 4', '0, 1, 2, 3 или 4'), t('0, 1, 2, 3 sau 5', '0, 1, 2, 3 или 5'), t('doar 0', 'только 0'), t('1, 2, 3, 4 sau 5', '1, 2, 3, 4 или 5')],
          correctIdx: 0,
          expl: t('Restul este întotdeauna mai mic decât împărțitorul.', 'Остаток всегда меньше делителя.'),
        },
        {
          q: t('Cât face 0 : 7?', 'Сколько будет 0 : 7?'),
          options: [t('0', '0'), t('7', '7'), t('1', '1'), t('70', '70')],
          correctIdx: 0,
          expl: t('0 împărțit la orice număr mai mare ca 0 dă 0.', '0, делённое на любое число больше 0, даёт 0.'),
        },
        {
          q: t('Cât face 12 : 12?', 'Сколько будет 12 : 12?'),
          options: [t('1', '1'), t('0', '0'), t('12', '12'), t('24', '24')],
          correctIdx: 0,
          expl: t('Orice număr mai mare ca 0 împărțit la el însuși dă 1.', 'Любое число больше 0, делённое на само себя, даёт 1.'),
        },
        {
          q: t('24 de bomboane se împart egal la 3 copii. Câte bomboane primește fiecare?', '24 конфет делят поровну на 3 детей. Сколько конфет получит каждый?'),
          options: [t('8', '8'), t('6', '6'), t('7', '7'), t('9', '9')],
          correctIdx: 0,
          expl: t('24 : 3 = 8.', '24 : 3 = 8.'),
        },
        {
          q: t('40 de sticle se pun în lăzi a câte 5. Câte lăzi trebuie?', '40 бутылок складывают в ящики по 5. Сколько ящиков нужно?'),
          options: [t('8', '8'), t('5', '5'), t('7', '7'), t('10', '10')],
          correctIdx: 0,
          expl: t('40 : 5 = 8.', '40 : 5 = 8.'),
        },
        {
          q: t('Un tort are 24 de felii și sunt 6 copii. Câte felii primește fiecare?', 'У торта 24 кусочка, а детей 6. Сколько кусочков получит каждый?'),
          options: [t('4', '4'), t('3', '3'), t('5', '5'), t('6', '6')],
          correctIdx: 0,
          expl: t('24 : 6 = 4.', '24 : 6 = 4.'),
        },
        {
          q: t('Cât face 45 : 5?', 'Сколько будет 45 : 5?'),
          options: [t('9', '9'), t('8', '8'), t('7', '7'), t('6', '6')],
          correctIdx: 0,
          expl: t('45 : 5 = 9.', '45 : 5 = 9.'),
        },
        {
          q: t('Cât face 48 : 6?', 'Сколько будет 48 : 6?'),
          options: [t('8', '8'), t('7', '7'), t('9', '9'), t('6', '6')],
          correctIdx: 0,
          expl: t('48 : 6 = 8.', '48 : 6 = 8.'),
        },
        {
          q: t('Cât face 32 : 8?', 'Сколько будет 32 : 8?'),
          options: [t('4', '4'), t('6', '6'), t('8', '8'), t('5', '5')],
          correctIdx: 0,
          expl: t('32 : 8 = 4.', '32 : 8 = 4.'),
        },
        {
          q: t('Cât face 18 : 9?', 'Сколько будет 18 : 9?'),
          options: [t('2', '2'), t('3', '3'), t('1', '1'), t('9', '9')],
          correctIdx: 0,
          expl: t('18 : 9 = 2.', '18 : 9 = 2.'),
        },
        {
          q: t('Cât face 21 : 7?', 'Сколько будет 21 : 7?'),
          options: [t('3', '3'), t('2', '2'), t('7', '7'), t('4', '4')],
          correctIdx: 0,
          expl: t('21 : 7 = 3.', '21 : 7 = 3.'),
        },
        {
          q: t('Împărțitorul este 5, iar câtul este 8. Care este numărul împărțit?', 'Делитель — 5, частное — 8. Какое число делили?'),
          options: [t('40', '40'), t('13', '13'), t('35', '35'), t('45', '45')],
          correctIdx: 0,
          expl: t('5 × 8 = 40.', '5 × 8 = 40.'),
        },
        {
          q: t('Împărțitorul este 4, câtul este 7, iar restul 2. Care este numărul împărțit?', 'Делитель — 4, частное — 7, остаток — 2. Какое число делили?'),
          options: [t('30', '30'), t('28', '28'), t('26', '26'), t('32', '32')],
          correctIdx: 0,
          expl: t('4 × 7 + 2 = 28 + 2 = 30.', '4 × 7 + 2 = 28 + 2 = 30.'),
        },
        {
          q: t('56 de copii se împart în 7 echipe egale. Câți copii sunt într-o echipă?', '56 детей делят на 7 равных команд. Сколько детей в команде?'),
          options: [t('8', '8'), t('7', '7'), t('9', '9'), t('6', '6')],
          correctIdx: 0,
          expl: t('56 : 7 = 8.', '56 : 7 = 8.'),
        },
        {
          q: t('30 de ouă se pun în cofraje a câte 6. Câte cofraje sunt necesare?', '30 яиц складывают в лотки по 6. Сколько лотков нужно?'),
          options: [t('5', '5'), t('4', '4'), t('6', '6'), t('3', '3')],
          correctIdx: 0,
          expl: t('30 : 6 = 5.', '30 : 6 = 5.'),
        },
        {
          q: t('Cât face 14 : 2?', 'Сколько будет 14 : 2?'),
          options: [t('7', '7'), t('6', '6'), t('8', '8'), t('4', '4')],
          correctIdx: 0,
          expl: t('14 : 2 = 7.', '14 : 2 = 7.'),
        },
        {
          q: t('Cât face 16 : 4?', 'Сколько будет 16 : 4?'),
          options: [t('4', '4'), t('2', '2'), t('8', '8'), t('3', '3')],
          correctIdx: 0,
          expl: t('16 : 4 = 4.', '16 : 4 = 4.'),
        },
        {
          q: t('Cât face 60 : 10?', 'Сколько будет 60 : 10?'),
          options: [t('6', '6'), t('1', '1'), t('60', '60'), t('10', '10')],
          correctIdx: 0,
          expl: t('60 : 10 = 6.', '60 : 10 = 6.'),
        },
        {
          q: t('Cât face 63 : 7?', 'Сколько будет 63 : 7?'),
          options: [t('9', '9'), t('7', '7'), t('8', '8'), t('6', '6')],
          correctIdx: 0,
          expl: t('63 : 7 = 9.', '63 : 7 = 9.'),
        },
        {
          q: t('Cât este 40 : 6?', 'Сколько будет 40 : 6?'),
          options: [t('6 rest 4', '6, остаток 4'), t('5 rest 10', '5, остаток 10'), t('6 rest 3', '6, остаток 3'), t('7 rest 2', '7, остаток 2')],
          correctIdx: 0,
          expl: t('40 = 6 × 6 + 4.', '40 = 6 × 6 + 4.'),
        },
        {
          q: t('Cât este 50 : 8?', 'Сколько будет 50 : 8?'),
          options: [t('6 rest 2', '6, остаток 2'), t('7 rest 4', '7, остаток 4'), t('6 rest 6', '6, остаток 6'), t('5 rest 10', '5, остаток 10')],
          correctIdx: 0,
          expl: t('50 = 8 × 6 + 2.', '50 = 8 × 6 + 2.'),
        },
        {
          q: t('45 de copii urcă în autocare cu 9 locuri. Câte autocare sunt necesare?', '45 детей садятся в автобусы по 9 мест. Сколько автобусов нужно?'),
          options: [t('5', '5'), t('4', '4'), t('6', '6'), t('9', '9')],
          correctIdx: 0,
          expl: t('45 : 9 = 5.', '45 : 9 = 5.'),
        },
        {
          q: t('Cât face 24 : 4 + 5?', 'Сколько будет 24 : 4 + 5?'),
          options: [t('11', '11'), t('24', '24'), t('6', '6'), t('9', '9')],
          correctIdx: 0,
          expl: t('Mai întâi împărțirea: 24 : 4 = 6; 6 + 5 = 11.', 'Сначала деление: 24 : 4 = 6; 6 + 5 = 11.'),
        },
        {
          q: t('Cât face 54 : 9 − 3?', 'Сколько будет 54 : 9 − 3?'),
          options: [t('3', '3'), t('18', '18'), t('0', '0'), t('6', '6')],
          correctIdx: 0,
          expl: t('54 : 9 = 6; 6 − 3 = 3.', '54 : 9 = 6; 6 − 3 = 3.'),
          hint: t('Ordinea operațiilor: întâi împărțirea 54 : 9, apoi scade 3.', 'Порядок действий: сначала деление 54 : 9, потом вычитание 3.'),
        },
        {
          q: t('Într-o săptămână sunt 7 zile. Câte săptămâni sunt în 49 de zile?', 'В неделе 7 дней. Сколько недель в 49 днях?'),
          options: [t('7', '7'), t('8', '8'), t('6', '6'), t('9', '9')],
          correctIdx: 0,
          expl: t('49 : 7 = 7.', '49 : 7 = 7.'),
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
      img: '/courses/ch5.webp',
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
            'Периметр — это длина контура фигуры — сколько пройдёшь вдоль её краёв. Для квадрата: Р = 4 × сторона. Для прямоугольника: Р = 2 × (длина + ширина).',
          ),
          example: t('Pătrat cu latura de 6 cm → P = 4 × 6 = 24 cm.', 'Квадрат со стороной 6 см → Р = 4 × 6 = 24 см.'),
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
            t('Formula: P = 2 × (L + l).', 'Формула: Р = 2 × (Д + ш).'),
            t('L + l = 8 + 5 = 13 cm.', 'Д + ш = 8 + 5 = 13 см.'),
            t('P = 2 × 13 = 26 cm.', 'Р = 2 × 13 = 26 см.'),
          ],
          answer: t('P = 26 cm', 'Р = 26 см'),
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
        {
          problem: t('O grădină este un dreptunghi cu lungimea de 9 m și lățimea de 6 m. Ce lungime de gard este necesară pentru a o împrejmui?', 'Сад — это прямоугольник длиной 9 м и шириной 6 м. Какая длина забора нужна, чтобы огородить его?'),
          steps: [
            t('P = 2 × (lungime + lățime).', 'Р = 2 × (длина + ширина).'),
            t('P = 2 × (9 + 6) = 2 × 15.', 'Р = 2 × (9 + 6) = 2 × 15.'),
            t('P = 30 m.', 'Р = 30 м.'),
          ],
          answer: t('30 de metri', '30 метров'),
        },
        {
          problem: t('Mihai a început temele la 4:15 și a terminat la 5:05. Cât a lucrat?', 'Михай начал уроки в 4:15 и закончил в 5:05. Сколько он занимался?'),
          steps: [
            t('De la 4:15 la 5:00 sunt 45 de minute.', 'С 4:15 до 5:00 — 45 минут.'),
            t('De la 5:00 la 5:05 sunt 5 minute.', 'С 5:00 до 5:05 — 5 минут.'),
            t('45 + 5 = 50 de minute.', '45 + 5 = 50 минут.'),
          ],
          answer: t('50 de minute', '50 минут'),
        },
      ],
      practice: [
        {
          q: t('Care este perimetrul unui pătrat cu latura 6 cm?', 'Каков периметр квадрата со стороной 6 см?'),
          options: [t('12 cm', '12 см'), t('24 cm', '24 см'), t('36 cm', '36 см'), t('18 cm', '18 см')],
          correctIdx: 1,
          expl: t('P = 4 × 6 = 24 cm.', 'Р = 4 × 6 = 24 см.'),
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
          hint: t('Scade pe rând: întâi 20 din 50, apoi 7 din rezultat.', 'Вычитай по шагам: сначала 20 из 50, потом 7 из результата.'),
        },
        {
          q: t('Un dreptunghi are laturile de 7 cm și 3 cm. Care este perimetrul?', 'У прямоугольника стороны 7 см и 3 см. Какой у него периметр?'),
          options: [t('10 cm', '10 см'), t('20 cm', '20 см'), t('21 cm', '21 см'), t('14 cm', '14 см')],
          correctIdx: 1,
          expl: t('P = 2 × (7 + 3) = 2 × 10 = 20 cm.', 'Р = 2 × (7 + 3) = 2 × 10 = 20 см.'),
        },
        {
          q: t('Un pătrat are perimetrul 20 cm. Cât are latura?', 'У квадрата периметр 20 см. Какова его сторона?'),
          options: [t('4 cm', '4 см'), t('5 cm', '5 см'), t('10 cm', '10 см'), t('40 cm', '40 см')],
          correctIdx: 1,
          expl: t('Un pătrat are 4 laturi egale: 20 : 4 = 5 cm.', 'У квадрата 4 равные стороны: 20 : 4 = 5 см.'),
        },
        {
          q: t('Cât face 3 m 20 cm în centimetri?', 'Сколько это в сантиметрах: 3 м 20 см?'),
          options: [t('32 cm', '32 см'), t('320 cm', '320 см'), t('302 cm', '302 см'), t('230 cm', '230 см')],
          correctIdx: 1,
          expl: t('3 m = 300 cm; 300 + 20 = 320 cm.', '3 м = 300 см; 300 + 20 = 320 см.'),
        },
        {
          q: t('Un film durează 1 oră și 30 de minute. Câte minute durează?', 'Фильм длится 1 час 30 минут. Сколько минут он длится?'),
          options: [t('60 min', '60 мин'), t('90 min', '90 мин'), t('100 min', '100 мин'), t('130 min', '130 мин')],
          correctIdx: 1,
          expl: t('1 oră = 60 de minute; 60 + 30 = 90 de minute.', '1 час = 60 минут; 60 + 30 = 90 минут.'),
        },
        {
          q: t('O săptămână are 7 zile. Câte zile au 3 săptămâni?', 'В неделе 7 дней. Сколько дней в 3 неделях?'),
          options: [t('14', '14'), t('21', '21'), t('28', '28'), t('30', '30')],
          correctIdx: 1,
          expl: t('3 × 7 = 21 de zile.', '3 × 7 = 21 день.'),
        },
        {
          q: t('Cât face 500 g + 500 g?', 'Сколько будет 500 г + 500 г?'),
          options: [t('1 kg', '1 кг'), t('10 kg', '10 кг'), t('100 g', '100 г'), t('5 kg', '5 кг')],
          correctIdx: 0,
          expl: t('500 g + 500 g = 1000 g, iar 1000 g = 1 kg.', '500 г + 500 г = 1000 г, а 1000 г = 1 кг.'),
        },
        {
          q: t('Ce formă are 4 laturi egale și 4 unghiuri drepte?', 'Какая фигура имеет 4 равные стороны и 4 прямых угла?'),
          options: [t('pătrat', 'квадрат'), t('dreptunghi', 'прямоугольник'), t('triunghi', 'треугольник'), t('cerc', 'круг')],
          correctIdx: 0,
          expl: t('Pătratul are 4 laturi egale și 4 unghiuri drepte.', 'У квадрата 4 равные стороны и 4 прямых угла.'),
        },
        {
          q: t('Care sunt proprietățile dreptunghiului?', 'Какие свойства у прямоугольника?'),
          options: [t('4 laturi, opusele egale', '4 стороны, противоположные равны'), t('3 laturi', '3 стороны'), t('4 laturi egale', '4 равные стороны'), t('o singură latură', 'одна сторона')],
          correctIdx: 0,
          expl: t('Dreptunghiul are 4 laturi, cele opuse fiind egale.', 'У прямоугольника 4 стороны, противоположные равны.'),
        },
        {
          q: t('Câte laturi are un triunghi?', 'Сколько сторон у треугольника?'),
          options: [t('3', '3'), t('4', '4'), t('5', '5'), t('2', '2')],
          correctIdx: 0,
          expl: t('Triunghiul are 3 laturi.', 'У треугольника 3 стороны.'),
        },
        {
          q: t('Care figură NU are colțuri?', 'У какой фигуры НЕТ углов?'),
          options: [t('cerc', 'круг'), t('pătrat', 'квадрат'), t('triunghi', 'треугольник'), t('dreptunghi', 'прямоугольник')],
          correctIdx: 0,
          expl: t('Cercul nu are colțuri.', 'У круга нет углов.'),
        },
        {
          q: t('Perimetrul unui pătrat cu latura 8 cm este…', 'Периметр квадрата со стороной 8 см — это…'),
          options: [t('32 cm', '32 см'), t('16 cm', '16 см'), t('64 cm', '64 см'), t('24 cm', '24 см')],
          correctIdx: 0,
          expl: t('P = 4 × 8 = 32 cm.', 'Р = 4 × 8 = 32 см.'),
        },
        {
          q: t('Perimetrul unui dreptunghi cu laturile 5 cm și 2 cm este…', 'Периметр прямоугольника со сторонами 5 см и 2 см — это…'),
          options: [t('14 cm', '14 см'), t('10 cm', '10 см'), t('7 cm', '7 см'), t('20 cm', '20 см')],
          correctIdx: 0,
          expl: t('P = 2 × (5 + 2) = 2 × 7 = 14 cm.', 'Р = 2 × (5 + 2) = 2 × 7 = 14 см.'),
        },
        {
          q: t('Un dreptunghi are perimetrul 18 cm și lățimea 4 cm. Cât are lungimea?', 'У прямоугольника периметр 18 см, а ширина 4 см. Какова длина?'),
          options: [t('5 cm', '5 см'), t('7 cm', '7 см'), t('9 cm', '9 см'), t('4 cm', '4 см')],
          correctIdx: 0,
          expl: t('18 : 2 = 9 cm (semiperimetrul); 9 − 4 = 5 cm.', '18 : 2 = 9 см (полупериметр); 9 − 4 = 5 см.'),
        },
        {
          q: t('Un pătrat are latura 9 m. Care este perimetrul?', 'У квадрата сторона 9 м. Какой периметр?'),
          options: [t('36 m', '36 м'), t('18 m', '18 м'), t('81 m', '81 м'), t('27 m', '27 м')],
          correctIdx: 0,
          expl: t('P = 4 × 9 = 36 m.', 'Р = 4 × 9 = 36 м.'),
        },
        {
          q: t('1 km = … m', '1 км = … м'),
          options: [t('1000', '1000'), t('100', '100'), t('10', '10'), t('10000', '10000')],
          correctIdx: 0,
          expl: t('1 km = 1000 m.', '1 км = 1000 м.'),
        },
        {
          q: t('250 cm = …', '250 см = …'),
          options: [t('2 m 50 cm', '2 м 50 см'), t('25 m 5 cm', '25 м 5 см'), t('2 m 5 cm', '2 м 5 см'), t('250 m', '250 м')],
          correctIdx: 0,
          expl: t('250 cm = 200 cm + 50 cm = 2 m 50 cm.', '250 см = 200 см + 50 см = 2 м 50 см.'),
        },
        {
          q: t('5 kg = … g', '5 кг = … г'),
          options: [t('5000', '5000'), t('500', '500'), t('50', '50'), t('5', '5')],
          correctIdx: 0,
          expl: t('1 kg = 1000 g; 5 × 1000 = 5000 g.', '1 кг = 1000 г; 5 × 1000 = 5000 г.'),
        },
        {
          q: t('3000 g = … kg', '3000 г = … кг'),
          options: [t('3', '3'), t('30', '30'), t('300', '300'), t('3000', '3000')],
          correctIdx: 0,
          expl: t('1000 g = 1 kg; 3000 : 1000 = 3 kg.', '1000 г = 1 кг; 3000 : 1000 = 3 кг.'),
        },
        {
          q: t('1 oră = … minute', '1 час = … минут'),
          options: [t('60', '60'), t('100', '100'), t('30', '30'), t('10', '10')],
          correctIdx: 0,
          expl: t('1 oră = 60 de minute.', '1 час = 60 минут.'),
        },
        {
          q: t('Câte zile sunt în 24 de ore?', 'Сколько дней в 24 часах?'),
          options: [t('1', '1'), t('2', '2'), t('12', '12'), t('24', '24')],
          correctIdx: 0,
          expl: t('24 : 24 = 1 zi.', '24 : 24 = 1 день.'),
        },
        {
          q: t('O jumătate de oră = … minute', 'Полчаса = … минут'),
          options: [t('30', '30'), t('15', '15'), t('60', '60'), t('45', '45')],
          correctIdx: 0,
          expl: t('60 : 2 = 30.', '60 : 2 = 30.'),
        },
        {
          q: t('Ceasul arată 9:00. Peste 3 ore cât va arăta?', 'Часы показывают 9:00. Что они покажут через 3 часа?'),
          options: [t('12:00', '12:00'), t('11:00', '11:00'), t('1:00', '1:00'), t('10:00', '10:00')],
          correctIdx: 0,
          expl: t('9 + 3 = 12.', '9 + 3 = 12.'),
        },
        {
          q: t('De la 2:00 la 2:30 trec … minute', 'С 2:00 до 2:30 проходит … минут'),
          options: [t('30', '30'), t('20', '20'), t('28', '28'), t('40', '40')],
          correctIdx: 0,
          expl: t('De la ora 2:00 la 2:30 trec 30 de minute.', 'С 2:00 до 2:30 проходит 30 минут.'),
        },
        {
          q: t('Câte minute sunt în 4 ore?', 'Сколько минут в 4 часах?'),
          options: [t('240', '240'), t('40', '40'), t('140', '140'), t('220', '220')],
          correctIdx: 0,
          expl: t('4 × 60 = 240.', '4 × 60 = 240.'),
        },
        {
          q: t('De luni până vineri sunt … zile', 'С понедельника по пятницу … дней'),
          options: [t('5', '5'), t('4', '4'), t('6', '6'), t('7', '7')],
          correctIdx: 0,
          expl: t('luni, marți, miercuri, joi, vineri = 5 zile.', 'понедельник, вторник, среда, четверг, пятница = 5 дней.'),
        },
        {
          q: t('Ce formă are cadranul unui ceas?', 'Какую форму имеет циферблат часов?'),
          options: [t('cerc', 'круг'), t('pătrat', 'квадрат'), t('triunghi', 'треугольник'), t('dreptunghi', 'прямоугольник')],
          correctIdx: 0,
          expl: t('Cadranul ceasului este un cerc.', 'Циферблат часов — круг.'),
        },
        {
          q: t('Un dreptunghi are lungimea 10 cm și lățimea 1 cm. Care este perimetrul?', 'У прямоугольника длина 10 см, а ширина 1 см. Какой периметр?'),
          options: [t('22 cm', '22 см'), t('11 cm', '11 см'), t('20 cm', '20 см'), t('10 cm', '10 см')],
          correctIdx: 0,
          expl: t('P = 2 × (10 + 1) = 22 cm.', 'Р = 2 × (10 + 1) = 22 см.'),
        },
        {
          q: t('Latura unui pătrat este 7 m. Care este perimetrul?', 'Сторона квадрата 7 м. Какой периметр?'),
          options: [t('28 m', '28 м'), t('14 m', '14 м'), t('49 m', '49 м'), t('21 m', '21 м')],
          correctIdx: 0,
          expl: t('P = 4 × 7 = 28 m.', 'Р = 4 × 7 = 28 м.'),
        },
        {
          q: t('Câte colțuri are un dreptunghi?', 'Сколько углов у прямоугольника?'),
          options: [t('4', '4'), t('2', '2'), t('3', '3'), t('0', '0')],
          correctIdx: 0,
          expl: t('Dreptunghiul are 4 colțuri.', 'У прямоугольника 4 угла.'),
        },
        {
          q: t('Câte colțuri are un cerc?', 'Сколько углов у круга?'),
          options: [t('0', '0'), t('1', '1'), t('4', '4'), t('2', '2')],
          correctIdx: 0,
          expl: t('Cercul nu are colțuri.', 'У круга нет углов.'),
        },
        {
          q: t('Un film începe la 3:00 și durează 2 ore. Când se termină?', 'Фильм начинается в 3:00 и длится 2 часа. Когда он закончится?'),
          options: [t('5:00', '5:00'), t('4:00', '4:00'), t('6:00', '6:00'), t('5:30', '5:30')],
          correctIdx: 0,
          expl: t('3 + 2 = 5.', '3 + 2 = 5.'),
        },
        {
          q: t('Mihai doarme de la 9 seara până la 7 dimineața. Câte ore doarme?', 'Михай спит с 9 вечера до 7 утра. Сколько часов он спит?'),
          options: [t('10', '10'), t('9', '9'), t('8', '8'), t('11', '11')],
          correctIdx: 0,
          expl: t('De la 9 la 12: 3 ore; de la 12 la 7: 7 ore; 3 + 7 = 10.', 'С 9 до 12: 3 часа; с 12 до 7: 7 часов; 3 + 7 = 10.'),
        },
        {
          q: t('3 m + 7 m = … m', '3 м + 7 м = … м'),
          options: [t('10', '10'), t('21', '21'), t('4', '4'), t('37', '37')],
          correctIdx: 0,
          expl: t('3 + 7 = 10.', '3 + 7 = 10.'),
        },
        {
          q: t('40 cm + 60 cm = …', '40 см + 60 см = …'),
          options: [t('1 m', '1 м'), t('10 m', '10 м'), t('2 m', '2 м'), t('100 m', '100 м')],
          correctIdx: 0,
          expl: t('40 + 60 = 100 cm = 1 m.', '40 + 60 = 100 см = 1 м.'),
        },
        {
          q: t('1 kg − 250 g = … g', '1 кг − 250 г = … г'),
          options: [t('750', '750'), t('1250', '1250'), t('850', '850'), t('175', '175')],
          correctIdx: 0,
          expl: t('1 kg = 1000 g; 1000 − 250 = 750 g.', '1 кг = 1000 г; 1000 − 250 = 750 г.'),
          hint: t('Transformă kilogramul în grame (1 kg = 1000 g), apoi scade 250 g.', 'Переведи килограммы в граммы (1 кг = 1000 г), потом вычти 250 г.'),
        },
        {
          q: t('2 m 30 cm + 1 m 20 cm = …', '2 м 30 см + 1 м 20 см = …'),
          options: [t('3 m 50 cm', '3 м 50 см'), t('3 m 10 cm', '3 м 10 см'), t('3 m 60 cm', '3 м 60 см'), t('2 m 50 cm', '2 м 50 см')],
          correctIdx: 0,
          expl: t('2 m + 1 m = 3 m; 30 cm + 20 cm = 50 cm.', '2 м + 1 м = 3 м; 30 см + 20 см = 50 см.'),
        },
        {
          q: t('Câte laturi are pătratul?', 'Сколько сторон у квадрата?'),
          options: [t('4', '4'), t('3', '3'), t('5', '5'), t('2', '2')],
          correctIdx: 0,
          expl: t('Pătratul are 4 laturi.', 'У квадрата 4 стороны.'),
        },
        {
          q: t('2 ore și 15 minute = … minute', '2 часа 15 минут = … минут'),
          options: [t('135', '135'), t('105', '105'), t('145', '145'), t('125', '125')],
          correctIdx: 0,
          expl: t('2 × 60 = 120; 120 + 15 = 135.', '2 × 60 = 120; 120 + 15 = 135.'),
        },
        {
          q: t('Un dreptunghi are perimetrul 20 cm și lungimea 6 cm. Cât are lățimea?', 'У прямоугольника периметр 20 см, а длина 6 см. Какова ширина?'),
          options: [t('4 cm', '4 см'), t('7 cm', '7 см'), t('8 cm', '8 см'), t('3 cm', '3 см')],
          correctIdx: 0,
          expl: t('20 : 2 = 10 cm; 10 − 6 = 4 cm.', '20 : 2 = 10 см; 10 − 6 = 4 см.'),
        },
        {
          q: t('Câte zile sunt în 2 săptămâni?', 'Сколько дней в 2 неделях?'),
          options: [t('14', '14'), t('7', '7'), t('21', '21'), t('10', '10')],
          correctIdx: 0,
          expl: t('2 × 7 = 14.', '2 × 7 = 14.'),
        },
        {
          q: t('60 de minute = …', '60 минут = …'),
          options: [t('1 oră', '1 час'), t('1 zi', '1 день'), t('1 minut', '1 минута'), t('1 săptămână', '1 неделя')],
          correctIdx: 0,
          expl: t('60 de minute formează o oră.', '60 минут — это час.'),
        },
        {
          q: t('1 zi = … ore', '1 день = … часов'),
          options: [t('24', '24'), t('12', '12'), t('60', '60'), t('30', '30')],
          correctIdx: 0,
          expl: t('O zi are 24 de ore.', 'В сутках 24 часа.'),
        },
        {
          q: t('Un drum de 1 km a fost parcurs în 2 părți egale. Câți metri are fiecare parte?', 'Дорогу в 1 км прошли за 2 равные части. Сколько метров в каждой части?'),
          options: [t('500', '500'), t('200', '200'), t('100', '100'), t('250', '250')],
          correctIdx: 0,
          expl: t('1 km = 1000 m; 1000 : 2 = 500 m.', '1 км = 1000 м; 1000 : 2 = 500 м.'),
        },
        {
          q: t('În ce unitate se măsoară masa unui măr?', 'В чём измеряют массу яблока?'),
          options: [t('în grame', 'в граммах'), t('în metri', 'в метрах'), t('în litri', 'в литрах'), t('în ore', 'в часах')],
          correctIdx: 0,
          expl: t('Masa se măsoară în grame și kilograme.', 'Массу измеряют в граммах и килограммах.'),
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
      img: '/courses/ch6.webp',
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
        {
          problem: t('O cutie are 20 de bomboane. Maria ia 1/4 din ele. Câte bomboane ia?', 'В коробке 20 конфет. Мария берёт 1/4 от них. Сколько конфет она берёт?'),
          steps: [
            t('1/4 din 20 = 20 : 4.', '1/4 от 20 = 20 : 4.'),
            t('20 : 4 = 5.', '20 : 4 = 5.'),
          ],
          answer: t('5 bomboane', '5 конфет'),
        },
        {
          problem: t('Un tort are 12 felii. Mihai mănâncă 3 felii, iar Ana 4. Ce fracție din tort a rămas?', 'У торта 12 кусочков. Михай съедает 3 кусочка, а Анна — 4. Какая часть торта осталась?'),
          steps: [
            t('Au mâncat: 3 + 4 = 7 felii.', 'Съедено: 3 + 4 = 7 кусочков.'),
            t('Au rămas: 12 − 7 = 5 felii.', 'Осталось: 12 − 7 = 5 кусочков.'),
            t('A rămas 5/12 din tort.', 'Осталось 5/12 торта.'),
          ],
          answer: t('5/12 din tort', '5/12 торта'),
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
          q: t('Care fracție este mai mare: 1/3 sau 1/2?', 'Какая дробь больше: 1/3 или 1/2?'),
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
        {
          q: t('Cât este 1/3 din 21?', 'Сколько будет 1/3 от 21?'),
          options: [t('3', '3'), t('7', '7'), t('14', '14'), t('21', '21')],
          correctIdx: 1,
          expl: t('21 : 3 = 7.', '21 : 3 = 7.'),
        },
        {
          q: t('Cât este 1/5 din 45?', 'Сколько будет 1/5 от 45?'),
          options: [t('5', '5'), t('9', '9'), t('40', '40'), t('45', '45')],
          correctIdx: 1,
          expl: t('45 : 5 = 9.', '45 : 5 = 9.'),
        },
        {
          q: t('Care este mai mare: 1/2 sau 1/3?', 'Что больше: 1/2 или 1/3?'),
          options: [t('1/2', '1/2'), t('1/3', '1/3'), t('Sunt egale', 'Они равны')],
          correctIdx: 0,
          expl: t('Cu cât împărțim în mai multe părți, cu atât fiecare parte este mai mică: 1/2 > 1/3.', 'Чем на большее число частей делим, тем меньше каждая часть: 1/2 > 1/3.'),
        },
        {
          q: t('Din 12 creioane, 1/4 sunt roșii. Câte creioane roșii sunt?', 'Из 12 карандашей 1/4 — красные. Сколько красных карандашей?'),
          options: [t('3', '3'), t('4', '4'), t('6', '6'), t('9', '9')],
          correctIdx: 0,
          expl: t('12 : 4 = 3 creioane roșii.', '12 : 4 = 3 красных карандаша.'),
        },
        {
          q: t('O pizza are 8 felii. Ana mănâncă 2 felii, iar Bogdan 3. Ce fracție au mâncat împreună?', 'У пиццы 8 кусочков. Ана съедает 2 кусочка, а Богдан — 3. Какую часть они съели вместе?'),
          options: [t('5/8', '5/8'), t('4/8', '4/8'), t('5/6', '5/6'), t('3/8', '3/8')],
          correctIdx: 0,
          expl: t('2 + 3 = 5 felii din 8, adică 5/8.', '2 + 3 = 5 кусочков из 8, то есть 5/8.'),
        },
        {
          q: t('Care fracție este egală cu 1/2?', 'Какая дробь равна 1/2?'),
          options: [t('2/4', '2/4'), t('2/3', '2/3'), t('1/3', '1/3'), t('3/4', '3/4')],
          correctIdx: 0,
          expl: t('2/4 înseamnă 2 părți din 4 — adică exact jumătate din întreg.', '2/4 — это 2 части из 4, то есть ровно половина целого.'),
        },
        {
          q: t('Cât este 1/2 din 20?', 'Сколько будет 1/2 от 20?'),
          options: [t('10', '10'), t('5', '5'), t('40', '40'), t('15', '15')],
          correctIdx: 0,
          expl: t('20 : 2 = 10.', '20 : 2 = 10.'),
        },
        {
          q: t('Cât este 1/2 din 100?', 'Сколько будет 1/2 от 100?'),
          options: [t('50', '50'), t('25', '25'), t('10', '10'), t('200', '200')],
          correctIdx: 0,
          expl: t('100 : 2 = 50.', '100 : 2 = 50.'),
        },
        {
          q: t('Cât este 1/3 din 9?', 'Сколько будет 1/3 от 9?'),
          options: [t('3', '3'), t('6', '6'), t('1', '1'), t('9', '9')],
          correctIdx: 0,
          expl: t('9 : 3 = 3.', '9 : 3 = 3.'),
        },
        {
          q: t('Cât este 1/4 din 20?', 'Сколько будет 1/4 от 20?'),
          options: [t('5', '5'), t('4', '4'), t('10', '10'), t('15', '15')],
          correctIdx: 0,
          expl: t('20 : 4 = 5.', '20 : 4 = 5.'),
        },
        {
          q: t('Cât este 1/3 din 30?', 'Сколько будет 1/3 от 30?'),
          options: [t('10', '10'), t('3', '3'), t('9', '9'), t('30', '30')],
          correctIdx: 0,
          expl: t('30 : 3 = 10.', '30 : 3 = 10.'),
        },
        {
          q: t('Cât este 1/2 din 24?', 'Сколько будет 1/2 от 24?'),
          options: [t('12', '12'), t('6', '6'), t('48', '48'), t('8', '8')],
          correctIdx: 0,
          expl: t('24 : 2 = 12.', '24 : 2 = 12.'),
        },
        {
          q: t('Cât este 1/6 din 36?', 'Сколько будет 1/6 от 36?'),
          options: [t('6', '6'), t('4', '4'), t('12', '12'), t('18', '18')],
          correctIdx: 0,
          expl: t('36 : 6 = 6.', '36 : 6 = 6.'),
        },
        {
          q: t('Cât este 1/3 din 12?', 'Сколько будет 1/3 от 12?'),
          options: [t('4', '4'), t('3', '3'), t('6', '6'), t('9', '9')],
          correctIdx: 0,
          expl: t('12 : 3 = 4.', '12 : 3 = 4.'),
        },
        {
          q: t('Care este mai mare: 1/4 sau 1/8?', 'Что больше: 1/4 или 1/8?'),
          options: [t('1/4', '1/4'), t('1/8', '1/8'), t('Sunt egale', 'Они равны')],
          correctIdx: 0,
          expl: t('Cu cât întregul se împarte în mai multe părți, cu atât părțile sunt mai mici: 1/4 > 1/8.', 'Чем на большее число частей делим целое, тем меньше части: 1/4 > 1/8.'),
        },
        {
          q: t('Care este mai mare: 1/5 sau 1/2?', 'Что больше: 1/5 или 1/2?'),
          options: [t('1/2', '1/2'), t('1/5', '1/5'), t('Sunt egale', 'Они равны')],
          correctIdx: 0,
          expl: t('1/2 > 1/5.', '1/2 > 1/5.'),
        },
        {
          q: t('Care este mai mică: 1/3 sau 1/6?', 'Что меньше: 1/3 или 1/6?'),
          options: [t('1/6', '1/6'), t('1/3', '1/3'), t('Sunt egale', 'Они равны')],
          correctIdx: 0,
          expl: t('1/6 < 1/3.', '1/6 < 1/3.'),
        },
        {
          q: t('Din 18 pisici, 1/3 sunt negre. Câte pisici negre sunt?', 'Из 18 кошек 1/3 — чёрные. Сколько чёрных кошек?'),
          options: [t('6', '6'), t('3', '3'), t('9', '9'), t('12', '12')],
          correctIdx: 0,
          expl: t('18 : 3 = 6.', '18 : 3 = 6.'),
        },
        {
          q: t('Din 20 de copii, 1/4 poartă ochelari. Câți copii poartă ochelari?', 'Из 20 детей 1/4 носит очки. Сколько детей носит очки?'),
          options: [t('5', '5'), t('4', '4'), t('10', '10'), t('15', '15')],
          correctIdx: 0,
          expl: t('20 : 4 = 5.', '20 : 4 = 5.'),
        },
        {
          q: t('Jumătate din 14 bomboane = …', 'Половина от 14 конфет = …'),
          options: [t('7', '7'), t('4', '4'), t('14', '14'), t('28', '28')],
          correctIdx: 0,
          expl: t('14 : 2 = 7.', '14 : 2 = 7.'),
        },
        {
          q: t('O pizza are 8 felii. Câte felii reprezintă 1/4 din pizza?', 'У пиццы 8 кусочков. Сколько кусочков — это 1/4 пиццы?'),
          options: [t('2', '2'), t('4', '4'), t('3', '3'), t('8', '8')],
          correctIdx: 0,
          expl: t('8 : 4 = 2.', '8 : 4 = 2.'),
        },
        {
          q: t('O pizza are 8 felii. Câte felii reprezintă 1/2 din pizza?', 'У пиццы 8 кусочков. Сколько кусочков — это 1/2 пиццы?'),
          options: [t('4', '4'), t('2', '2'), t('8', '8'), t('3', '3')],
          correctIdx: 0,
          expl: t('8 : 2 = 4.', '8 : 2 = 4.'),
        },
        {
          q: t('Într-o cutie de 12 creioane, 1/2 sunt albastre. Câte creioane albastre sunt?', 'В коробке 12 карандашей, 1/2 — синие. Сколько синих карандашей?'),
          options: [t('6', '6'), t('3', '3'), t('4', '4'), t('12', '12')],
          correctIdx: 0,
          expl: t('12 : 2 = 6.', '12 : 2 = 6.'),
        },
        {
          q: t('O figură este împărțită în 4 părți egale, iar 1 parte este colorată. Ce fracție este colorată?', 'Фигуру разделили на 4 равные части, 1 часть закрашена. Какая доля закрашена?'),
          options: [t('1/4', '1/4'), t('1/3', '1/3'), t('1/2', '1/2'), t('4/1', '4/1')],
          correctIdx: 0,
          expl: t('O parte din patru: 1/4.', 'Одна часть из четырёх: 1/4.'),
        },
        {
          q: t('O figură este împărțită în 3 părți egale, iar 2 sunt colorate. Ce fracție este colorată?', 'Фигуру разделили на 3 равные части, 2 закрашены. Какая доля закрашена?'),
          options: [t('2/3', '2/3'), t('1/3', '1/3'), t('3/2', '3/2'), t('2/2', '2/2')],
          correctIdx: 0,
          expl: t('Două părți din trei: 2/3.', 'Две части из трёх: 2/3.'),
        },
        {
          q: t('Care este mai mare: 2/3 sau 1/3?', 'Что больше: 2/3 или 1/3?'),
          options: [t('2/3', '2/3'), t('1/3', '1/3'), t('Sunt egale', 'Они равны')],
          correctIdx: 0,
          expl: t('Același numitor: 2 > 1.', 'Одинаковый знаменатель: 2 > 1.'),
        },
        {
          q: t('Care este mai mare: 3/4 sau 1/4?', 'Что больше: 3/4 или 1/4?'),
          options: [t('3/4', '3/4'), t('1/4', '1/4'), t('Sunt egale', 'Они равны')],
          correctIdx: 0,
          expl: t('Același numitor: 3 > 1.', 'Одинаковый знаменатель: 3 > 1.'),
        },
        {
          q: t('Care fracție este egală cu 1/3?', 'Какая дробь равна 1/3?'),
          options: [t('2/6', '2/6'), t('2/3', '2/3'), t('3/4', '3/4'), t('1/2', '1/2')],
          correctIdx: 0,
          expl: t('2/6 înseamnă 2 părți din 6 — adică o parte din trei.', '2/6 — это 2 части из 6, то есть одна из трёх.'),
        },
        {
          q: t('Bunica are 24 de ouă și folosește 1/4 pentru cozonac. Câte ouă folosește?', 'У бабушки 24 яйца, 1/4 она берёт для кулича. Сколько яиц берёт?'),
          options: [t('6', '6'), t('4', '4'), t('12', '12'), t('8', '8')],
          correctIdx: 0,
          expl: t('24 : 4 = 6.', '24 : 4 = 6.'),
        },
        {
          q: t('Un sac are 15 kg de mere. Se vinde 1/3 din sac. Câte kg se vând?', 'В мешке 15 кг яблок. Продают 1/3 мешка. Сколько кг продают?'),
          options: [t('5', '5'), t('3', '3'), t('10', '10'), t('12', '12')],
          correctIdx: 0,
          expl: t('15 : 3 = 5.', '15 : 3 = 5.'),
        },
        {
          q: t('O grădină are 30 de flori: 1/2 sunt lalele, restul trandafiri. Câți trandafiri sunt?', 'В саду 30 цветов: 1/2 — тюльпаны, остальные розы. Сколько роз?'),
          options: [t('15', '15'), t('10', '10'), t('20', '20'), t('25', '25')],
          correctIdx: 0,
          expl: t('1/2 din 30 = 15 lalele; 30 − 15 = 15 trandafiri.', '1/2 от 30 = 15 тюльпанов; 30 − 15 = 15 роз.'),
        },
        {
          q: t('Într-o clasă de 20 de elevi, 1/5 citesc poezii. Câți elevi citesc poezii?', 'В классе 20 учеников, 1/5 читает стихи. Сколько учеников читает стихи?'),
          options: [t('4', '4'), t('5', '5'), t('10', '10'), t('3', '3')],
          correctIdx: 0,
          expl: t('20 : 5 = 4.', '20 : 5 = 4.'),
        },
        {
          q: t('Cât este 1/2 din 8?', 'Сколько будет 1/2 от 8?'),
          options: [t('4', '4'), t('2', '2'), t('8', '8'), t('6', '6')],
          correctIdx: 0,
          expl: t('8 : 2 = 4.', '8 : 2 = 4.'),
        },
        {
          q: t('Cât este 1/4 din 28?', 'Сколько будет 1/4 от 28?'),
          options: [t('7', '7'), t('4', '4'), t('14', '14'), t('21', '21')],
          correctIdx: 0,
          expl: t('28 : 4 = 7.', '28 : 4 = 7.'),
        },
        {
          q: t('Cât este 1/5 din 30?', 'Сколько будет 1/5 от 30?'),
          options: [t('6', '6'), t('5', '5'), t('3', '3'), t('15', '15')],
          correctIdx: 0,
          expl: t('30 : 5 = 6.', '30 : 5 = 6.'),
        },
        {
          q: t('Cât este 1/6 din 24?', 'Сколько будет 1/6 от 24?'),
          options: [t('4', '4'), t('6', '6'), t('2', '2'), t('12', '12')],
          correctIdx: 0,
          expl: t('24 : 6 = 4.', '24 : 6 = 4.'),
        },
        {
          q: t('Din 32 de elevi, 1/2 sunt fete. Câte fete sunt?', 'Из 32 учеников 1/2 — девочки. Сколько девочек?'),
          options: [t('16', '16'), t('8', '8'), t('24', '24'), t('32', '32')],
          correctIdx: 0,
          expl: t('32 : 2 = 16.', '32 : 2 = 16.'),
        },
        {
          q: t('O pizza a fost împărțită în 6 părți egale. Ana a mâncat 2 părți. Ce fracție a mâncat?', 'Пиццу разделили на 6 равных частей. Ана съела 2 части. Какую долю она съела?'),
          options: [t('2/6', '2/6'), t('1/6', '1/6'), t('2/3', '2/3'), t('3/6', '3/6')],
          correctIdx: 0,
          expl: t('A mâncat 2 părți din 6: 2/6.', 'Она съела 2 части из 6: 2/6.'),
        },
        {
          q: t('Din 18 creioane, 1/3 sunt verzi, 1/2 sunt albastre, restul galbene. Câte creioane galbene sunt?', 'Из 18 карандашей 1/3 — зелёные, 1/2 — синие, остальные жёлтые. Сколько жёлтых карандашей?'),
          options: [t('3', '3'), t('6', '6'), t('9', '9'), t('5', '5')],
          correctIdx: 0,
          expl: t('1/3 din 18 = 6 verzi; 1/2 din 18 = 9 albastre; 18 − 6 − 9 = 3 galbene.', '1/3 от 18 = 6 зелёных; 1/2 от 18 = 9 синих; 18 − 6 − 9 = 3 жёлтых.'),
        },
        {
          q: t('Care este numărătorul fracției 3/5?', 'Какой числитель у дроби 3/5?'),
          options: [t('3', '3'), t('5', '5'), t('5/3', '5/3'), t('15', '15')],
          correctIdx: 0,
          expl: t('Numărătorul este numărul de sus.', 'Числитель — это число сверху.'),
        },
        {
          q: t('Care este numitorul fracției 3/5?', 'Какой знаменатель у дроби 3/5?'),
          options: [t('5', '5'), t('3', '3'), t('15', '15'), t('1', '1')],
          correctIdx: 0,
          expl: t('Numitorul este numărul de jos.', 'Знаменатель — это число снизу.'),
        },
        {
          q: t('Jumătate dintr-un număr este 8. Care este numărul?', 'Половина числа равна 8. Какое это число?'),
          options: [t('16', '16'), t('4', '4'), t('8', '8'), t('12', '12')],
          correctIdx: 0,
          expl: t('8 × 2 = 16.', '8 × 2 = 16.'),
        },
        {
          q: t('A patra parte dintr-un număr este 6. Care este numărul?', 'Четвертая часть числа равна 6. Какое это число?'),
          options: [t('24', '24'), t('2', '2'), t('6', '6'), t('18', '18')],
          correctIdx: 0,
          expl: t('6 × 4 = 24.', '6 × 4 = 24.'),
        },
        {
          q: t('Un tort are 12 felii. Mihai ia 1/4 din tort, iar Ana 1/2. Câte felii au luat împreună?', 'У торта 12 кусочков. Михай берёт 1/4 торта, а Анна — 1/2. Сколько кусочков они взяли вместе?'),
          options: [t('9', '9'), t('7', '7'), t('8', '8'), t('10', '10')],
          correctIdx: 0,
          expl: t('1/4 din 12 = 3; 1/2 din 12 = 6; 3 + 6 = 9.', '1/4 от 12 = 3; 1/2 от 12 = 6; 3 + 6 = 9.'),
        },
      ],
    },
  ],
};
