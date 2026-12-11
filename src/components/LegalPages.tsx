import React from 'react';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { WA_ACCESS_URL, WA_REPORT_URL } from '../lib/constants';
import { sfx } from '../lib/sound';

interface LegalNavProps {
  onBack: () => void;
  onTerms: () => void;
  onReport: () => void;
}

export const FooterLinks: React.FC<{ onTerms: () => void; onReport: () => void }> = ({
  onTerms,
  onReport,
}) => (
  <footer className="text-center text-sm text-[var(--h-5b6a91)] mt-7 mb-3 font-body">
    <button
      type="button"
      onClick={() => {
        sfx.tap();
        onTerms();
      }}
      className="text-[var(--h-e23b48)] underline underline-offset-2 hover:text-[var(--h-e03e78)] cursor-pointer font-semibold"
    >
      Termeni și condiții
    </button>
    <span className="mx-2 opacity-50">·</span>
    <button
      type="button"
      onClick={() => {
        sfx.tap();
        onReport();
      }}
      className="text-[var(--h-e23b48)] underline underline-offset-2 hover:text-[var(--h-e03e78)] cursor-pointer font-semibold"
    >
      Raportează o problemă
    </button>
  </footer>
);

export const ReportPage: React.FC<LegalNavProps> = ({ onBack, onTerms, onReport }) => (
  <div className="anim-fade-up">
    <header className="flex items-center justify-between gap-2 mb-4">
      <button
        type="button"
        className="toy-btn toy-icon-btn"
        onClick={() => {
          sfx.tap();
          onBack();
        }}
        aria-label="Înapoi"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">🐞 Raportează o problemă</h1>
      <ThemeToggle />
    </header>

    <div className="bg-card/95 rounded-3xl p-5 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] font-body text-[15px] leading-relaxed text-[var(--h-253358)] space-y-4">
      <p>
        Ai găsit o eroare, o greșeală de scris sau un joc care nu merge bine? Scrie-mi pe WhatsApp
        și o rezolv cât mai repede.
      </p>

      <a
        href={WA_REPORT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="toy-wa flex items-center justify-center gap-2.5 py-3.5 px-4 text-base"
      >
        <MessageCircle className="w-5 h-5" />
        Scrie-mi pe WhatsApp
      </a>

      <div className="bg-[var(--h-f2f9ff)] rounded-2xl p-4 border border-[var(--h-cfe8f8)]">
        <p className="font-bold text-[var(--h-253358)] mb-2">Ca să pot repara mai repede, spune-mi:</p>
        <ul className="list-disc pl-5 space-y-1.5 text-[var(--h-3c4c73)]">
          <li>la ce joc și la ce nivel s-a întâmplat;</li>
          <li>ce ai făcut și ce s-a întâmplat;</li>
          <li>ce telefon folosești și ce browser (Chrome, Safari…);</li>
          <li>dacă poți, trimite o captură de ecran.</li>
        </ul>
      </div>

      <p className="text-center font-semibold text-[var(--h-5b6a91)]">
        Mulțumesc că ajuți la îmbunătățirea platformei! 🙏
      </p>
    </div>

    <FooterLinks onTerms={onTerms} onReport={onReport} />
  </div>
);

export const TermsPage: React.FC<{ onBack: () => void }> = ({ onBack }) => (
  <div className="anim-fade-up">
    <header className="flex items-center justify-between gap-2 mb-4">
      <button
        type="button"
        className="toy-btn toy-icon-btn"
        onClick={() => {
          sfx.tap();
          onBack();
        }}
        aria-label="Înapoi"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">📄 Termeni și condiții</h1>
      <ThemeToggle />
    </header>

    <article className="bg-card/95 rounded-3xl p-5 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] font-body text-[14.5px] leading-relaxed text-[var(--h-392e5c)] space-y-4">
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)]">
        Ultima actualizare: 1 decembrie 2026
      </p>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">1. Despre platformă</h2>
        <p>
          Mintea Rapidă este o platformă educativă cu jocuri de calcul mental, citire rapidă,
          memorie și atenție, adresată în principal copiilor. Administratorul platformei poate fi
          contactat pe WhatsApp la +373 67 385 931. Folosind platforma, accepți acești termeni.
        </p>
      </section>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">2. Acces și conturi</h2>
        <p>
          Primele 4 jocuri pot fi jucate fără cont. Restul jocurilor sunt disponibile doar
          utilizatorilor cu cont. Conturile se creează exclusiv de către administrator, la cerere.
          Nu există înregistrare liberă pe site. Numele de utilizator și parola sunt personale și nu
          trebuie date altor persoane. Administratorul poate suspenda sau șterge un cont dacă
          regulile nu sunt respectate.
        </p>
      </section>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">3. Copii și părinți</h2>
        <p>
          Platforma este făcută pentru copii. Un copil sub 18 ani trebuie să folosească un cont doar
          cu acordul părintelui sau al tutorelui, care răspunde pentru utilizare. Părintele poate
          cere oricând ștergerea contului copilului.
        </p>
      </section>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">4. Ce date colectăm</h2>
        <p>
          Pentru un cont păstrăm: numele de utilizator, numele afișat (o poreclă sau un prenume),
          avatarul, scorurile și recordurile. Pentru jocurile online (șah, dame, duelul minții)
          păstrăm partidele (jucătorii, mutările sau răspunsurile și rezultatul). Nu cerem adresă,
          număr de telefon sau alte date personale ale copilului. Pentru jocul fără cont,
          recordurile se salvează doar în browserul tău, pe telefonul tău.
        </p>
      </section>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">5. Cum folosim datele</h2>
        <p>
          Datele sunt folosite doar pentru funcționarea platformei: conectare, salvarea recordurilor
          și clasament. Clasamentul (nume afișat, avatar, scor) este vizibil doar utilizatorilor cu
          cont. Nu vindem datele și nu afișăm reclame.
        </p>
      </section>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">6. Unde se păstrează datele</h2>
        <p>
          Datele sunt stocate la furnizori de infrastructură (bază de date și găzduire), cu servere
          în Uniunea Europeană. Parolele sunt stocate criptat de furnizorul de autentificare, iar
          administratorul nu le poate vedea.
        </p>
      </section>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">7. Ștergerea datelor</h2>
        <p>
          Datele contului se păstrează cât timp contul este activ. Poți cere oricând, pe WhatsApp,
          ștergerea contului și a scorurilor. Recordurile salvate doar în browser se șterg din
          setările browserului.
        </p>
      </section>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">8. Reguli de utilizare</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            Nu încerca să păcălești jocurile sau să trimiți scoruri false. În jocurile online joacă
            corect și fără ajutor din exterior.
          </li>
          <li>Nu încerca să ocolești restricțiile de acces sau securitatea platformei.</li>
          <li>Folosește porecle și prenume potrivite pentru copii, fără limbaj jignitor.</li>
          <li>Nu copia și nu redistribui platforma fără acordul administratorului.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">
          9. Scop educativ, fără garanții
        </h2>
        <p>
          Jocurile sunt un antrenament distractiv și nu înlocuiesc școala, un specialist sau o
          evaluare medicală ori psihologică. Nu garantăm rezultate școlare sau de dezvoltare.
          Platforma este oferită „așa cum este"; pot apărea întreruperi, erori sau lucrări de
          întreținere, iar scorurile pot fi resetate în caz de probleme tehnice.
        </p>
      </section>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">10. Răspundere</h2>
        <p>
          În limitele permise de lege, administratorul nu răspunde pentru pagube rezultate din
          folosirea platformei sau din imposibilitatea de a o folosi temporar.
        </p>
      </section>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">11. Drepturi de autor</h2>
        <p>
          Designul, textele și jocurile platformei aparțin administratorului. Poți folosi platforma
          doar în scop personal și educațional.
        </p>
      </section>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">12. Modificări</h2>
        <p>
          Termenii pot fi actualizați. Versiunea în vigoare este cea afișată aici, cu data ultimei
          actualizări. Dacă continui să folosești platforma, accepți versiunea nouă.
        </p>
      </section>

      <section>
        <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">
          13. Legea aplicabilă și contact
        </h2>
        <p>
          Acești termeni sunt guvernați de legislația Republicii Moldova, inclusiv cea privind
          protecția datelor cu caracter personal. Pentru întrebări, cereri de ștergere a datelor sau
          probleme, scrie pe WhatsApp: +373 67 385 931.
        </p>
      </section>
    </article>

    <a
      href={WA_ACCESS_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="toy-wa flex items-center justify-center gap-2.5 py-3.5 px-4 mt-4 mb-6 text-base"
    >
      <MessageCircle className="w-5 h-5" />
      Contactează-mă pe WhatsApp
    </a>
  </div>
);
