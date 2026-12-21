import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import { Art } from "../components/Art";
import { READING_LOCKMSG, WA_ACCESS_URL } from "../lib/constants";
import { tr, useBi } from "../lib/i18n";
import { sfx } from "../lib/sound";
import type { AppApi } from "../useApp";

export function TestsHubView({ api }: { api: AppApi }) {
  const { me, setView, openLogin } = api;
  const text = useBi();
  return (
    <div className="max-w-[760px] mx-auto anim-fade-up">
      <header className="flex items-center gap-4 mb-6">
        <button
          aria-label={tr("Înapoi")}
          title={tr("Înapoi")}
          className="toy-btn toy-icon-btn"
          onClick={() => setView("home")}
        >
          <ArrowLeft />
        </button>
        <h1 className="text-2xl">{tr("Teste")}</h1>
      </header>
      <section className="bg-[var(--surface)] border border-[var(--edge)] rounded-[28px] overflow-hidden shadow-sm">
        <div className="bg-[#deefff] flex items-center justify-center py-7">
          {/* PR4: toy1 era deja aici, dar .art îi tăia lățimea la 72px —
              dimensiunea pătrată reală umple zona fără a schimba înălțimea. */}
          <Art index={1} size={128} />
        </div>
        <div className="p-6 sm:p-9 space-y-4">
          <p className="font-extrabold text-[var(--violet)]">
            {text("6 niveluri · 90 de texte", "6 уровней · 90 текстов")}
          </p>
          <h2 className="text-[var(--type)] text-3xl font-black tracking-tight">
            {text("Cât de repede citești?", "Как быстро ты читаешь?")}
          </h2>
          <p className="text-[var(--sub)] leading-relaxed">
            {text(
              "Alege un text și citește-l în ritmul tău. Oprește cronometrul când termini, apoi răspunde la 10 întrebări. Rezultatul ține cont atât de viteza de citire, cât și de numărul de răspunsuri corecte.",
              "Выбери текст и читай в своём темпе. Когда закончишь, останови таймер и ответь на 10 вопросов. Результат учитывает и скорость чтения, и количество правильных ответов.",
            )}
          </p>
          <button
            className="flex items-center justify-center gap-2 cursor-pointer rounded-2xl px-6 py-4 bg-[#6942e7] hover:bg-[#5431ce] font-extrabold text-white"
            onClick={() => {
              sfx.tap();
              if (!me) return openLogin(tr(READING_LOCKMSG));
              setView("readtest");
            }}
          >
            {me
              ? text("Alege nivelul", "Выбрать уровень")
              : text("Intră în cont pentru a începe", "Войти, чтобы начать")}
            <ArrowRight size={18} />
          </button>
          {!me && (
            <a
              href={WA_ACCESS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 pt-2 text-sm text-[var(--sub)] hover:underline"
            >
              <MessageCircle size={18} />
              {tr("Vrei acces la teste? Scrie-mi pe WhatsApp")}
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
