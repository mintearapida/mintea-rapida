#!/usr/bin/env python3
"""Planșele de livrare Etapa 4 (A–F) + date pentru raport (G)."""
import os
from PIL import Image, ImageDraw, ImageFont

FONT_PATH = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONT_R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
try:
    F28 = ImageFont.truetype(FONT_PATH, 28)
    F22 = ImageFont.truetype(FONT_PATH, 22)
    F18 = ImageFont.truetype(FONT_PATH, 18)
    F15 = ImageFont.truetype(FONT_R, 15)
    F13 = ImageFont.truetype(FONT_R, 13)
except Exception:
    F28 = F22 = F18 = F15 = F13 = ImageFont.load_default()

OUT = 'audit-ui/etapa-4-livrare'
os.makedirs(OUT, exist_ok=True)
PUB = 'public'
MAT_IN = 'audit-ui/visual-qa/matrice'
MAT_OUT = 'audit-ui/visual-qa/matrice-dupa'
STARI = 'audit-ui/visual-qa/stari-rezultat'

NAVY = (23, 37, 84)
INK = (45, 55, 88)
GREY = (120, 130, 160)
BG = (247, 249, 253)


def toy(i, size=128):
    im = Image.open(f'{PUB}/toy{i}.webp').convert('RGB')
    return im.resize((size, size), Image.LANCZOS)


def label(d, x, y, text, font=F15, fill=INK, anchor='mm'):
    d.text((x, y), text, font=font, fill=fill, anchor=anchor)


# ---------- A. Planșa arte toy0–24 ----------
LABELS = {
    0: ('Geo & figurine', 'hero Acasă'), 1: ('Clipboard', 'hero Teste'),
    2: ('Diplomă', 'realizări'), 3: ('Cărți & bare', 'Abilități/Online'),
    4: ('Blocuri calcule', 'Calcul/Tabel'), 5: ('Fulger', 'Flash'),
    6: ('Carte cuvinte', 'Citire/Cuvinte'), 7: ('Perechi', 'Perechi'),
    8: ('Abac numere', 'fam. Numere'), 9: ('Blocuri litere', 'fam. Litere'),
    10: ('Plăci memorie', 'fam. Memorie'), 11: ('Țintă', 'fam. Atenție'),
    12: ('Zaruri', 'doar Zaruri'), 13: ('Trofeu', 'rezultat: excelent'),
    14: ('Coroană', 'rezultat: record'), 15: ('Sărbătoare', 'rezultat: finalizat'),
    16: ('Ghiveci', 'grafic stele (gol)'), 17: ('Cutie cadou', 'rezultat: deblocare'),
    18: ('Încurajare', 'rezultat: modest'), 19: ('Puzzle', 'Logică/Șiruri'),
    20: ('—', 'nefolosit (lipsă)'), 21: ('Ceas', 'Ceasul'),
    22: ('Magazin', 'La magazin'), 23: ('Calendar', 'Calendarul'),
    24: ('Obiecte numărate', 'Numără/Estimează'),
}
CW, CH = 250, 210
cols, rows = 5, 5
A = Image.new('RGB', (cols * CW + 40, rows * CH + 140), BG)
d = ImageDraw.Draw(A)
d.text((30, 32), 'Etapa 4 — Biblioteca de ilustrații (toy0–24, WebP 1254px)', font=F28, fill=NAVY)
d.text((30, 74), 'stil unitar: contur navy gros · culori mate · fețe kawaii · fundal pastel · fără text în imagine', font=F15, fill=GREY)
for i in range(25):
    cx = 20 + (i % cols) * CW
    cy = 110 + (i // cols) * CH
    if i == 20:
        d.rounded_rectangle([cx + 20, cy + 10, cx + CW - 20, cy + 150], 16, fill=(235, 238, 246))
        label(d, cx + CW // 2, cy + 75, 'toy20 — nu există (decizie)', F13, GREY)
    else:
        im = toy(i, 140)
        A.paste(im, (cx + (CW - 140) // 2, cy + 10))
    l1, l2 = LABELS[i]
    label(d, cx + CW // 2, cy + 172, f'toy{i} · {l1}', F15, NAVY)
    label(d, cx + CW // 2, cy + 192, l2, F13, GREY)
A.save(f'{OUT}/A-planșa-arte-toy0-24.png')

# ---------- B. Mapping 49 jocuri ----------
MAP = [
    ('Calcul & aritmetică', [(4, 'calc'), (4, 'tbl'), (4, 'tf'), (4, 'cmp')]),
    ('Cuvinte & lectură', [(6, 'read'), (6, 'anag'), (6, 'sent'), (6, 'syn'), (6, 'syl'), (6, 'pic')]),
    ('Numere (familie)', [(8, 'digits'), (8, 'order'), (8, 'blank'), (8, 'seq'), (8, 'even'), (8, 'mx'), (8, 'rev')]),
    ('Litere (familie)', [(9, 'miss'), (9, 'typo'), (9, 'vow'), (9, 'abc'), (9, 'lcount'), (9, 'back'), (9, 'hunt')]),
    ('Memorie', [(10, 'simon'), (10, 'recall'), (10, 'where'), (10, 'pat'), (10, 'nback'), (10, 'gone')]),
    ('Atenție', [(11, 'color'), (11, 'react'), (11, 'odd'), (11, 'green'), (11, 'size'), (11, 'redball')]),
    ('Speciale cu concept', [(24, 'count'), (24, 'est'), (19, 'pattern'), (19, 'logic'), (21, 'clock'), (22, 'money'), (23, 'cal')]),
    ('Unice', [(5, 'flash'), (7, 'pairs'), (12, 'dice')]),
    ('Online', [(3, 'chess'), (3, 'dame'), (3, 'duel')]),
]
B = Image.new('RGB', (1500, 1120), BG)
d = ImageDraw.Draw(B)
d.text((30, 28), 'Etapa 4 — Asocierea celor 49 de jocuri cu ilustrația (mapping stabil după ID)', font=F28, fill=NAVY)
d.text((30, 70), 'aceeași activitate = aceeași identitate vizuală în toate ecranele · NICIODATĂ după poziția în listă', font=F15, fill=GREY)
y = 116
for fam, games in MAP:
    d.rounded_rectangle([24, y, 1476, y + 88], 14, fill=(255, 255, 255), outline=(222, 228, 240))
    label(d, 40, y + 44, fam, F18, NAVY, anchor='lm')
    x = 330
    for art, gid in games:
        im = toy(art, 52)
        B.paste(im, (x, y + 18))
        label(d, x + 26, y + 74, gid, F13, INK)
        label(d, x + 26, y + 10, f'toy{art}', F13, GREY)
        x += 112
    y += 102
label(d, 30, y + 26, 'Total: 49 jocuri · 24 ilustrații active · reutilizare doar cu justificare semantică (ex. record = coroană peste tot)', F15, GREY, anchor='lm')
B.save(f'{OUT}/B-planșa-mapping-49-jocuri.png')

# ---------- C. ÎNAINTE | DUPĂ | REFERINȚĂ ----------
SCREENS = [
    ('Acasă', 'home'), ('Progres & Insigne', 'progres'), ('Hub Jocuri', 'hub-jocuri'),
    ('Hub Teste', 'hub-teste'), ('Rezultat', 'result'),
]
H = 620
rowh = H + 56
C = Image.new('RGB', (390 * 2 + 320 + 60, rowh * len(SCREENS) + 150), BG)
d = ImageDraw.Draw(C)
d.text((30, 28), 'Etapa 4 — Comparație per ecran: ÎNAINTE (3229b40) | DUPĂ (Etapa 4) | REFERINȚĂ DE STIL (toy0–7)', font=F24 if False else F22, fill=NAVY)
d.text((30, 66), 'mobil 390px, RO, light — aceleași poziții, aceleași funcții, identitate nouă', font=F15, fill=GREY)
y = 106
for title, key in SCREENS:
    label(d, 20 + 195, y + 22, title, F18, NAVY)
    try:
        b = Image.open(f'{MAT_IN}/{key}-390-ro-light.png').convert('RGB').crop((0, 0, 390, min(H, 844)))
    except Exception:
        b = Image.new('RGB', (390, H), (230, 230, 230))
    try:
        a = Image.open(f'{MAT_OUT}/{key}-390-ro-light.png').convert('RGB').crop((0, 0, 390, min(H, 844)))
    except Exception:
        a = Image.new('RGB', (390, H), (230, 230, 230))
    C.paste(b, (20, y + 40))
    C.paste(a, (430, y + 40))
    d.rounded_rectangle([840, y + 40, 1140, y + 40 + H], 16, fill=(255, 255, 255), outline=(222, 228, 240))
    rx = 862
    for t in (0, 3, 5, 7):
        C.paste(toy(t, 120), (rx, y + 80))
        label(d, rx + 60, y + 220, f'toy{t}', F13, GREY)
        rx += 0
        rx += 0
    # 2×2 grid of reference chips
    coords = [(862, y + 70), (992, y + 70), (862, y + 220), (992, y + 220)]
    C.paste(toy(0, 110), (862, y + 70)); C.paste(toy(3, 110), (992, y + 70))
    C.paste(toy(5, 110), (862, y + 210)); C.paste(toy(7, 110), (992, y + 210))
    label(d, 922, y + 350, 'contur navy gros, culori mate,', F13, GREY)
    label(d, 922, y + 368, 'fețe kawaii, fără sticker alb', F13, GREY)
    label(d, 20 + 195, y + H + 52, 'ÎNAINTE', F15, GREY)
    label(d, 430 + 195, y + H + 52, 'DUPĂ', F15, NAVY)
    label(d, 840 + 150, y + H + 52, 'REFERINȚĂ', F15, GREY)
    y += rowh
C.save(f'{OUT}/C-comparații-înainte-după-referință.png')

# ---------- D. Stări rezultat ----------
STATES = [
    ('Record', 'toy14', 'record.png', 'coroană — DOAR la record real'),
    ('Excelent', 'toy13', 'excelent.png', 'trofeu — 3 stele, fără record'),
    ('Deblocare', 'toy17', 'deblocare.png', 'cutie — insignă nouă'),
    ('Finalizat', 'toy15', 'finalizat.png', 'sărbătoare — 1–2 stele'),
    ('Modest', 'toy18', 'modest.png', 'încurajare — 0 stele'),
]
D = Image.new('RGB', (5 * 400 + 40, 720 + 160), BG)
d = ImageDraw.Draw(D)
d.text((30, 28), 'Etapa 4 — Cele 5 stări de rezultat, verificate SEPARAT pe aplicația reală', font=F28, fill=NAVY)
d.text((30, 70), 'prioritate: record > 3 stele > insignă nouă > 1–2 stele > 0 stele · scoruri/stele/mesaje/butoane neatinse', font=F15, fill=GREY)
x = 20
for name, art, f, desc in STATES:
    try:
        im = Image.open(f'{STARI}/{f}').convert('RGB').crop((0, 0, 390, 720))
    except Exception:
        im = Image.new('RGB', (390, 720), (230, 230, 230))
    D.paste(im, (x, 110))
    label(d, x + 195, 848, f'{name} = {art}', F18, NAVY)
    label(d, x + 195, 872, desc, F13, GREY)
    x += 400
D.save(f'{OUT}/D-stări-rezultat-5.png')

# ---------- E. Propunere Cursuri ----------
cover = Image.open('art-candidates/cover-cursuri-propus.png').convert('RGB')
cw = 1200
cover_r = cover.resize((cw, int(cover.height * cw / cover.width)), Image.LANCZOS)
E = Image.new('RGB', (cw + 60, cover_r.height + 640), BG)
d = ImageDraw.Draw(E)
d.text((30, 24), 'Etapa 4 — PROPUNERE copertă „Cursuri" (doar propunere — cover.jpg NU se schimbă)', font=F22, fill=NAVY)
E.paste(cover_r, (30, 70))
yb = cover_r.height + 90
d.text((30, yb), 'Comparație de continuitate cu HomeView și Teste (același limbaj vizual):', font=F18, fill=NAVY)
yb += 36
home = Image.open(f'{MAT_OUT}/home-390-ro-light.png').convert('RGB').crop((0, 0, 390, 560))
teste = Image.open(f'{MAT_OUT}/hub-teste-390-ro-light.png').convert('RGB').crop((0, 0, 390, 560))
cur = Image.open(f'{MAT_OUT}/hub-cursuri-390-ro-light.png').convert('RGB').crop((0, 0, 390, 560))
E.paste(home, (30, yb)); E.paste(teste, (440, yb)); E.paste(cur, (850, yb))
label(d, 225, yb + 582, 'HomeView (existent)', F15, GREY)
label(d, 635, yb + 582, 'Teste (Etapa 4)', F15, GREY)
label(d, 1045, yb + 582, 'Cursuri cu propunerea (previzualizare)', F15, NAVY)
yb2 = yb + 610
E2 = Image.new('RGB', (cw + 60, yb2 + 420), BG)
E2.paste(E, (0, 0))
d = ImageDraw.Draw(E2)
d.text((30, yb2), 'Comparație desktop (1440px):', font=F18, fill=NAVY)
for i, (key, nm) in enumerate([('home', 'Acasă'), ('hub-teste', 'Teste'), ('hub-cursuri', 'Cursuri (propus)')]):
    im = Image.open(f'{MAT_OUT}/{key}-1440-ro-light.png').convert('RGB').crop((0, 0, 1440, 330))
    im = im.resize((390, 90), Image.LANCZOS)
    E2.paste(im, (30 + i * 400, yb2 + 34))
    label(d, 225 + i * 400, yb2 + 142, nm, F13, GREY)
    im2 = Image.open(f'{MAT_OUT}/{key}-1440-ro-light.png').convert('RGB').crop((0, 0, 1440, 900))
    im2 = im2.resize((390, 244), Image.LANCZOS)
    E2.paste(im2, (30 + i * 400, yb2 + 160))
E2.save(f'{OUT}/E-propunere-cursuri.png')

# ---------- F. Coerență ----------
F = Image.new('RGB', (3 * 400 + 40, 2 * 760 + 180), BG)
d = ImageDraw.Draw(F)
d.text((30, 28), 'Etapa 4 — Coerența identității vizuale (toate ecranele, RO light, 390px)', font=F28, fill=NAVY)
screens6 = ['home', 'hub-jocuri', 'hub-teste', 'progres', 'result', 'hub-cursuri']
names6 = ['Acasă', 'Hub Jocuri', 'Hub Teste', 'Progres', 'Rezultat', 'Cursuri']
for i, (key, nm) in enumerate(zip(screens6, names6)):
    im = Image.open(f'{MAT_OUT}/{key}-390-ro-light.png').convert('RGB').crop((0, 0, 390, 740))
    cx = 20 + (i % 3) * 400
    cy = 90 + (i // 3) * 760
    F.paste(im, (cx, cy))
    label(d, cx + 195, cy + 752, nm, F18, NAVY)
F.save(f'{OUT}/F-coerență-identitate.png')
print('planșe:', os.listdir(OUT))
