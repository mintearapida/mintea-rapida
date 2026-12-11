#!/usr/bin/env python3
# check_texts.py — verifică textele de citire: structură, limite de cuvinte,
# păstrarea pozițiilor de răspuns (față de git HEAD) și regăsirea răspunsului în text.
# Folosire: python3 tools/check_texts.py [level...]  (implicit: toate)
import json, re, subprocess, sys, unicodedata

RANGES = {1: (100, 150), 2: (180, 300), 3: (350, 500), 4: (550, 700), 5: (750, 950), 6: (1000, 1500)}

def fold(s):
    s = s.lower().translate(str.maketrans('șşțţăâî', 'ssttaai'))
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9 ]+', ' ', s)

def content_words(s, minlen=4):
    stop = {'care','careva','pentru','precum','atunci','acolo','însă','deci','fiind','fost','este','sunt',
            'erau','avea','aici','toate','totul','dupa','ainte','apoi','mereu','niciodata','unul','unele',
            'altul','astfel','printre','despre','catre','impotriva','odata','atata','atat'}
    return [w for w in fold(s).split() if len(w) >= minlen and w not in stop]

def main():
    levels = [int(a) for a in sys.argv[1:]] or list(RANGES)
    errors, warns = [], []
    for lv in levels:
        path = f'src/data/reading/level{lv}.json'
        data = json.load(open(path))
        lo, hi = RANGES[lv]
        try:
            base = json.loads(subprocess.run(['git', 'show', f'HEAD:{path}'], capture_output=True, text=True).stdout)
            base_ans = {(t['id'], i): q['answer'] for t in base for i, q in enumerate(t['questions'])}
        except Exception:
            base_ans = None
        if len(data) != 15:
            errors.append(f'L{lv}: {len(data)} texte (trebuie 15)')
        for t in data:
            tid = t.get('id', '?')
            words = len(t['text'].split())
            if not lo <= words <= hi:
                errors.append(f'{tid}: {words} cuvinte (interval {lo}-{hi})')
            if len(t['questions']) != 10:
                errors.append(f'{tid}: {len(t["questions"])} întrebări (trebuie 10)')
            tnorm = fold(t['text'])
            for i, q in enumerate(t['questions']):
                if len(q['options']) != 4:
                    errors.append(f'{tid} Q{i}: {len(q["options"])} opțiuni (trebuie 4)')
                if not 0 <= q['answer'] <= 3:
                    errors.append(f'{tid} Q{i}: answer={q["answer"]} invalid')
                if base_ans and base_ans.get((tid, i)) != q['answer']:
                    errors.append(f'{tid} Q{i}: poziția răspunsului a fost schimbată!')
                cw = content_words(q['options'][q['answer']])
                if cw and not all(w in tnorm for w in cw):
                    missing = [w for w in cw if w not in tnorm]
                    warns.append(f'{tid} Q{i}: răspunsul conține cuvinte negăsite în text: {missing} '
                                 f'(întrebare: {q["q"][:50]}…)')
    print(f'— {len(errors)} erori, {len(warns)} avertismente —')
    for e in errors:
        print('E:', e)
    for w in warns:
        print('A:', w)
    sys.exit(1 if errors else 0)

if __name__ == '__main__':
    main()
