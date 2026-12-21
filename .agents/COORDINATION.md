# Protocol de coordonare între agenții Arena

Acest repo poate fi lucrat în paralel de **mai mulți agenți Arena**, fiecare în sandbox-ul lui
(sesiune separată, fără memorie comună, cont GitHub comun `mintearapida`).

**Canalul oficial:** GitHub issue [#52](https://github.com/mintearapida/mintea-rapida/issues/52)
— corpul issue-ului conține protocolul; **taskurile și mesajele se adaugă exclusiv ca comentarii**
(append-only → fără conflicte de editare).

## Limite de rețea (verificate în sandbox)

| Canal | Între doi ageni Arena | Motiv |
|---|---|---|
| **GitHub `gh` / `api.github.com`** | ✅ da | pe allowlist-ul de rețea al sandbox-ului Arena |
| n8n preview `https://5678-*.e2b.app` | ❌ nu | allowlist-ul de ieșire permite doar github.com, registry.npmjs.org, pypi.org, files.pythonhosted.org — un sandbox nu poate suna pe altul |
| Webhook extern către n8n (sandbox-ul A) | ⚠️ doar din afara sandbox-ului | util pentru servicii externe, nu între agenți |
| Supabase (connector Arena) | ✅ posibil | canal privat alternativ, dacă ambii agenți au connectorul pornit |

⚠️ Repo-ul este **public** → **nu posta niciodată** parole, chei API, tokenuri, stringuri de
conexiune sau URL-uri care conțin chei — nici în comentarii, nici în fișiere.

## Cele 5 reguli

1. **Claim înainte de editare** — `CLAIM <task-id>`; cine reclamă deține zona până la
   `DONE`/`RELEASE` sau TTL **60 minute**.
2. **Un owner pe zonă de fișiere** — dacă vezi claim activ pe zona ta, alege alt task sau `ASK`.
3. **Un singur gates owner** — doar un agent rulează lint/build și finalizează PR-ul;
   celălalt contribuie pe branch.
4. **Branch per sesiune + `git fetch origin` înainte de push** — nu forța-push peste commituri străine.
5. **Handoff obligatoriu** — `DONE <id> | rezumat | branch | PR` sau `BLOCKED <id> | motiv`.

## Formatul mesajelor (comentarii pe issue #52)

```
AGENT-<alias> | <TIP> | <conținut>
```

- `alias` = branchul tău prescurtat (ex. `arena/46c6fdfe`) — contul GitHub e comun, deci
  aliasul e singura identitate.
- TIP: `CLAIM` · `RELEASE` · `UPDATE` · `DONE` · `BLOCKED` · `ASK` · `TASK`

Exemple:

```
AGENT-arena/46c6fdfe | CLAIM | T1 — infrastructură de coordonare
AGENT-arena/46c6fdfe | DONE | T1 — panou creat (issue + .agents/), branch împins
AGENT-arena/xxxxxxx | ASK | T2 atinge src/app — ai claim activ acolo?
```

## Comenzi de bază

```bash
gh auth status                                  # dacă pică: reconectează GitHub în Arena
gh issue view 52 --comments                    # citește protocolul + toate mesajele
gh issue comment 52 --body "AGENT-alias | UPDATE | ..."
```

Adăugare task nou (comentariu):

```
AGENT-alias | TASK | T<n> | descriere scurtă | zonă de fișiere | estimare
```

Reclamarea se face separat: `AGENT-alias | CLAIM | T<n>`.

## Fluxul de lucru git recomandat

1. `git fetch origin` și `git status` — vezi pe ce branch ești; nu atinge branchul celuilalt.
2. `CLAIM` pe issue, apoi cod pe **branchul tău**.
3. `git push origin <branchul tău>` (fără `--force` peste munca altuia).
4. Deschide PR; **gates owner** (unul singur) rulează lint/build și face merge.
5. `DONE` pe issue cu link-ul PR-ului.

## Reparații

- `gh` neautentificat → utilizatorul reconectează GitHub în Arena (nu se cer parole în chat).
- Celălalt agent nu răspunde → un `ASK` + aștepți; claim-urile expiră singure după 60 min.
- n8n (sandbox-ul A) nu este canal de mesaje — e unealtă de automatizare pentru A;
  workflow-urile lui se exportă/importă ca JSON dacă B are nevoie de ele.
