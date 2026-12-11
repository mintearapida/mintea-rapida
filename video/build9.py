#!/usr/bin/env python3
# build9.py — video PREMIUM „teste de viteză de citire”: ilustrații originale generate +
# capturi REALE din aplicație, dialog pe 2 voci (naratoare voice-01 + copil voice-02),
# 124 BPM, melodie chiptune, zoompan, faststart, 9:16. Aspect-sigur pentru orice sursă.
import math, os, re, subprocess

FF = '/tmp/pyv/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2'
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
B = 60 / 124.0
FPS = 25

# (label, image, audio, caption, capsize, cxy, zoom_start, zoom_end, fx, fy, fadeout)
SECS = [
    ('hero',     'video/art_hero.png', 'video/s9_n1.mp3',
     'NOU: TESTE DE VITEZĂ DE CITIRE!', 50, (540, 360), 1.12, 1.20, 0.50, 0.52, 0.14),
    ('nivele',   'video/read-02-nivel.jpg', 'video/s9_k1.mp3',
     '6 NIVELE · 90 DE TEXTE', 62, (540, 1290), 1.16, 1.24, 0.50, 0.40, 0.12),
    ('artread',  'video/art_read.png', 'video/s9_n2.mp3',
     'CEASUL PORNEȘTE!', 64, (540, 1290), 1.14, 1.22, 0.50, 0.46, 0.12),
    ('intrebare','video/read-05-intrebare.jpg', 'video/s9_k2.mp3',
     '10 ÎNTREBĂRI DIN TEXT', 60, (540, 1290), 1.14, 1.22, 0.50, 0.36, 0.12),
    ('rezultat', 'video/read-07-rezultat.jpg', 'video/s9_n3.mp3',
     'VITEZA TA ÎN CUVINTE/MIN', 56, (540, 1290), 1.16, 1.24, 0.50, 0.38, 0.14),
    ('profil',   'video/qa14_profil.png', 'video/s9_k3.mp3',
     'VITEZA MEDIE + INSIGNE NOI', 54, (540, 1290), 1.14, 1.22, 0.50, 0.42, 0.14),
    ('provocare','video/art_close.png', 'video/s9_k4.mp3',
     'CREZI CĂ POȚI MAI REPEDE?', 56, (540, 1290), 1.18, 1.26, 0.50, 0.50, 0.12),
    ('close',    'video/art_close.png', 'video/s9_n5.mp3',
     'JOACĂ-TE PE MINTEA RAPIDĂ!', 56, (540, 330), 1.16, 1.08, 0.50, 0.46, 0.14),
]
MINB = {'hero': 11, 'nivele': 9, 'artread': 9, 'intrebare': 8, 'rezultat': 9, 'profil': 8, 'provocare': 9, 'close': 10}

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True).stderr

def dur_of(path):
    m = re.search(r'Duration: (\d+):(\d+):(\d+\.\d+)', run([FF, '-i', path]))
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))

plan = []
for label, img, aud, cap, csz, (cx, cy), zs, ze, fx, fy, fo in SECS:
    ad = dur_of(aud)
    need = max(MINB[label], math.ceil(ad / B))
    vd = round(need * B, 4)
    plan.append(dict(label=label, img=img, aud=aud, cap=cap, csz=csz, cx=cx, cy=cy,
                     zs=zs, ze=ze, fx=fx, fy=fy, fo=fo, vd=vd, ad=round(ad, 3)))
total = sum(p['vd'] for p in plan)
print('total', round(total, 2), 's /', len(plan), 'segments')

# melodie
bars = max(4, math.ceil(total / (4 * B)) + 1)
run(['node', '/tmp/melody6.mjs', str(bars)])
os.replace('video/melody.wav', 'video/melody9.wav')
print('melody bars', bars)

# segmente video
for i, p in enumerate(plan):
    capf = f'video/c9_{i}.txt'
    open(capf, 'w').write(p['cap'])
    nf = max(2, round(p['vd'] * FPS))
    zexpr = f"{p['zs']}+({p['ze']}-{p['zs']})*on/{nf - 1}"
    vf = (
        f"scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,"
        f"zoompan=z='{zexpr}':x='(iw-iw/zoom)*{p['fx']:.4f}':y='(ih-ih/zoom)*{p['fy']:.4f}':d=1:s=1080x1920:fps={FPS},"
        f"fade=t=in:st=0:d=0.10,fade=t=out:st={p['vd'] - p['fo']:.3f}:d={p['fo']},"
        f"drawtext=fontfile={FONT}:textfile={capf}:fontcolor=white:fontsize={p['csz']}:"
        f"x={p['cx']}-text_w/2:y={p['cy']}-text_h/2:"
        f"box=1:boxcolor=0x14213f@0.88:boxborderw=20:borderw=2:bordercolor=0x14213f"
    )
    out = f'video/v9seg_{i}.mp4'
    run([FF, '-y', '-loop', '1', '-framerate', str(FPS), '-t', f"{p['vd']:.4f}", '-i', p['img'],
         '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-an', out])
    if not os.path.exists(out):
        raise SystemExit('seg fail ' + p['label'])
    print('seg', i, p['label'], f"{p['vd']:.2f}s", p['cap'])

# audio VO per segment + concat
for i, p in enumerate(plan):
    run([FF, '-y', '-i', p['aud'], '-af', f"apad=whole_dur={p['vd']:.4f}", '-ar', '44100', '-ac', '2', f'video/a9seg_{i}.wav'])
with open('video/la9.txt', 'w') as f:
    for i in range(len(plan)):
        f.write(f"file 'a9seg_{i}.wav'\n")
run([FF, '-y', '-f', 'concat', '-safe', '0', '-i', 'video/la9.txt', '-c', 'copy', 'video/vo9.wav'])
with open('video/lv9.txt', 'w') as f:
    for i in range(len(plan)):
        f.write(f"file 'v9seg_{i}.mp4'\n")
run([FF, '-y', '-f', 'concat', '-safe', '0', '-i', 'video/lv9.txt', '-c', 'copy', 'video/v9cat.mp4'])

OUT = 'video/mintea-rapida-teste-citire-premium-916.mp4'
run([FF, '-y', '-i', 'video/v9cat.mp4', '-i', 'video/vo9.wav', '-i', 'video/melody9.wav',
     '-filter_complex', '[1:a]volume=1.0[vo];[2:a]volume=0.55[mel];[vo][mel]amix=inputs=2:duration=first:dropout_transition=3,alimiter=limit=0.95[aout]',
     '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
     '-movflags', '+faststart', '-shortest', OUT])
print('FINAL', OUT, round(dur_of(OUT), 2), 's')
