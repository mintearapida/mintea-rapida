// Curiozități — întrebări de cultură generală „de ghicit” (4 variante).
// Conținutul e FIX (nu se generează), în RO și RU natural. Se selectează
// determinist din semință, iar variantele se amestecă cu RNG-ul semințat —
// doi jucători în aceeași limbă văd exact același lucru.

import { getLang, tr } from './i18n';
import { shuf } from './constants';
import type { QuizQuestion } from './quizGenerators';

export interface Curiosity {
  q: { ro: string; ru: string };
  options: Array<{ ro: string; ru: string }>;
  /** Indexul variantei corecte (înainte de amestecare). */
  correct: number;
}

export const CURIOSITIES: Curiosity[] = [
  {
    q: { ro: 'Cât de mare e inima unei balene albastre?', ru: 'Какого размера сердце синего кита?' },
    options: [
      { ro: 'Cât o mașină', ru: 'Размером с автомобиль' },
      { ro: 'Cât o minge de tenis', ru: 'Размером с теннисный мяч' },
      { ro: 'Cât un om', ru: 'Размером с человека' },
      { ro: 'Cât un autobuz', ru: 'Размером с автобус' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Câte inimi are o caracatiță?', ru: 'Сколько сердец у осьминога?' },
    options: [
      { ro: 'Trei', ru: 'Три' },
      { ro: 'Una', ru: 'Одно' },
      { ro: 'Două', ru: 'Два' },
      { ro: 'Patru', ru: 'Четыре' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Care e cel mai mare animal care a trăit vreodată?', ru: 'Какое самое большое животное из когда-либо живших?' },
    options: [
      { ro: 'Balena albastră', ru: 'Синий кит' },
      { ro: 'T-rex', ru: 'Тираннозавр' },
      { ro: 'Brachiozaurul', ru: 'Брахиозавр' },
      { ro: 'Megalodonul', ru: 'Мегалодон' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Ce animal poate dormi chiar și trei ani la rând?', ru: 'Какое животное может проспать подряд три года?' },
    options: [
      { ro: 'Melcul', ru: 'Улитка' },
      { ro: 'Ursul', ru: 'Медведь' },
      { ro: 'Leneșul', ru: 'Ленивец' },
      { ro: 'Șarpele', ru: 'Змея' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Cât de repede poate alerga un ghepard?', ru: 'Как быстро может бегать гепард?' },
    options: [
      { ro: 'Peste 100 km/h', ru: 'Больше 100 км/ч' },
      { ro: 'Aproape 50 km/h', ru: 'Около 50 км/ч' },
      { ro: 'În jur de 20 km/h', ru: 'Примерно 20 км/ч' },
      { ro: 'Fix 80 km/h', ru: 'Ровно 80 км/ч' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Câte oase are corpul unui adult?', ru: 'Сколько костей в теле взрослого человека?' },
    options: [
      { ro: '206', ru: '206' },
      { ro: '106', ru: '106' },
      { ro: '306', ru: '306' },
      { ro: '506', ru: '506' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Ce pasăre e cea mai rapidă în picaj?', ru: 'Какая птица быстрее всего пикирует?' },
    options: [
      { ro: 'Șoimul călător', ru: 'Сапсан' },
      { ro: 'Vulturul', ru: 'Орёл' },
      { ro: 'Struțul', ru: 'Страус' },
      { ro: 'Colibriul', ru: 'Колибри' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Ce animal are sângele albastru?', ru: 'У какого животного синяя кровь?' },
    options: [
      { ro: 'Caracatița', ru: 'Осьминог' },
      { ro: 'Delfinul', ru: 'Дельфин' },
      { ro: 'Rechinul', ru: 'Акула' },
      { ro: 'Broasca țestoasă', ru: 'Черепаха' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Câți dinți poate avea un rechin într-o viață?', ru: 'Сколько зубов вырастает у акулы за жизнь?' },
    options: [
      { ro: 'Peste 2000', ru: 'Больше 2000' },
      { ro: '20', ru: '20' },
      { ro: '100', ru: '100' },
      { ro: '500', ru: '500' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Cât de departe e Luna de Pământ?', ru: 'Как далеко Луна от Земли?' },
    options: [
      { ro: 'Aproape 400.000 km', ru: 'Почти 400 000 км' },
      { ro: '4.000 km', ru: '4000 км' },
      { ro: '40.000 km', ru: '40 000 км' },
      { ro: '4.000.000 km', ru: '4 000 000 км' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Ce animal are amprente asemănătoare cu ale omului?', ru: 'У какого животного отпечатки пальцев похожи на человеческие?' },
    options: [
      { ro: 'Koala', ru: 'Коала' },
      { ro: 'Ursul panda', ru: 'Панда' },
      { ro: 'Câinele', ru: 'Собака' },
      { ro: 'Pisica', ru: 'Кошка' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Cât de repede bate inima unui colibri?', ru: 'Как быстро бьётся сердце колибри?' },
    options: [
      { ro: 'Peste 1000 de ori pe minut', ru: 'Больше 1000 раз в минуту' },
      { ro: 'De 60 de ori pe minut', ru: '60 раз в минуту' },
      { ro: 'De 200 de ori pe minut', ru: '200 раз в минуту' },
      { ro: 'De 300 de ori pe minut', ru: '300 раз в минуту' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Câte aripi are o albină?', ru: 'Сколько крыльев у пчелы?' },
    options: [
      { ro: 'Patru', ru: 'Четыре' },
      { ro: 'Două', ru: 'Два' },
      { ro: 'Șase', ru: 'Шесть' },
      { ro: 'Opt', ru: 'Восемь' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Care e cel mai înalt munte din lume?', ru: 'Какая самая высокая гора в мире?' },
    options: [
      { ro: 'Everestul', ru: 'Эверест' },
      { ro: 'Kilimanjaro', ru: 'Килиманджаро' },
      { ro: 'Mont Blanc', ru: 'Монблан' },
      { ro: 'Elbrus', ru: 'Эльбрус' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Ce planetă are inele vizibile?', ru: 'У какой планеты видны кольца?' },
    options: [
      { ro: 'Saturn', ru: 'Сатурн' },
      { ro: 'Jupiter', ru: 'Юпитер' },
      { ro: 'Marte', ru: 'Марс' },
      { ro: 'Venus', ru: 'Венера' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Cam cât din corpul uman este apă?', ru: 'Примерно сколько процентов тела человека составляет вода?' },
    options: [
      { ro: 'Cam 60%', ru: 'Около 60%' },
      { ro: 'Cam 10%', ru: 'Около 10%' },
      { ro: 'Cam 30%', ru: 'Около 30%' },
      { ro: 'Cam 90%', ru: 'Около 90%' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Ce animal își poate regenera coada?', ru: 'Какое животное может отрастить хвост заново?' },
    options: [
      { ro: 'Șopârla', ru: 'Ящерица' },
      { ro: 'Vulpea', ru: 'Лиса' },
      { ro: 'Iepurele', ru: 'Заяц' },
      { ro: 'Ariciul', ru: 'Ёж' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Cât trăiește o țestoasă gigantică?', ru: 'Сколько живёт гигантская черепаха?' },
    options: [
      { ro: 'Peste 100 de ani', ru: 'Больше 100 лет' },
      { ro: '10 ani', ru: '10 лет' },
      { ro: '30 de ani', ru: '30 лет' },
      { ro: '60 de ani', ru: '60 лет' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Care e cel mai mic os din corpul omului?', ru: 'Какая самая маленькая кость в теле человека?' },
    options: [
      { ro: 'Scărița (din ureche)', ru: 'Стремечко (в ухе)' },
      { ro: 'Falanga', ru: 'Фаланга' },
      { ro: 'Rotula', ru: 'Надколенник' },
      { ro: 'Clavicula', ru: 'Ключица' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Ce animal poate sări de peste 50 de ori lungimea corpului său?', ru: 'Какое животное может прыгать больше чем на 50 длин своего тела?' },
    options: [
      { ro: 'Puricele', ru: 'Блоха' },
      { ro: 'Greierul', ru: 'Сверчок' },
      { ro: 'Lăcusta', ru: 'Кузнечик' },
      { ro: 'Iepurele', ru: 'Заяц' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Câte culori are curcubeul?', ru: 'Сколько цветов у радуги?' },
    options: [
      { ro: 'Șapte', ru: 'Семь' },
      { ro: 'Trei', ru: 'Три' },
      { ro: 'Cinci', ru: 'Пять' },
      { ro: 'Douăsprezece', ru: 'Двенадцать' },
    ],
    correct: 0,
  },
  {
    q: { ro: 'Câți mușchi are corpul uman?', ru: 'Сколько мышц в теле человека?' },
    options: [
      { ro: 'Peste 600', ru: 'Больше 600' },
      { ro: '100', ru: '100' },
      { ro: '250', ru: '250' },
      { ro: '400', ru: '400' },
    ],
    correct: 0,
  },
];

function pickText(s: { ro: string; ru: string }): string {
  return getLang() === 'ru' ? s.ru : s.ro;
}

/**
 * Construiește întrebarea de curiozitate. Se amestecă variantele cu RNG-ul
 * curent — apelează doar în interiorul unui `withSeed` pentru determinism.
 */
export function makeCuriosityQuestion(fact: Curiosity): QuizQuestion {
  const indexed = fact.options.map((o, i) => ({ text: pickText(o), ok: i === fact.correct }));
  const mixed = shuf(indexed);
  return {
    prompt: (
      <div>
        <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-2">{tr('🧠 Curiozitate')}</small>
        <span className="text-xl sm:text-2xl font-extrabold">{pickText(fact.q)}</span>
      </div>
    ),
    options: mixed.map((o, i) => (
      <span key={i} className="text-lg sm:text-xl font-bold leading-snug">
        {o.text}
      </span>
    )),
    correctIdx: mixed.findIndex((o) => o.ok),
  };
}
