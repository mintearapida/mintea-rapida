import Link from 'next/link';
import { GAMES, isFreeGame } from '@/lib/constants';
import { GAME_SLUGS } from '@/lib/routeData';

/**
 * P77 — conținut public în HTML-ul inițial (fără JavaScript).
 * Doar date statice din catalog: nicio informație de profil, scor, cont sau stare locală.
 * Afișat în <noscript>, ca să nu existe text ascuns duplicat pentru cititoarele de ecran
 * sau pentru motoarele de căutare (conținut vizibil, identic cu catalogul).
 */
export function PublicContentNoScript({ path }: { path: string }) {
  const seg = path.split('/').filter(Boolean)[0] ?? '';
  const gameId = seg
    ? GAMES.find((g) => g.id === seg || GAME_SLUGS[g.id] === seg)?.id
    : undefined;

  if (gameId) {
    const g = GAMES.find((x) => x.id === gameId);
    if (!g) return null;
    return (
      <noscript>
        <main>
          <h1>{g.e} {g.n}</h1>
          <p>{g.d}</p>
          <p>{isFreeGame(g.id) ? 'Joc gratuit.' : 'Joc disponibil cu cont.'} Pentru a juca, activează JavaScript.</p>
          <p><Link href="/">Mintea Rapidă — toate jocurile</Link></p>
        </main>
      </noscript>
    );
  }

  if (seg) return null;

  const free = GAMES.filter((g) => isFreeGame(g.id));
  return (
    <noscript>
      <main>
        <h1>Mintea Rapidă — jocuri educative pentru copii</h1>
        <p>Jocuri educative pentru copii: matematică, memorie, atenție, citire și logică. Gratuit, pe telefon sau calculator.</p>
        <h2>Jocuri gratuite</h2>
        <ul>
          {free.map((g) => (
            <li key={g.id}>
              <Link href={`/${GAME_SLUGS[g.id] ?? g.id}`}>{g.e} {g.n}</Link>: {g.d}
            </li>
          ))}
        </ul>
        <p>Pentru a juca, activează JavaScript.</p>
      </main>
    </noscript>
  );
}
