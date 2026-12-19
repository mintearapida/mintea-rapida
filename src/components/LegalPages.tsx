import React from 'react';
import { tr } from '../lib/i18n';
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
      aria-label={tr('Înapoi')}
    >
      <ArrowLeft className="w-5 h-5" />
    </button>
    <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">{title}</h1>
    <ThemeToggle />
  </header>
);

const LegalCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <article className="prose-65 bg-card/95 rounded-3xl p-5 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] font-body text-[14.5px] leading-relaxed text-[var(--h-392e5c)] space-y-4">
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
          {tr('Termeni și condiții')}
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
          {tr('Confidențialitate')}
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
        {tr('Raportează o problemă')}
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
      {tr('Termeni și condiții')}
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
      {tr('Confidențialitate')}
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
      {tr('Raportează o problemă')}
    </button>
  </footer>
);

export const ReportPage: React.FC<LegalNavProps> = ({ onBack, onTerms, onPrivacy, onReport }) => (
  <div className="anim-fade-up max-w-[780px] mx-auto">
    <LegalHeader title={tr('🐞 Raportează o problemă')} onBack={onBack} />

    <div className="prose-65 bg-card/95 rounded-3xl p-5 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] font-body text-[15px] leading-relaxed text-[var(--h-253358)] space-y-4">
      <p>
        {tr('Ai găsit o eroare, o greșeală de scris sau un joc care nu merge bine? Scrie-mi pe WhatsApp\n        și o rezolv cât mai repede.')}
      </p>

      <a
        href={WA_REPORT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="toy-wa flex items-center justify-center gap-2.5 py-3.5 px-4 text-base"
      >
        <MessageCircle className="w-5 h-5" />
        {tr('Scrie-mi pe WhatsApp')}
      </a>

      <div className="bg-[var(--h-f2f9ff)] rounded-2xl p-4 border border-[var(--h-cfe8f8)]">
        <p className="font-bold text-[var(--h-253358)] mb-2">{tr('Ca să pot repara mai repede, spune-mi:')}</p>
        <ul className="list-disc pl-5 space-y-1.5 text-[var(--h-3c4c73)]">
          <li>{tr('la ce joc și la ce nivel s-a întâmplat;')}</li>
          <li>{tr('ce ai făcut și ce s-a întâmplat;')}</li>
          <li>{tr('ce telefon folosești și ce browser (Chrome, Safari…);')}</li>
          <li>{tr('dacă poți, trimite o captură de ecran.')}</li>
        </ul>
      </div>

      <p className="text-center font-semibold text-[var(--h-5b6a91)]">
        {tr('Mulțumesc că ajuți la îmbunătățirea platformei! 🙏')}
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
  <div className="anim-fade-up max-w-[780px] mx-auto">
    <LegalHeader title={tr('📄 Termeni și condiții')} onBack={onBack} />

    <LegalCard>
      <div className="bg-[var(--h-f2f9ff)] rounded-2xl p-4 border border-[var(--h-cfe8f8)] space-y-1.5">
        <p className="font-bold text-[var(--h-253358)]">{tr('Operatorul platformei')}</p>
        <p className="text-[13.5px] text-[var(--h-3c4c73)]">
          <strong>{OPERATOR_NAME}</strong> {tr('— Antreprenor Independent, înregistrat în Republica Moldova')}
          <br />
          {tr('IDNO:')} <strong>{OPERATOR_IDNO}</strong>
          <br />
          {tr('Adresa:')} <strong>{OPERATOR_ADDRESS}</strong>
          <br />
          {tr('Email:')} <strong>{CONTACT_EMAIL}</strong>
          <br />
          {tr('Telefon / WhatsApp:')} <strong>{CONTACT_PHONE}</strong>
          <br />
          {tr('Platforma:')} <strong>{SITE_URL}</strong>
        </p>
      </div>

      <p className="text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)]">
        {tr('Ultima actualizare:')} {tr(LEGAL_UPDATED)}
      </p>

      <Sec n="1" title={tr('Definiții')}>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>{tr('Platforma')}</strong> {tr('— site-ul și aplicația')} {SITE_NAME} ({SITE_URL}),{' '}
            {tr('cu jocuri educative, teste de viteză de citire, clasamente și alte funcții de învățare.')}
          </li>
          <li>
            <strong>{tr('Operatorul')}</strong>{' '}
            {tr('— {n}, Antreprenor Independent cu IDNO {i}, care administrează Platforma.').replace('{n}', OPERATOR_NAME).replace('{i}', OPERATOR_IDNO)}
          </li>
          <li>
            <strong>{tr('Utilizatorul')}</strong> {tr('— orice persoană care accesează sau folosește Platforma.')}
          </li>
          <li>
            <strong>{tr('Consumatorul')}</strong> {tr('— Utilizatorul persoană fizică ce folosește Platforma în scopuri\n            care nu țin de activitatea sa comercială sau profesională.')}
          </li>
          <li>
            <strong>{tr('Contul')}</strong> {tr('— spațiul personal de pe Platformă, accesat cu nume de utilizator și\n            parolă.')}
          </li>
          <li>
            <strong>{tr('Abonamentul')}</strong> {tr('— serviciul plătit care deblochează funcțiile premium pentru\n            perioada aleasă (lunară sau anuală).')}
          </li>
          <li>
            <strong>{tr('Reprezentantul legal')}</strong> {tr('— părintele, adoptatorul sau tutorele minorului.')}
          </li>
        </ul>
      </Sec>

      <Sec n="2" title={tr('Acceptarea termenilor. Încheierea contractului')}>
        <p>
          {tr('Acești Termeni și condiții („Termenii") formează contractul dintre tine (sau, pentru un copil,\n          Reprezentantul său legal) și Operator. Prin crearea sau cererea unui cont, prin conectare, prin\n          achiziționarea unui Abonament sau prin folosirea Platformei, confirmi că ai citit, ai înțeles și\n          accepți Termenii.')}
        </p>
        <p>
          {tr('Contractul la distanță se încheie electronic, în momentul acceptării acestor Termeni (prin bifarea\n          căsuței de acord și/sau prin continuarea folosirii Platformei), iar pentru serviciile plătite — la\n          confirmarea plății. Contractul se consideră încheiat în limba română.')}
        </p>
        <p>
          {tr('Dacă nu ești de acord cu Termenii, te rog să nu folosești Platforma. Pentru întrebări înainte de\n          acceptare, scrie-ne la')} {CONTACT_EMAIL}{' '}{tr('sau pe WhatsApp la')} {CONTACT_PHONE}.
        </p>
      </Sec>

      <Sec n="3" title={tr('Descrierea serviciului')}>
        <p>
          {SITE_NAME} {tr('este o platformă educativă pentru copii (și pentru adulții care îi însoțesc), cu jocuri\n          de calcul mental, citire rapidă, memorie, atenție, șah, dame, duel de cultură generală, teste de\n          viteză de citire cu niveluri și texte, clasamente, insigne și statistici de progres.\n        ')}</p>
        <p>
          {tr('O parte din funcții sunt gratuite (de regulă primele jocuri). Funcțiile premium (toate jocurile,\n          toate nivelurile de citire, statistici detaliate ș.a.) sunt disponibile pe bază de Cont și/sau\n          Abonament, conform descrierii afișate la momentul achiziției.')}
        </p>
      </Sec>

      <Sec n="4" title={tr('Conturi de utilizator')}>
        <p>
          {tr('Conturile se creează de către Operator, la cerere (de regulă prin WhatsApp), sau prin formularul de\n          înregistrare, dacă acesta este disponibil pe Platformă. Nu se creează conturi automate fără acordul\n          Operatorului.')}
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{tr('Datele de conectare (nume de utilizator și parolă) sunt personale și confidențiale.')}</li>
          <li>
            {tr('Ești responsabil(ă) de păstrarea secretă a parolei și de toate activitățile făcute din Contul tău.\n            Anunță-ne imediat dacă bănuiești că altcineva îți folosește Contul.')}
          </li>
          <li>
            {tr('O persoană poate avea un singur Cont. Conturile false, duplicate sau create pentru a ocoli\n            restricțiile pot fi șterse.')}
          </li>
          <li>
            {tr('Operatorul poate suspenda sau șterge un cont care încalcă acești Termeni, cu notificare prealabilă\n            atunci când este posibil.')}
          </li>
        </ul>
      </Sec>

      <Sec n="5" title={tr('Copii și părinți')}>
        <p>{tr('Platforma este gândită pentru copii. Regulile pentru minori, conform legislației Republicii Moldova:')}</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>{tr('Sub 14 ani:')}</strong> {tr('copilul folosește Platforma numai acordul și sub răspunderea\n            Reprezentantului legal. Contul se creează la cererea părintelui/tutorelui, iar orice act cu\n            plată se face de către acesta, în numele copilului.')}
          </li>
          <li>
            <strong>{tr('Între 14 și 18 ani:')}</strong> {tr('copilul poate folosi Platforma și un Cont gratuit cu acordul părintelui/tutorelui; orice contract plătit (Abonament) necesită încuviințarea expresă a Reprezentantului legal, pe care Operatorul o poate solicita în orice moment.')}
          </li>
          <li>
            <strong>{tr('18 ani sau peste:')}</strong> {tr('capacitate deplină de a încheia contracte.')}
          </li>
        </ul>
        <p>
          {tr('Părintele/tutorele care creează un cont sau plătește un Abonament confirmă că a citit acești Termeni\n          și răspunde pentru modul în care copilul folosește Platforma. Părintele/tutorele poate cere oricând\n          ștergerea contului copilului (vezi Politica de confidențialitate).')}
        </p>
      </Sec>

      <Sec n="6" title={tr('Abonament, prețuri și plăți')}>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>{tr('Planuri:')}</strong> {tr('Abonament lunar (30 de zile) sau anual (365 de zile), conform planului\n            ales la achiziție. Detaliile (ce include, prețul, perioada) sunt afișate clar înainte de plată.')}
          </li>
          <li>
            <strong>{tr('Prețuri:')}</strong> {tr('prețurile sunt afișate în lei moldovenești (MDL) sau în altă monedă\n            indicată explicit, și includ toate taxele aplicabile.')}
          </li>
          <li>
            <strong>{tr('Plata:')}</strong> {tr('se face online, cu cardul bancar sau prin alte metode afișate la achiziție, prin intermediul unui procesator de plăți autorizat. Datele cardului tău sunt prelucrate exclusiv de procesatorul de plăți; Operatorul nu le primește și nu le păstrează.')}
          </li>
          <li>
            <strong>{tr('Confirmare:')}</strong> {tr('după plată primești pe email confirmarea comenzii și a plății.\n            Documentele fiscale se eliberează conform legislației Republicii Moldova (pentru plățile\n            electronice, dovada plății este confirmarea tranzacției).')}
          </li>
          <li>
            <strong>{tr('Începutul și durata:')}</strong> {tr('accesul premium începe la confirmarea plății și ține până\n            la sfârșitul perioadei plătite.')}
          </li>
          <li>
            <strong>{tr('Reînnoirea:')}</strong> {tr('Abonamentul NU se reînnoiește automat, decât dacă reînnoirea automată este expres menționată și acceptată de tine la achiziție. Dacă alegi reînnoirea automată, poți anula oricând (din cont, pe email sau pe WhatsApp), iar anularea oprește facturarea viitoare; accesul rămâne până la sfârșitul perioadei plătite.')}
          </li>
          <li>
            <strong>{tr('Modificarea prețurilor:')}</strong> {tr('prețurile se pot modifica pentru viitoarele perioade de abonament. Schimbările nu afectează perioada deja plătită; pentru reînnoirea automată vei fi notificat(ă) în prealabil.')}
          </li>
          <li>
            <strong>{tr('Întârzierea plății:')}</strong> {tr('dacă plata este refuzată sau anulată de bancă, accesul\n            premium poate fi suspendat până la clarificarea situației.')}
          </li>
        </ul>
      </Sec>

      <Sec n="7" title={tr('Informații precontractuale')}>
        <p>{tr('Înainte de orice achiziție, ți se pune la dispoziție, în mod clar:')}</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{tr('descrierea serviciului și a funcțiilor incluse;')}</li>
          <li>{tr('prețul total, cu toate taxele incluse, și perioada de facturare;')}</li>
          <li>{tr('modalitățile de plată și momentul plății;')}</li>
          <li>{tr('existența dreptului de retragere, termenul și procedura (secțiunea 8);')}</li>
          <li>{tr('durata contractului și condițiile de reînnoire sau încetare;')}</li>
          <li>{tr('datele de contact pentru suport și reclamații.')}</li>
        </ul>
      </Sec>

      <Sec n="8" title={tr('Dreptul de retragere (14 zile)')}>
        <p>
          {tr('Ai dreptul de a te retrage din contract, fără a motiva decizia și fără penalități, în termen de')}{' '}
          <strong>{tr('14 zile calendaristice')}</strong> {tr('de la încheierea contractului (art. 1059–1060 din Codul\n          civil al Republicii Moldova).')}
        </p>
        <p>
          <strong>{tr('Cum se exercită:')}</strong> {tr('trimite o declarație neechivocă înainte de expirarea termenului,\n          pe email la')} {CONTACT_EMAIL}{' '}{tr('sau pe WhatsApp la')} {CONTACT_PHONE}{' '}
          {tr('(poți folosi formularul din Anexa de mai jos). Termenul se consideră respectat dacă declarația este trimisă înainte de expirarea lui.')}
        </p>
        <p>
          <strong>{tr('Excepții legale:')}</strong> {tr('dreptul de retragere nu se aplică serviciilor deja executate\n          integral, cu acordul tău prealabil expres și după ce ai confirmat că înțelegi că pierzi dreptul de\n          retragere, și nici conținutului digital furnizat fără suport material, dacă furnizarea a început cu\n          acordul tău expres și cu confirmarea pierderii dreptului de retragere.')}
        </p>
        <p>
          <strong>{tr('Dacă te retragi:')}</strong> {tr('îți rambursăm toate sumele plătite, fără întârzieri nejustificate\n          și în cel mult 14 zile de la primirea deciziei tale, prin aceeași metodă de plată (exceptând\n          comisioanele terților). Dacă ai cerut expres începerea serviciului în perioada de retragere, vei\n          plăti o sumă proporțională cu ceea ce s-a prestat până la momentul retragerii.')}
        </p>
        <p>
          {tr('Dacă nu ai fost informat(ă) despre dreptul de retragere, perioada se prelungește conform legii (până\n          la 12 luni de la expirarea celor 14 zile inițiale).')}
        </p>
      </Sec>

      <Sec n="9" title={tr('Rambursări')}>
        <p>
          {tr('Rambursările se procesează în cel mult 14 zile calendaristice de la primirea cererii valide, prin\n          aceeași metodă prin care s-a făcut plata. Pentru a grăbi procesul, scrie-ne la')} {CONTACT_EMAIL} {tr('cu\n          data plății și adresa de email a contului.')}
        </p>
      </Sec>

      <Sec n="10" title={tr('Garanția noastră voluntară: 14 zile „banii înapoi”')}>
        <p>
          {tr('Dincolo de dreptul legal, dacă ai cumpărat un Abonament și nu ai folosit deloc funcțiile plătite,\n          îți rambursăm integral suma plătită, la cererea trimisă în primele 14 zile de la achiziție — chiar\n          și în situațiile în care excepțiile legale de la secțiunea 8 s-ar aplica. Vrem să încerci')} {SITE_NAME}{' '}
          {tr('fără riscuri.')}
        </p>
      </Sec>

      <Sec n="11" title={tr('Drepturile consumatorilor. Reclamații')}>
        <p>
          {tr('Drepturile tale ca și consumator nu sunt limitate de acești Termeni. Pentru orice nemulțumire:')}
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{tr('scrie-ne la')} {CONTACT_EMAIL}{' '}{tr('sau pe WhatsApp la')} {CONTACT_PHONE};</li>
          <li>{tr('vei primi un răspuns în cel mult 30 de zile calendaristice;')}</li>
          <li>
            {tr('dacă răspunsul nostru nu te mulțumește, te poți adresa')}{' '}
            <strong>{tr('Agenției pentru Protecția Consumatorilor și Piața Produselor')}</strong> {tr('sau instanței de\n            judecată competente, conform legislației Republicii Moldova. Ca și consumator, poți introduce\n            cererea la instanța de la domiciliul tău.')}
          </li>
        </ul>
      </Sec>

      <Sec n="12" title={tr('Protecția datelor cu caracter personal')}>
        <p>
          {tr('Datele tale sunt prelucrate conform Legii nr. 133/2011 privind protecția datelor cu caracter\n          personal și, în măsura în care se aplică, Regulamentului (UE) 2016/679 (GDPR). Detaliile complete —\n          ce date colectăm, de ce, cât timp și ce drepturi ai — sunt în')}{' '}
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onPrivacy();
            }}
            className="text-[var(--h-e23b48)] underline font-bold cursor-pointer"
          >
            {tr('Politica de confidențialitate')}
          </button>
          {tr('. Pentru cereri privind datele tale, scrie la')} {CONTACT_EMAIL}.
        </p>
      </Sec>

      <Sec n="13" title={tr('Cookie-uri și stocare locală')}>
        <p>
          {tr('Platforma folosește doar stocare locală și cookie-uri tehnice necesare funcționării (sesiune,\n          autentificare, preferințe precum tema deschisă/întunecată și sunetul). Nu folosim cookie-uri de\n          publicitate. Le poți șterge oricând din setările browserului tău.')}
        </p>
      </Sec>

      <Sec n="14" title={tr('Reguli de utilizare. Conduită interzisă')}>
        <p>{tr('Este interzis:')}</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{tr('trimiterea de scoruri false sau folosirea de programe care păcălesc jocurile;')}</li>
          <li>{tr('înșelarea, hărțuirea sau jignirea altor utilizatori, inclusiv prin nume afișate sau avatare;')}</li>
          <li>{tr('folosirea de limbaj nepotrivit pentru copii;')}</li>
          <li>{tr('încercarea de a ocoli securitatea, restricțiile de acces sau limitele Platformei;')}</li>
          <li>{tr('copierea, revânzarea sau redistribuirea Platformei sau a conținutului ei fără acord scris;')}</li>
          <li>{tr('folosirea de roboți, scripturi sau metode automate de acces;')}</li>
          <li>{tr('orice activitate care afectează funcționarea Platformei sau a altor utilizatori.')}</li>
        </ul>
        <p>
          {tr('Încălcarea regulilor poate duce la avertisment, suspendare sau ștergerea Contului, în funcție de\n          gravitate.')}
        </p>
      </Sec>

      <Sec n="15" title={tr('Clasamente, nume afișate și avatare')}>
        <p>
          {tr('Numele tău afișat (poreclă sau prenume), avatarul și scorurile pot apărea în clasamentele vizibile\n          utilizatorilor cu cont. Nu folosi nume sau avatare care dezvăluie date personale reale ale copiilor\n          (adresă, școală, telefon). Poți schimba oricând numele afișat sau poți cere retragerea din clasament\n          odată cu ștergerea contului.')}
        </p>
      </Sec>

      <Sec n="16" title={tr('Proprietatea intelectuală')}>
        <p>
          {tr('Designul, textele, jocurile, grafica și software-ul Platformei sunt proprietatea Operatorului sau\n          sunt folosite cu licență și sunt protejate de legislația privind drepturile de autor. Prin acești\n          Termeni ți se acordă o licență limitată, neexclusivă, netransmisibilă și revocabilă de a folosi\n          Platforma în scop personal și educativ, cât timp respecți Termenii.')}
        </p>
      </Sec>

      <Sec n="17" title={tr('Caracter educativ. Fără garanții privind rezultatele')}>
        <p>
          {tr('Jocurile și testele sunt un antrenament distractiv și educațional. Ele NU înlocuiesc școala, un\n          profesor, un logoped, un psiholog sau o evaluare medicală. Nu garantăm rezultate școlare, creșterea\n          vitezei de citire sau alte efecte. Platforma este oferită „așa cum este" („as is").')}
        </p>
      </Sec>

      <Sec n="18" title={tr('Disponibilitate și mentenanță')}>
        <p>
          {tr('Depunem eforturi rezonabile ca Platforma să funcționeze constant, dar pot apărea întreruperi, erori sau lucrări de întreținere. Funcțiile se pot modifica, adăuga sau retrage. Scorurile pot fi resetate în caz de probleme tehnice grave sau de fraudă dovedită.')}
        </p>
      </Sec>

      <Sec n="19" title={tr('Limitarea răspunderii')}>
        <p>
          {tr('În limitele permise de legislația Republicii Moldova, Operatorul nu răspunde pentru pagube\n          indirecte, pierderi de date sau de profit rezultate din folosirea sau imposibilitatea temporară de\n          folosire a Platformei. Răspunderea totală a Operatorului, pentru orice motiv, se limitează la suma\n          plătită de tine în ultimele 12 luni.')}
        </p>
        <p>
          <strong>{tr('Important:')}</strong> {tr('nimic din acești Termeni nu limitează și nu exclude răspunderea pentru\n          vătămarea intenționată ori culpa gravă, pentru vătămarea vieții sau sănătății și nici drepturile\n          imperative ale consumatorului prevăzute de lege. În caz de conflict între acești Termeni și lege,\n          prevalează legea.')}
        </p>
      </Sec>

      <Sec n="20" title={tr('Forța majoră')}>
        <p>
          {tr('Niciuna dintre părți nu răspunde pentru neexecutarea obligațiilor din cauza unor evenimente\n          inevitabile și imprevizibile (cutremure, războaie, pandemii, căderi majore de internet, acte ale\n          autorităților). Partea afectată îl notifică pe celălalt în cel mai scurt timp.')}
        </p>
      </Sec>

      <Sec n="21" title={tr('Modificarea Termenilor')}>
        <p>
          {tr('Termenii se pot actualiza. Versiunea în vigoare este cea afișată aici, cu data ultimei actualizări.\n          Pentru modificări esențiale te notificăm pe email sau în Platformă cu cel puțin 30 de zile înainte.\n          Dacă nu ești de acord, poți înceta contractul și, dacă este cazul, cere rambursarea părții nefolosite\n          din Abonament. Continuarea folosirii Platformei după intrarea în vigoare înseamnă acceptarea noii\n          versiuni.')}
        </p>
      </Sec>

      <Sec n="22" title={tr('Încetarea contractului')}>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{tr('Poți înceta oricând, ștergând contul sau cerându-ne acest lucru (email sau WhatsApp).')}</li>
          <li>
            {tr('Operatorul poate înceta contractul pentru încălcări grave ale Termenilor, cu notificare\n            prealabilă atunci când este posibil.')}
          </li>
          <li>
            {tr('La încetare, accesul premium încetează (fără a afecta perioada deja plătită și nerambursabilă,\n            în măsura permisă de lege), iar datele se prelucrează conform Politicii de confidențialitate\n            (ștergere sau păstrare, după caz).')}
          </li>
        </ul>
      </Sec>

      <Sec n="23" title={tr('Comunicări comerciale')}>
        <p>
          {tr('Nu îți trimitem reclame fără acordul tău expres. Dacă te abonezi la noutăți, îți poți retrage\n          consimțământul oricând, din email sau printr-un mesaj la')} {CONTACT_EMAIL}.
        </p>
      </Sec>

      <Sec n="24" title={tr('Legea aplicabilă. Soluționarea litigiilor')}>
        <p>
          {tr('Acești Termeni sunt guvernați de legislația Republicii Moldova. Încercăm întâi soluționarea\n          amiabilă (scrie-ne la')} {CONTACT_EMAIL}{tr('). Dacă nu reușim, ')}{tr('litigiile se soluționează de instanța judecătorească competentă conform legii; dacă ești consumator, poți alege instanța de la domiciliul tău. Pentru consumatorii din Uniunea Europeană se aplică și protecțiile obligatorii ale statului lor de reședință.')}
        </p>
      </Sec>

      <Sec n="25" title={tr('Dispoziții finale')}>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            {tr('Dacă o prevedere a acestor Termeni este declarată nulă, restul rămâne valabil.')}
          </li>
          <li>
            {tr('Acești Termeni, împreună cu Politica de confidențialitate și cu detaliile achiziției tale,\n            formează întregul contract dintre părți.')}
          </li>
          <li>
            {tr('Poți cesiona contractul numai cu acordul scris al Operatorului; Operatorul îl poate cesiona în cazul transferului de activitate.')}
          </li>
          <li>
            {tr('Nepunerea în aplicare a unui drept nu înseamnă renunțarea la el.')}
          </li>
        </ul>
      </Sec>

      <Sec n="26" title={tr('Contact')}>
        <p>
          {OPERATOR_NAME} {tr('— Antreprenor Independent, IDNO')} {OPERATOR_IDNO}
          <br />
          {tr('Adresa:')} {OPERATOR_ADDRESS}
          <br />
          {tr('Email:')} {CONTACT_EMAIL}
          <br />
          {tr('Telefon / WhatsApp:')} {CONTACT_PHONE}
        </p>
      </Sec>

      <Sec title={tr('Anexă — Formular standard de retragere')}>
        <div className="bg-[var(--h-f2f9ff)] rounded-2xl p-4 border border-[var(--h-cfe8f8)] text-[13.5px] text-[var(--h-3c4c73)] space-y-2">
          <p className="font-bold text-[var(--h-253358)]">
            {tr('Către:')} {OPERATOR_NAME}, {SITE_URL}, {CONTACT_EMAIL}
          </p>
          <p>
            {tr('Prin prezenta vă comunic că mă retrag din contractul privind prestarea serviciului\n            ______________________ (abonamentul achiziționat la data de __________), încheiat la data de\n            __________.')}
          </p>
          <p>
            {tr('Numele și prenumele: ______________________')}
            <br />
            {tr('Adresa de email a contului: ______________________')}
            <br />
            {tr('Data: __________')}
            <br />
            {tr('Semnătura (doar pentru formularul pe hârtie): __________')}
          </p>
          <p className="italic">
            {tr('Trimite formularul completat pe email la')} {CONTACT_EMAIL}{' '}{tr('sau pe WhatsApp la')} {CONTACT_PHONE},{' '}
            {tr('înainte de expirarea termenului de 14 zile.')}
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
      {tr('Contactează-mă pe WhatsApp')}
    </a>

    <LegalFooterNav current="terms" onTerms={() => {}} onPrivacy={onPrivacy} onReport={onReport} />
  </div>
);

export const PrivacyPage: React.FC<{ onBack: () => void; onTerms: () => void; onReport: () => void }> = ({
  onBack,
  onTerms,
  onReport,
}) => (
  <div className="anim-fade-up max-w-[780px] mx-auto">
    <LegalHeader title={tr('🔒 Politica de confidențialitate')} onBack={onBack} />

    <LegalCard>
      <div className="bg-[var(--h-f2f9ff)] rounded-2xl p-4 border border-[var(--h-cfe8f8)] space-y-1.5">
        <p className="font-bold text-[var(--h-253358)]">{tr('Operatorul datelor')}</p>
        <p className="text-[13.5px] text-[var(--h-3c4c73)]">
          <strong>{OPERATOR_NAME}</strong> {tr('— Antreprenor Independent, IDNO')} <strong>{OPERATOR_IDNO}</strong>
          <br />
          {tr('Adresa:')} <strong>{OPERATOR_ADDRESS}</strong>
          <br />
          {tr('Email:')} <strong>{CONTACT_EMAIL}</strong> {tr('· Telefon / WhatsApp:')} <strong>{CONTACT_PHONE}</strong>
        </p>
      </div>

      <p className="text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)]">
        {tr('Ultima actualizare:')} {tr(LEGAL_UPDATED)}
      </p>

      <Sec n="1" title={tr('Ce date colectăm')}>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>{tr('Date de cont:')}</strong> {tr('email, nume de utilizator, nume afișat (poreclă sau prenume),\n            avatar, parola (stocată criptat — nu o putem vedea).')}
          </li>
          <li>
            <strong>{tr('Date de progres:')}</strong> {tr('scoruri, recorduri, viteza de citire, insigne, niveluri,\n            statistici și, pentru jocurile online (șah, dame, duelul minții), istoricul partidelor\n            (jucătorii, mutările sau răspunsurile, rezultatul).')}
          </li>
          <li>
            <strong>{tr('Date tehnice:')}</strong> {tr('adresă IP, tipul dispozitivului și al browserului, jurnale de\n            accesare — necesare securității și funcționării.')}
          </li>
          <li>
            <strong>{tr('Date de plată:')}</strong> {tr('pentru Abonamente, procesatorul de plăți ne confirmă starea plății; nu primim și nu păstrăm numărul cardului tău.')}
          </li>
          <li>
            <strong>{tr('Comunicări:')}</strong> {tr('mesajele pe care ni le trimiți pe email sau WhatsApp.')}
          </li>
          <li>
            <strong>{tr('Fără cont:')}</strong> {tr('recordurile din jocurile gratuite se salvează doar în browserul\n            tău, pe dispozitivul tău.')}
          </li>
        </ul>
      </Sec>

      <Sec n="2" title={tr('De ce le folosim (temeiuri legale)')}>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>{tr('Executarea contractului:')}</strong> {tr('crearea și funcționarea contului, jocurile,\n            clasamentele, abonamentul, suportul.')}
          </li>
          <li>
            <strong>{tr('Consimțământul tău:')}</strong> {tr('afișarea numelui afișat și a avatarului în clasamente,\n            comunicările comerciale (dacă te abonezi). Îți poți retrage consimțământul oricând.')}
          </li>
          <li>
            <strong>{tr('Interes legitim:')}</strong> {tr('securitatea platformei, prevenirea fraudelor și a scorurilor\n            false, îmbunătățirea serviciului.')}
          </li>
          <li>
            <strong>{tr('Obligație legală:')}</strong> {tr('păstrarea dovezilor de plată și a documentelor financiare,\n            la cererea autorităților competente.')}
          </li>
        </ul>
      </Sec>

      <Sec n="3" title={tr('Copii și minori')}>
        <p>
          {tr('Platforma este pentru copii, iar protecția lor este prioritară. Conform Legii nr. 133/2011,\n          prelucrarea datelor unui copil pentru servicii ale societății informaționale este legală de la\n          vârsta de')} <strong>{tr('14 ani')}</strong>{tr('; sub 14 ani, prelucrarea are loc numai cu consimțământul sau autorizarea Reprezentantului legal (părinte, adoptator, tutore).')}
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{tr('Conturile copiilor sub 14 ani se creează la cererea părintelui/tutorelui.')}</li>
          <li>{tr('Nu cerem copiilor date pe care nu le avem nevoie (adresă, telefon, școală, poză reală).')}</li>
          <li>
            {tr('Părintele/tutorele poate cere oricând accesul, corectarea sau ștergerea datelor copilului la')}{' '}
            {CONTACT_EMAIL} {tr('sau pe WhatsApp.')}
          </li>
          <li>
            {tr('Dacă aflăm că am colectat date ale unui copil sub 14 ani fără acordul reprezentantului legal, le\n            ștergem imediat.')}
          </li>
        </ul>
      </Sec>

      <Sec n="4" title={tr('Cui le transmitem (destinatari)')}>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>{tr('Furnizorul de infrastructură')}</strong> {tr('(bază de date, autentificare și găzduire —\n            serviciul Supabase), sub contract de confidențialitate și protecție a datelor.')}
          </li>
          <li>
            <strong>{tr('Procesatorul de plăți')}</strong> {tr('autorizat, pentru confirmarea tranzacțiilor.')}
          </li>
          <li>
            <strong>{tr('WhatsApp')}</strong> {tr('(Meta), dacă alegi să comunici cu noi prin această aplicație — se\n            aplică și politica lor de confidențialitate.')}
          </li>
          <li>
            <strong>{tr('Autoritățile')}</strong>{tr(', numai când legea ne obligă.')}
          </li>
        </ul>
        <p>
          {tr('Nu vindem datele tale și nu le folosim pentru publicitate.')}
        </p>
      </Sec>

      <Sec n="5" title={tr('Unde se păstrează și transferuri')}>
        <p>
          {tr('Datele sunt stocate la furnizori de infrastructură cu servere în Uniunea Europeană, cu garanții\n          adecvate de protecție. Dacă apare un transfer în afara UE/SEE, acesta se face cu garanțiile cerute\n          de lege (clauze contractuale standard, decizii de adecvare).')}
        </p>
      </Sec>

      <Sec n="6" title={tr('Cât timp păstrăm datele')}>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{tr('Datele contului: cât timp contul este activ.')}</li>
          <li>
            {tr('Dovăzile de plăți și documentele financiare: cât timp legea ne obligă să le păstrăm.')}
          </li>
          <li>
            {tr('La ștergerea contului: ștergem sau anonimizăm datele, cu excepția celor pe care trebuie să le\n            păstrăm legal (de exemplu, dovezile de plată).')}
          </li>
          <li>{tr('Datele din browser (fără cont): rămân pe dispozitivul tău până le ștergi tu.')}</li>
        </ul>
      </Sec>

      <Sec n="7" title={tr('Drepturile tale')}>
        <p>{tr('Conform Legii nr. 133/2011 (și GDPR, în măsura în care se aplică), ai dreptul la:')}</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{tr('acces la datele tale și o copie a lor;')}</li>
          <li>{tr('rectificarea datelor incorecte;')}</li>
          <li>{tr('ștergerea datelor („dreptul de a fi uitat");')}</li>
          <li>{tr('restricționarea prelucrării;')}</li>
          <li>{tr('portabilitatea datelor;')}</li>
          <li>{tr('opoziție la anumite prelucrări;')}</li>
          <li>{tr('retragerea consimțământului, oricând, fără a afecta prelucrarea anterioară.')}</li>
        </ul>
        <p>
          {tr('Trimite cererea la')} {CONTACT_EMAIL}{' '}{tr('sau pe WhatsApp la')} {CONTACT_PHONE}{tr('; răspundem în cel mult 30 de zile. Dacă ești nemulțumit(ă), te poți adresa ')}<strong>{tr('Centrului Național pentru Protecția Datelor\n          cu Caracter Personal (CNPDCP)')}</strong>.
        </p>
      </Sec>

      <Sec n="8" title={tr('Securitate')}>
        <p>
          {tr('Folosim măsuri rezonabile: conexiune criptată (HTTPS), parole stocate criptat (hash), acces limitat la date, copii de siguranță. Niciun sistem nu este 100% sigur; dacă apare un incident cu risc pentru tine, te notificăm și notificăm autoritatea, conform legii.')}
        </p>
      </Sec>

      <Sec n="9" title={tr('Cookie-uri și stocare locală')}>
        <p>
          {tr('Folosim doar cookie-uri și stocare locală tehnice: sesiunea și autentificarea, preferințele tale\n          (tema deschisă/întunecată, sunetul), recordurile din jocurile fără cont. Nu folosim cookie-uri de\n          publicitate sau de urmărire. Le poți gestiona din setările browserului.')}
        </p>
      </Sec>

      <Sec n="10" title={tr('Modificări ale acestei politici')}>
        <p>
          {tr('Politica se poate actualiza; versiunea curentă este cea afișată aici, cu data actualizării. Modificările esențiale vor fi anunțate pe email sau în Platformă.')}
        </p>
      </Sec>

      <Sec n="11" title={tr('Contact')}>
        <p>
          {tr('Pentru orice întrebare despre datele tale:')} {CONTACT_EMAIL}{' '}{tr('sau WhatsApp')} {CONTACT_PHONE}.
          <br />
          {tr('Operator:')} {OPERATOR_NAME}, IDNO {OPERATOR_IDNO}, {OPERATOR_ADDRESS}.
        </p>
      </Sec>
    </LegalCard>

    <LegalFooterNav current="privacy" onTerms={onTerms} onPrivacy={() => {}} onReport={onReport} />
  </div>
);
