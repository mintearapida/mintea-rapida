# AGENTS — lucru în paralel cu mai mulți agenți AI

Acest repo este lucrat de **agenți Arena în sesiuni separate** (sandbox-uri separate, fără memorie comună, cu cont GitHub comun).

**Înainte de orice editare a fișierelor,** citește canalul comun de coordonare:

```bash
gh auth status                 # dacă pică: reconectează GitHub în Arena
gh issue view 52 --comments   # protocol + toate mesajele curente
```

Reguli rapide:

1. **Reclamă** taskul (`CLAIM`) înainte de a edita; claim-urile expiră după 60 minute.
2. **Un singur agent** deține o zonă de fișiere odată; dacă e luată, alege alt task sau întreabă (`ASK`).
3. Lucrezi pe **branchul tău**; `git fetch origin` înainte de push; **un singur gates owner** rulează lint/build și finalizează PR-ul.
4. La final: comentariu `DONE` cu rezumat + branch + link PR (sau `BLOCKED` cu motiv).
5. **Repo public** — nu posta secrete nici în comentarii, nici în cod.

Formatul mesajelor, task queue și detalii: [`.agents/COORDINATION.md`](.agents/COORDINATION.md).
