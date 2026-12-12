import React from 'react';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { WA_ACCESS_URL, WA_REPORT_URL } from '../lib/constants';
import {
  OPERATOR_NAME,
  OPERATOR_IDNO,
  OPERATOR_ADDRESS,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  SITE_NAME,
  SITE_URL,
  LEGAL_UPDATED,
} from '../lib/legalInfo';
import { sfx } from '../lib/sound';

interface LegalNavProps {
  onBack: () => void;
  onTerms: () => void;
  onPrivacy: () => void;
  onReport: () => void;
}

const LegalHeader: React.FC<{ title: string; onBack: () => void }> = ({ title, onBack }) => (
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
    <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">{title}</h1>
    <ThemeToggle />
  </header>
);

const LegalCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <article className="bg-card/95 rounded-3xl p-5 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] font-body text-[14.5px] leading-relaxed text-[var(--h-392e5c)] space-y-4">
    {children}
  </article>
);

const Sec: React.FC<{ n?: string; title: string; children: React.ReactNode }> = ({ n, title, children }) => (
  <section>
    <h2 className="text-base font-extrabold text-[var(--h-253358)] mb-1">
      {n ? `${n}. ` : ''}
      {title}
    </h2>
    <div className="space-y-2">{children}</div>
  </section>
);

const LegalFooterNav: React.FC<{
  onTerms: () => void;
  onPrivacy: () => void;
  onReport: () => void;
  current: 'terms' | 'privacy' | 'report';
}> = ({ onTerms, onPrivacy, onReport, current }) => (
  <footer className="text-center text-sm text-[var(--h-5b6a91)] mt-7 mb-3 font-body">
    {current !== 'terms' && (
      <>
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
      </>
    )}
    {current !== 'privacy' && (
      <>
        <button
          type="button"
          onClick={() => {
            sfx.tap();
            onPrivacy();
          }}
          className="text-[var(--h-e23b48)] underline underline-offset-2 hover:text-[var(--h-e03e78)] cursor-pointer font-semibold"
        >
          Confidențialitate
        </button>
        <span className="mx-2 opacity-50">·</span>
      </>
    )}
    {current !== 'report' && (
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
    )}
  </footer>
);

export const FooterLinks: React.FC<{
  onTerms: () => void;
  onPrivacy: () => void;
  onReport: () => void;
}> = ({ onTerms, onPrivacy, onReport }) => (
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
        onPrivacy();
      }}
      className="text-[var(--h-e23b48)] underline underline-offset-2 hover:text-[var(--h-e03e78)] cursor-pointer font-semibold"
    >
      Confidențialitate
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

export const ReportPage: React.FC<LegalNavProps> = ({ onBack, onTerms, onPrivacy, onReport }) => (
  <div className="anim-fade-up">
    <LegalHeader title="🐞 Raportează o problemă" onBack={onBack} />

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

    <LegalFooterNav current="report" onTerms={onTerms} onPrivacy={onPrivacy} onReport={onReport} />
  </div>
);

export const TermsPage: React.FC<{ onBack: () => void; onPrivacy: () => void; onReport: () => void }> = ({
  onBack,
  onPrivacy,
  onReport,
}) => (
  <div className="anim-fade-up">
    <LegalHeader title="📄 Termeni și condiții" onBack={onBack} />

    <LegalCard>
      <div className="bg-[var(--h-f2f9ff)] rounded-2xl p-4 border border-[var(--h-cfe8f8)] space-y-1.5">
        <p className="font-bold text-[var(--h-253358)]">Operatorul platformei</p>
        <p className="text-[13.5px] text-[var(--h-3c4c73)]">
          <strong>{OPERATOR_NAME}</strong> — Antreprenor Independent, înregistrat în Republica Moldova
          <br />
          IDNO: <strong>{OPERATOR_IDNO}</strong>
          <br />
          Adresa: <strong>{OPERATOR_ADDRESS}</strong>
          <br />
          Email: <strong>{CONTACT_EMAIL}</strong>
          <br />
          Telefon / WhatsApp: <strong>{CONTACT_PHONE}</strong>
          <br />
          Platforma: <strong>{SITE_URL}</strong>
        </p>
      </div>

      <p className="text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)]">
        Ultima actualizare: {LEGAL_UPDATED}
      </p>

      <Sec n="1" title="Definiții">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Platforma</strong> — site-ul și aplicația {SITE_NAME} ({SITE_URL}), cu jocuri
            educative, teste de viteză de citire, clasamente și alte funcții de învățare.
          </li>
          <li>
            <strong>Operatorul</strong> — {OPERATOR_NAME}, Antreprenor Independent cu IDNO {OPERATOR_IDNO},
            care administrează Platforma.
          </li>
          <li>
            <strong>Utilizatorul</strong> — orice persoană care accesează sau folosește Platforma.
          </li>
          <li>
            <strong>Consumatorul</strong> — Utilizatorul persoană fizică ce folosește Platforma în scopuri
            care nu țin de activitatea sa comercială sau profesională.
          </li>
          <li>
            <strong>Contul</strong> — spațiul personal de pe Platformă, accesat cu nume de utilizator și
            parolă.
          </li>
          <li>
            <strong>Abonamentul</strong> — serviciul plătit care deblochează funcțiile premium pentru
            perioada aleasă (lunară sau anuală).
          </li>
          <li>
            <strong>Reprezentantul legal</strong> — părintele, adoptatorul sau tutorele minorului.
          </li>
        </ul>
      </Sec>

      <Sec n="2" title="Acceptarea termenilor. Încheierea contractului">
        <p>
          Acești Termeni și condiții („Termenii") formează contractul dintre tine (sau, pentru un copil,
          Reprezentantul său legal) și Operator. Prin crearea sau cererea unui cont, prin conectare, prin
          achiziționarea unui Abonament sau prin folosirea Platformei, confirmi că ai citit, ai înțeles și
          accepți Termenii.
        </p>
        <p>
          Contractul la distanță se încheie electronic, în momentul acceptării acestor Termeni (prin bifarea
          căsuței de acord și/sau prin continuarea folosirii Platformei), iar pentru serviciile plătite — la
          confirmarea plății. Contractul se consideră încheiat în limba română.
        </p>
        <p>
          Dacă nu ești de acord cu Termenii, te rog să nu folosești Platforma. Pentru întrebări înainte de
          acceptare, scrie-ne la {CONTACT_EMAIL} sau pe WhatsApp la {CONTACT_PHONE}.
        </p>
      </Sec>

      <Sec n="3" title="Descrierea serviciului">
        <p>
          {SITE_NAME} este o platformă educativă pentru copii (și pentru adulții care îi însoțesc), cu jocuri
          de calcul mental, citire rapidă, memorie, atenție, șah, dame, duel de cultură generală, teste de
          viteză de citire cu niveluri și texte, clasamente, insigne și statistici de progres.
        </p>
        <p>
          O parte din funcții sunt gratuite (de regulă primele jocuri). Funcțiile premium (toate jocurile,
          toate nivelurile de citire, statistici detaliate ș.a.) sunt disponibile pe bază de Cont și/sau
          Abonament, conform descrierii afișate la momentul achiziției.
        </p>
      </Sec>

      <Sec n="4" title="Conturi de utilizator">
        <p>
          Conturile se creează de către Operator, la cerere (de regulă prin WhatsApp), sau prin formularul de
          înregistrare, dacă acesta este disponibil pe Platformă. Nu se creează conturi automate fără acordul
          Operatorului.
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Datele de conectare (nume de utilizator și parolă) sunt personale și confidențiale.</li>
          <li>
            Ești responsabil(ă) de păstrarea secretă a parolei și de toate activitățile făcute din Contul tău.
            Anunță-ne imediat dacă bănuiești că altcineva îți folosește Contul.
          </li>
          <li>
            O persoană poate avea un singur Cont. Conturile false, duplicate sau create pentru a ocoli
            restricțiile pot fi șterse.
          </li>
          <li>
            Operatorul poate suspenda sau șterge un cont care încalcă acești Termeni, cu notificare prealabilă
            atunci când este posibil.
          </li>
        </ul>
      </Sec>

      <Sec n="5" title="Copii și părinți">
        <p>Platforma este gândită pentru copii. Regulile pentru minori, conform legislației Republicii Moldova:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Sub 14 ani:</strong> copilul folosește Platforma numai acordul și sub răspunderea
            Reprezentantului legal. Contul se creează la cererea părintelui/tutorelui, iar orice act cu
            plată se face de către acesta, în numele copilului.
          </li>
          <li>
            <strong>Între 14 și 18 ani:</strong> copilul poate folosi Platforma și un Cont gratuit cu
            acordul părintelui/tutorelui; orice contract plătit (Abonament) necesită încuviințarea expresă a
            Reprezentantului legal, pe care Operatorul o poate solicita în orice moment.
          </li>
          <li>
            <strong>18 ani sau peste:</strong> capacitate deplină de a încheia contracte.
          </li>
        </ul>
        <p>
          Părintele/tutorele care creează un cont sau plătește un Abonament confirmă că a citit acești Termeni
          și răspunde pentru modul în care copilul folosește Platforma. Părintele/tutorele poate cere oricând
          ștergerea contului copilului (vezi Politica de confidențialitate).
        </p>
      </Sec>

      <Sec n="6" title="Abonament, prețuri și plăți">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Planuri:</strong> Abonament lunar (30 de zile) sau anual (365 de zile), conform planului
            ales la achiziție. Detaliile (ce include, prețul, perioada) sunt afișate clar înainte de plată.
          </li>
          <li>
            <strong>Prețuri:</strong> prețurile sunt afișate în lei moldovenești (MDL) sau în altă monedă
            indicată explicit, și includ toate taxele aplicabile.
          </li>
          <li>
            <strong>Plata:</strong> se face online, cu cardul bancar sau prin alte metode afișate la
            achiziție, prin intermediul unui procesator de plăți autorizat. Datele cardului tău sunt
            prelucrate exclusiv de procesatorul de plăți; Operatorul nu le primește și nu le păstrează.
          </li>
          <li>
            <strong>Confirmare:</strong> după plată primești pe email confirmarea comenzii și a plății.
            Documentele fiscale se eliberează conform legislației Republicii Moldova (pentru plățile
            electronice, dovada plății este confirmarea tranzacției).
          </li>
          <li>
            <strong>Începutul și durata:</strong> accesul premium începe la confirmarea plății și ține până
            la sfârșitul perioadei plătite.
          </li>
          <li>
            <strong>Reînnoirea:</strong> Abonamentul NU se reînnoiește automat, decât dacă reînnoirea
            automată este expres menționată și acceptată de tine la achiziție. Dacă alegi reînnoirea
            automată, poți anula oricând (din cont, pe email sau pe WhatsApp), iar anularea oprește
            facturarea viitoare; accesul rămâne până la sfârșitul perioadei plătite.
          </li>
          <li>
            <strong>Modificarea prețurilor:</strong> prețurile se pot modifica pentru viitoarele perioade de
            abonament. Schimbările nu afectează perioada deja plătită; pentru reînnoirea automată vei fi
            notificat(ă) în prealabil.
          </li>
          <li>
            <strong>Întârzierea plății:</strong> dacă plata este refuzată sau anulată de bancă, accesul
            premium poate fi suspendat până la clarificarea situației.
          </li>
        </ul>
      </Sec>

      <Sec n="7" title="Informații precontractuale">
        <p>Înainte de orice achiziție, ți se pune la dispoziție, în mod clar:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>descrierea serviciului și a funcțiilor incluse;</li>
          <li>prețul total, cu toate taxele incluse, și perioada de facturare;</li>
          <li>modalitățile de plată și momentul plății;</li>
          <li>existența dreptului de retragere, termenul și procedura (secțiunea 8);</li>
          <li>durata contractului și condițiile de reînnoire sau încetare;</li>
          <li>datele de contact pentru suport și reclamații.</li>
        </ul>
      </Sec>

      <Sec n="8" title="Dreptul de retragere (14 zile)">
        <p>
          Ai dreptul de a te retrage din contract, fără a motiva decizia și fără penalități, în termen de{' '}
          <strong>14 zile calendaristice</strong> de la încheierea contractului (art. 1059–1060 din Codul
          civil al Republicii Moldova).
        </p>
        <p>
          <strong>Cum se exercită:</strong> trimite o declarație neechivocă înainte de expirarea termenului,
          pe email la {CONTACT_EMAIL} sau pe WhatsApp la {CONTACT_PHONE} (poți folosi formularul din Anexa de
          mai jos). Termenul se consideră respectat dacă declarația este trimisă înainte de expirarea lui.
        </p>
        <p>
          <strong>Excepții legale:</strong> dreptul de retragere nu se aplică serviciilor deja executate
          integral, cu acordul tău prealabil expres și după ce ai confirmat că înțelegi că pierzi dreptul de
          retragere, și nici conținutului digital furnizat fără suport material, dacă furnizarea a început cu
          acordul tău expres și cu confirmarea pierderii dreptului de retragere.
        </p>
        <p>
          <strong>Dacă te retragi:</strong> îți rambursăm toate sumele plătite, fără întârzieri nejustificate
          și în cel mult 14 zile de la primirea deciziei tale, prin aceeași metodă de plată (exceptând
          comisioanele terților). Dacă ai cerut expres începerea serviciului în perioada de retragere, vei
          plăti o sumă proporțională cu ceea ce s-a prestat până la momentul retragerii.
        </p>
        <p>
          Dacă nu ai fost informat(ă) despre dreptul de retragere, perioada se prelungește conform legii (până
          la 12 luni de la expirarea celor 14 zile inițiale).
        </p>
      </Sec>

      <Sec n="9" title="Rambursări">
        <p>
          Rambursările se procesează în cel mult 14 zile calendaristice de la primirea cererii valide, prin
          aceeași metodă prin care s-a făcut plata. Pentru a grăbi procesul, scrie-ne la {CONTACT_EMAIL} cu
          data plății și adresa de email a contului.
        </p>
      </Sec>

      <Sec n="10" title="Garanția noastră voluntară: 14 zile „banii înapoi”">
        <p>
          Dincolo de dreptul legal, dacă ai cumpărat un Abonament și nu ai folosit deloc funcțiile plătite,
          îți rambursăm integral suma plătită, la cererea trimisă în primele 14 zile de la achiziție — chiar
          și în situațiile în care excepțiile legale de la secțiunea 8 s-ar aplica. Vrem să încerci {SITE_NAME}{' '}
          fără riscuri.
        </p>
      </Sec>

      <Sec n="11" title="Drepturile consumatorilor. Reclamații">
        <p>
          Drepturile tale ca și consumator nu sunt limitate de acești Termeni. Pentru orice nemulțumire:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>scrie-ne la {CONTACT_EMAIL} sau pe WhatsApp la {CONTACT_PHONE};</li>
          <li>vei primi un răspuns în cel mult 30 de zile calendaristice;</li>
          <li>
            dacă răspunsul nostru nu te mulțumește, te poți adresa{' '}
            <strong>Agenției pentru Protecția Consumatorilor și Piața Produselor</strong> sau instanței de
            judecată competente, conform legislației Republicii Moldova. Ca și consumator, poți introduce
            cererea la instanța de la domiciliul tău.
          </li>
        </ul>
      </Sec>

      <Sec n="12" title="Protecția datelor cu caracter personal">
        <p>
          Datele tale sunt prelucrate conform Legii nr. 133/2011 privind protecția datelor cu caracter
          personal și, în măsura în care se aplică, Regulamentului (UE) 2016/679 (GDPR). Detaliile complete —
          ce date colectăm, de ce, cât timp și ce drepturi ai — sunt în{' '}
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onPrivacy();
            }}
            className="text-[var(--h-e23b48)] underline font-bold cursor-pointer"
          >
            Politica de confidențialitate
          </button>
          . Pentru cereri privind datele tale, scrie la {CONTACT_EMAIL}.
        </p>
      </Sec>

      <Sec n="13" title="Cookie-uri și stocare locală">
        <p>
          Platforma folosește doar stocare locală și cookie-uri tehnice necesare funcționării (sesiune,
          autentificare, preferințe precum tema deschisă/întunecată și sunetul). Nu folosim cookie-uri de
          publicitate. Le poți șterge oricând din setările browserului tău.
        </p>
      </Sec>

      <Sec n="14" title="Reguli de utilizare. Conduită interzisă">
        <p>Este interzis:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>trimiterea de scoruri false sau folosirea de programe care păcălesc jocurile;</li>
          <li>înșelarea, hărțuirea sau jignirea altor utilizatori, inclusiv prin nume afișate sau avatare;</li>
          <li>folosirea de limbaj nepotrivit pentru copii;</li>
          <li>încercarea de a ocoli securitatea, restricțiile de acces sau limitele Platformei;</li>
          <li>copierea, revânzarea sau redistribuirea Platformei sau a conținutului ei fără acord scris;</li>
          <li>folosirea de roboți, scripturi sau metode automate de acces;</li>
          <li>orice activitate care afectează funcționarea Platformei sau a altor utilizatori.</li>
        </ul>
        <p>
          Încălcarea regulilor poate duce la avertisment, suspendare sau ștergerea Contului, în funcție de
          gravitate.
        </p>
      </Sec>

      <Sec n="15" title="Clasamente, nume afișate și avatare">
        <p>
          Numele tău afișat (poreclă sau prenume), avatarul și scorurile pot apărea în clasamentele vizibile
          utilizatorilor cu cont. Nu folosi nume sau avatare care dezvăluie date personale reale ale copiilor
          (adresă, școală, telefon). Poți schimba oricând numele afișat sau poți cere retragerea din clasament
          odată cu ștergerea contului.
        </p>
      </Sec>

      <Sec n="16" title="Proprietatea intelectuală">
        <p>
          Designul, textele, jocurile, grafica și software-ul Platformei sunt proprietatea Operatorului sau
          sunt folosite cu licență și sunt protejate de legislația privind drepturile de autor. Prin acești
          Termeni ți se acordă o licență limitată, neexclusivă, netransmisibilă și revocabilă de a folosi
          Platforma în scop personal și educativ, cât timp respecți Termenii.
        </p>
      </Sec>

      <Sec n="17" title="Caracter educativ. Fără garanții privind rezultatele">
        <p>
          Jocurile și testele sunt un antrenament distractiv și educațional. Ele NU înlocuiesc școala, un
          profesor, un logoped, un psiholog sau o evaluare medicală. Nu garantăm rezultate școlare, creșterea
          vitezei de citire sau alte efecte. Platforma este oferită „așa cum este" („as is").
        </p>
      </Sec>

      <Sec n="18" title="Disponibilitate și mentenanță">
        <p>
          Depunem eforturi rezonabile ca Platforma să funcționeze constant, dar pot apărea întreruperi,
          erori sau lucrări de întreținere. Funcțiile se pot modifica, adăuga sau retrage. Scorurile pot fi
          resetate în caz de probleme tehnice grave sau de fraudă dovedită.
        </p>
      </Sec>

      <Sec n="19" title="Limitarea răspunderii">
        <p>
          În limitele permise de legislația Republicii Moldova, Operatorul nu răspunde pentru pagube
          indirecte, pierderi de date sau de profit rezultate din folosirea sau imposibilitatea temporară de
          folosire a Platformei. Răspunderea totală a Operatorului, pentru orice motiv, se limitează la suma
          plătită de tine în ultimele 12 luni.
        </p>
        <p>
          <strong>Important:</strong> nimic din acești Termeni nu limitează și nu exclude răspunderea pentru
          vătămarea intenționatăă ori culpa gravă, pentru vătămarea vieții sau sănătății și nici drepturile
          imperative ale consumatorului prevăzute de lege. În caz de conflict între acești Termeni și lege,
          prevalează legea.
        </p>
      </Sec>

      <Sec n="20" title="Forța majoră">
        <p>
          Niciuna dintre părți nu răspunde pentru neexecutarea obligațiilor din cauza unor evenimente
          inevitabile și imprevizibile (cutremure, războaie, pandemii, căderi majore de internet, acte ale
          autorităților). Partea afectată îl notifică pe celălalt în cel mai scurt timp.
        </p>
      </Sec>

      <Sec n="21" title="Modificarea Termenilor">
        <p>
          Termenii se pot actualiza. Versiunea în vigoare este cea afișată aici, cu data ultimei actualizări.
          Pentru modificări esențiale te notificăm pe email sau în Platformă cu cel puțin 30 de zile înainte.
          Dacă nu ești de acord, poți înceta contractul și, dacă este cazul, cere rambursarea părții nefolosite
          din Abonament. Continuarea folosirii Platformei după intrarea în vigoare înseamnă acceptarea noii
          versiuni.
        </p>
      </Sec>

      <Sec n="22" title="Încetarea contractului">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Poți înceta oricând, ștergând contul sau cerându-ne acest lucru (email sau WhatsApp).</li>
          <li>
            Operatorul poate înceta contractul pentru încălcări grave ale Termenilor, cu notificare
            prealabilă atunci când este posibil.
          </li>
          <li>
            La încetare, accesul premium încetează (fără a afecta perioada deja plătită și nerambursabilă,
            în măsura permisă de lege), iar datele se prelucrează conform Politicii de confidențialitate
            (ștergere sau păstrare, după caz).
          </li>
        </ul>
      </Sec>

      <Sec n="23" title="Comunicări comerciale">
        <p>
          Nu îți trimitem reclame fără acordul tău expres. Dacă te abonezi la noutăți, îți poți retrage
          consimțământul oricând, din email sau printr-un mesaj la {CONTACT_EMAIL}.
        </p>
      </Sec>

      <Sec n="24" title="Legea aplicabilă. Soluționarea litigiilor">
        <p>
          Acești Termeni sunt guvernați de legislația Republicii Moldova. Încercăm întâi soluționarea
          amiabilă (scrie-ne la {CONTACT_EMAIL}). Dacă nu reușim, litigiile se soluționează de instanța
          judecătorească competentă conform legii; dacă ești consumator, poți alege instanța de la domiciliul
          tău. Pentru consumatorii din Uniunea Europeană se aplică și protecțiile obligatorii ale statului lor
          de reședință.
        </p>
      </Sec>

      <Sec n="25" title="Dispoziții finale">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Dacă o prevedere a acestor Termeni este declarată nulă, restul rămâne valabil.
          </li>
          <li>
            Acești Termeni, împreună cu Politica de confidențialitate și cu detaliile achiziției tale,
            formează întregul contract dintre părți.
          </li>
          <li>
            Poți cesiona contractul numai cu acordul scris al Operatorului; Operatorul îl poate cesiona în
            cazul transferului de activitate.
          </li>
          <li>
            Nepunerea în aplicare a unui drept nu înseamnă renunțarea la el.
          </li>
        </ul>
      </Sec>

      <Sec n="26" title="Contact">
        <p>
          {OPERATOR_NAME} — Antreprenor Independent, IDNO {OPERATOR_IDNO}
          <br />
          Adresa: {OPERATOR_ADDRESS}
          <br />
          Email: {CONTACT_EMAIL}
          <br />
          Telefon / WhatsApp: {CONTACT_PHONE}
        </p>
      </Sec>

      <Sec title="Anexă — Formular standard de retragere">
        <div className="bg-[var(--h-f2f9ff)] rounded-2xl p-4 border border-[var(--h-cfe8f8)] text-[13.5px] text-[var(--h-3c4c73)] space-y-2">
          <p className="font-bold text-[var(--h-253358)]">
            Către: {OPERATOR_NAME}, {SITE_URL}, {CONTACT_EMAIL}
          </p>
          <p>
            Prin prezenta vă comunic că mă retrag din contractul privind prestarea serviciului
            ______________________ (abonamentul achiziționat la data de __________), încheiat la data de
            __________.
          </p>
          <p>
            Numele și prenumele: ______________________
            <br />
            Adresa de email a contului: ______________________
            <br />
            Data: __________
            <br />
            Semnătura (doar pentru formularul pe hârtie): __________
          </p>
          <p className="italic">
            Trimite formularul completat pe email la {CONTACT_EMAIL} sau pe WhatsApp la {CONTACT_PHONE},
            înainte de expirarea termenului de 14 zile.
          </p>
        </div>
      </Sec>
    </LegalCard>

    <a
      href={WA_ACCESS_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="toy-wa flex items-center justify-center gap-2.5 py-3.5 px-4 mt-4 text-base"
    >
      <MessageCircle className="w-5 h-5" />
      Contactează-mă pe WhatsApp
    </a>

    <LegalFooterNav current="terms" onTerms={() => {}} onPrivacy={onPrivacy} onReport={onReport} />
  </div>
);

export const PrivacyPage: React.FC<{ onBack: () => void; onTerms: () => void; onReport: () => void }> = ({
  onBack,
  onTerms,
  onReport,
}) => (
  <div className="anim-fade-up">
    <LegalHeader title="🔒 Politica de confidențialitate" onBack={onBack} />

    <LegalCard>
      <div className="bg-[var(--h-f2f9ff)] rounded-2xl p-4 border border-[var(--h-cfe8f8)] space-y-1.5">
        <p className="font-bold text-[var(--h-253358)]">Operatorul datelor</p>
        <p className="text-[13.5px] text-[var(--h-3c4c73)]">
          <strong>{OPERATOR_NAME}</strong> — Antreprenor Independent, IDNO <strong>{OPERATOR_IDNO}</strong>
          <br />
          Adresa: <strong>{OPERATOR_ADDRESS}</strong>
          <br />
          Email: <strong>{CONTACT_EMAIL}</strong> · Telefon / WhatsApp: <strong>{CONTACT_PHONE}</strong>
        </p>
      </div>

      <p className="text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)]">
        Ultima actualizare: {LEGAL_UPDATED}
      </p>

      <Sec n="1" title="Ce date colectăm">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Date de cont:</strong> email, nume de utilizator, nume afișat (poreclă sau prenume),
            avatar, parola (stocată criptat — nu o putem vedea).
          </li>
          <li>
            <strong>Date de progres:</strong> scoruri, recorduri, viteza de citire, insigne, niveluri,
            statistici și, pentru jocurile online (șah, dame, duelul minții), istoricul partidelor
            (jucătorii, mutările sau răspunsurile, rezultatul).
          </li>
          <li>
            <strong>Date tehnice:</strong> adresă IP, tipul dispozitivului și al browserului, jurnale de
            accesare — necesare securității și funcționării.
          </li>
          <li>
            <strong>Date de plată:</strong> pentru Abonamente, procesatorul de plăți ne confirmă starea
            plății; nu primim și nu păstrăm numărul cardului tău.
          </li>
          <li>
            <strong>Comunicări:</strong> mesajele pe care ni le trimiți pe email sau WhatsApp.
          </li>
          <li>
            <strong>Fără cont:</strong> recordurile din jocurile gratuite se salvează doar în browserul
            tău, pe dispozitivul tău.
          </li>
        </ul>
      </Sec>

      <Sec n="2" title="De ce le folosim (temeiuri legale)">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Executarea contractului:</strong> crearea și funcționarea contului, jocurile,
            clasamentele, abonamentul, suportul.
          </li>
          <li>
            <strong>Consimțământul tău:</strong> afișarea numelui afișat și a avatarului în clasamente,
            comunicările comerciale (dacă te abonezi). Îți poți retrage consimțământul oricând.
          </li>
          <li>
            <strong>Interes legitim:</strong> securitatea platformei, prevenirea fraudelor și a scorurilor
            false, îmbunătățirea serviciului.
          </li>
          <li>
            <strong>Obligație legală:</strong> păstrarea dovezilor de plată și a documentelor financiare,
            la cererea autorităților competente.
          </li>
        </ul>
      </Sec>

      <Sec n="3" title="Copii și minori">
        <p>
          Platforma este pentru copii, iar protecția lor este prioritară. Conform Legii nr. 133/2011,
          prelucrarea datelor unui copil pentru servicii ale societății informaționale este legală de la
          vârsta de <strong>14 ani</strong>; sub 14 ani, prelucrarea are loc numai cu consimțământul sau
          autorizarea Reprezentantului legal (părinte, adoptator, tutore).
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Conturile copiilor sub 14 ani se creează la cererea părintelui/tutorelui.</li>
          <li>Nu cerem copiilor date pe care nu le avem nevoie (adresă, telefon, școală, poză reală).</li>
          <li>
            Părintele/tutorele poate cere oricând accesul, corectarea sau ștergerea datelor copilului la{' '}
            {CONTACT_EMAIL} sau pe WhatsApp.
          </li>
          <li>
            Dacă aflăm că am colectat date ale unui copil sub 14 ani fără acordul reprezentantului legal, le
            ștergem imediat.
          </li>
        </ul>
      </Sec>

      <Sec n="4" title="Cui le transmitem (destinatari)">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Furnizorul de infrastructură</strong> (bază de date, autentificare și găzduire —
            serviciul Supabase), sub contract de confidențialitate și protecție a datelor.
          </li>
          <li>
            <strong>Procesatorul de plăți</strong> autorizat, pentru confirmarea tranzacțiilor.
          </li>
          <li>
            <strong>WhatsApp</strong> (Meta), dacă alegi să comunici cu noi prin această aplicație — se
            aplică și politica lor de confidențialitate.
          </li>
          <li>
            <strong>Autoritățile</strong>, numai când legea ne obligă.
          </li>
        </ul>
        <p>
          Nu vindem datele tale și nu le folosim pentru publicitate.
        </p>
      </Sec>

      <Sec n="5" title="Unde se păstrează și transferuri">
        <p>
          Datele sunt stocate la furnizori de infrastructură cu servere în Uniunea Europeană, cu garanții
          adecvate de protecție. Dacă apare un transfer în afara UE/SEE, acesta se face cu garanțiile cerute
          de lege (clauze contractuale standard, decizii de adecvare).
        </p>
      </Sec>

      <Sec n="6" title="Cât timp păstrăm datele">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Datele contului: cât timp contul este activ.</li>
          <li>
            Dovăzile de plăți și documentele financiare: cât timp legea ne obligă să le păstrăm.
          </li>
          <li>
            La ștergerea contului: ștergem sau anonimizăm datele, cu excepția celor pe care trebuie să le
            păstrăm legal (de exemplu, dovezile de plată).
          </li>
          <li>Datele din browser (fără cont): rămân pe dispozitivul tău până le ștergi tu.</li>
        </ul>
      </Sec>

      <Sec n="7" title="Drepturile tale">
        <p>Conform Legii nr. 133/2011 (și GDPR, în măsura în care se aplică), ai dreptul la:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>acces la datele tale și o copie a lor;</li>
          <li>rectificarea datelor incorecte;</li>
          <li>ștergerea datelor („dreptul de a fi uitat");</li>
          <li>restricționarea prelucrării;</li>
          <li>portabilitatea datelor;</li>
          <li>opoziție la anumite prelucrări;</li>
          <li>retragerea consimțământului, oricând, fără a afecta prelucrarea anterioară.</li>
        </ul>
        <p>
          Trimite cererea la {CONTACT_EMAIL} sau pe WhatsApp la {CONTACT_PHONE}; răspundem în cel mult 30 de
          zile. Dacă ești nemulțumit(ă), te poți adresa <strong>Centrului Național pentru Protecția Datelor
          cu Caracter Personal (CNPDCP)</strong>.
        </p>
      </Sec>

      <Sec n="8" title="Securitate">
        <p>
          Folosim măsuri rezonabile: conexiune criptată (HTTPS), parole stocate criptat (hash), acces
          limitat la date, copii de siguranță. Niciun sistem nu este 100% sigur; dacă apare un incident cu
          risc pentru tine, te notificăm și notificăm autoritatea, conform legii.
        </p>
      </Sec>

      <Sec n="9" title="Cookie-uri și stocare locală">
        <p>
          Folosim doar cookie-uri și stocare locală tehnice: sesiunea și autentificarea, preferințele tale
          (tema deschisă/întunecată, sunetul), recordurile din jocurile fără cont. Nu folosim cookie-uri de
          publicitate sau de urmărire. Le poți gestiona din setările browserului.
        </p>
      </Sec>

      <Sec n="10" title="Modificări ale acestei politici">
        <p>
          Politica se poate actualiza; versiunea curentă este cea afișată aici, cu data actualizării.
          Modificările esențiale vor fi anunțate pe email sau în Platformă.
        </p>
      </Sec>

      <Sec n="11" title="Contact">
        <p>
          Pentru orice întrebare despre datele tale: {CONTACT_EMAIL} sau WhatsApp {CONTACT_PHONE}.
          <br />
          Operator: {OPERATOR_NAME}, IDNO {OPERATOR_IDNO}, {OPERATOR_ADDRESS}.
        </p>
      </Sec>
    </LegalCard>

    <LegalFooterNav current="privacy" onTerms={onTerms} onPrivacy={() => {}} onReport={onReport} />
  </div>
);
