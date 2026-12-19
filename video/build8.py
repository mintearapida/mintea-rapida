#!/usr/bin/env python3
# build8.py — video TikTok „Nou: teste de viteză de citire” — capturi REALE din fluxul
# testului, voce pe fiecare beat, 124 BPM, melodie chiptune, zoompan, faststart, 9:16.
import math, os, re, subprocess

FF = '/tmp/pyv/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2'
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
B = 60 / 124.0
FPS = 25

# (label, image, audio, caption, capsize, cxy, zoom_start, zoom_end, fx, fy, fadeout)
SECS = [
    ('intro',    'video/read-01-home.jpg', 'video/s8_intro.mp3',
     'NOU: TESTE DE VITEZĂ DE CITIRE!', 52, (540, 1290), 1.12, 1.20, 0.50, 0.40, 0.12),
    ('nivele',   'video/read-02-nivel.jpg', 'video/s8_nivele.mp3',
     '6 NIVELE · 90 DE TEXTE', 62, (540, 1290), 1.16, 1.24, 0.50, 0.40, 0.10),
    ('citire',   'video/read-04-citire.jpg', 'video/s8_citire.mp3',
     'CEASUL PORNEȘTE!', 66, (540, 1290), 1.16, 1.26, 0.50, 0.36, 0.10),
    ('intrebari','video/read-05-intrebare.jpg', 'video/s8_intrebari.mp3',
     '10 ÎNTREBĂRI DIN TEXT', 60, (540, 1290), 1.14, 1.22, 0.50, 0.36, 0.10),
    ('rezultat', 'video/read-07-rezultat.jpg', 'video/s8_rezultat.mp3',
     'VITEZA TA ÎN CUVINTE/MIN', 56, (540, 1290), 1.16, 1.24, 0.50, 0.38, 0.12),
    ('profil',   'video/qa14_profil.png', 'video/s8_profil.mp3',
     'VITEZA MEDIE + INSIGNE NOI', 54, (540, 1290), 1.14, 1.22, 0.50, 0.42, 0.12),
    ('close',    'video/scene5_closing.jpg', 'video/s8_close.mp3',
     'JOACĂ-TE PE MINTEA RAPIDĂ!', 58, (540, 330), 1.18, 1.10, 0.50, 0.42, 0.12),
]
MINB = {'intro': 10, 'nivele': 8, 'citire': 8, 'intrebari': 8, 'rezultat': 9, 'profil': 9, 'close': 9}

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
os.replace('video/melody.wav', 'video/melody8.wav')
print('melody bars', bars)

# segmente video
for i, p in enumerate(plan):
    capf = f'video/c8_{i}.txt'
    open(capf, 'w').write(p['cap'])
    nf = max(2, round(p['vd'] * FPS))
    zexpr = f"{p['zs']}+({p['ze']}-{p['zs']})*on/{nf - 1}"
    vf = (
        f"scale=2160:3840,"
        f"zoompan=z='{zexpr}':x='(iw-iw/zoom)*{p['fx']:.4f}':y='(ih-ih/zoom)*{p['fy']:.4f}':d=1:s=1080x1920:fps={FPS},"
        f"fade=t=in:st=0:d=0.08,fade=t=out:st={p['vd'] - p['fo']:.3f}:d={p['fo']},"
        f"drawtext=fontfile={FONT}:textfile={capf}:fontcolor=white:fontsize={p['csz']}:"
        f"x={p['cx']}-text_w/2:y={p['cy']}-text_h/2:"
        f"box=1:boxcolor=0x14213f@0.88:boxborderw=20:borderw=2:bordercolor=0x14213f"
    )
    out = f'video/v8seg_{i}.mp4'
    run([FF, '-y', '-loop', '1', '-framerate', str(FPS), '-t', f"{p['vd']:.4f}", '-i', p['img'],
         '-vf', vf, '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-an', out])
    if not os.path.exists(out):
        raise SystemExit('seg fail ' + p['label'])
    print('seg', i, p['label'], f"{p['vd']:.2f}s", p['cap'])

# audio VO per segment + concat
for i, p in enumerate(plan):
    run([FF, '-y', '-i', p['aud'], '-af', f"apad=whole_dur={p['vd']:.4f}", '-ar', '44100', '-ac', '2', f'video/a8seg_{i}.wav'])
with open('video/la8.txt', 'w') as f:
    for i in range(len(plan)):
        f.write(f"file 'a8seg_{i}.wav'\n")
run([FF, '-y', '-f', 'concat', '-safe', '0', '-i', 'video/la8.txt', '-c', 'copy', 'video/vo8.wav'])
with open('video/lv8.txt', 'w') as f:
    for i in range(len(plan)):
        f.write(f"file 'v8seg_{i}.mp4'\n")
run([FF, '-y', '-f', 'concat', '-safe', '0', '-i', 'video/lv8.txt', '-c', 'copy', 'video/v8cat.mp4'])

OUT = 'video/mintea-rapida-teste-citire-916.mp4'
run([FF, '-y', '-i', 'video/v8cat.mp4', '-i', 'video/vo8.wav', '-i', 'video/melody8.wav',
     '-filter_complex', '[1:a]volume=1.0[vo];[2:a]volume=0.60[mel];[vo][mel]amix=inputs=2:duration=first:dropout_transition=3,alimiter=limit=0.95[aout]',
     '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
     '-movflags', '+faststart', '-shortest', OUT])
print('FINAL', OUT, round(dur_of(OUT), 2), 's')
