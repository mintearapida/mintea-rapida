#!/usr/bin/env python3
# build10.py — video TikTok DINAMIC „teste de viteză de citire”: montaj rapid (13 segmente),
# text cinetic (pop/slide/count-up/puls), SFX procedurale (whoosh/ding/tick/pop/hit),
# scroll fals în text, inimi care plutesc, artă de acțiune + capturi reale, 2 voci, 124 BPM.
import math, os, re, subprocess

FF = '/tmp/pyv/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2'
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
B = 60 / 124.0
FPS = 25

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True).stderr

def dur_of(path):
    m = re.search(r'Duration: (\d+):(\d+):(\d+\.\d+)', run([FF, '-i', path]))
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))

# ── SFX procedurale ──────────────────────────────────────────────
def synth():
    sfx = {
        'hit':    f"sine=f=68:d=0.30,afade=t=out:st=0.03:d=0.25,volume=0.9",
        'whoosh': f"anoisesrc=color=brown:d=0.45:a=0.7,lowpass=f=1600,afade=t=in:d=0.10,afade=t=out:st=0.16:d=0.28,volume=0.45",
        'ding':   f"sine=f=1174:d=0.55,volume=0.32",
        'tick':   f"sine=f=2400:d=0.035,afade=t=out:d=0.030,volume=0.35",
        'pop':    f"sine=f=520:d=0.10,afade=t=out:st=0.015:d=0.080,volume=0.5",
        'sil':    f"anullsrc=r=44100:cl=stereo:d=1.5",
    }
    for name, chain in sfx.items():
        out = f'video/s10_{name}.wav'
        if name == 'sil':
            run([FF, '-y', '-f', 'lavfi', '-i', chain, out])
        else:
            run([FF, '-y', '-f', 'lavfi', '-i', chain, '-ar', '44100', '-ac', '2', out])
    # ding mai bogat: al doilea armonic
    run([FF, '-y', '-f', 'lavfi', '-i', 'sine=f=1568:d=0.45,volume=0.22', '-ar', '44100', '-ac', '2', 'video/s10_ding2.wav'])
    run([FF, '-y', '-i', 'video/s10_ding.wav', '-i', 'video/s10_ding2.wav',
         '-filter_complex', '[0:a][1:a]amix=inputs=2:duration=first,afade=t=out:st=0.18:d=0.34[a]', '-map', '[a]', 'video/s10_dingx.wav'])
    os.replace('video/s10_dingx.wav', 'video/s10_ding.wav')

synth()

def esc(s):
    """virgulele din expresii trebuie escape-uite în filtergraph"""
    return s.replace(',', '\\,')

def dt(text, size, cy, cx=540, enable=None, slide=False, punch=False, box='0x14213f@0.88',
       color='white', alpha=None, x_expr=None, y_expr=None):
    p = [f"drawtext=fontfile={FONT}:text='{esc(text)}':fontcolor={color}:fontsize={size}"]
    if x_expr:
        p.append(f"x='{esc(x_expr)}'")
    elif slide:
        p.append(f"x='min({cx}-text_w/2\\,-420+1500*t)'")
    else:
        p.append(f"x={cx}-text_w/2")
    if y_expr:
        p.append(f"y='{esc(y_expr)}'")
    elif punch:
        p.append(f"y={cy}-text_h/2-40*(1-t/0.30)*(lt(t\\,0.30))")
    else:
        p.append(f"y={cy}-text_h/2")
    if enable:
        p.append(f"enable='{esc(enable)}'")
    if alpha:
        p.append(f"alpha='{esc(alpha)}'")
    if box:
        p.append(f"box=1:boxcolor={box}:boxborderw=20:borderw=2:bordercolor=0x14213f")
    return ':'.join(p)

# ── planul segmentelor ───────────────────────────────────────────
# (label, image, audio, minbeats, [drawtext extras], zoom, fx, fy, fadeout, scroll)
SECS = [
    ('hook',   'video/art_speed.png', 'video/s10_n1.mp3', 4, [
        dt('CÂT DE REPEDE', 88, 720, enable='between(t,0.08,2.4)', punch=True),
        dt('CITEȘTI?', 104, 920, enable='between(t,0.55,2.4)', punch=True),
    ], (1.22, 1.08), 0.5, 0.5, 0.10, False),
    ('flash',  'video/art_hero.png', 'video/s10_k1.mp3', 4, [
        dt('TEST NOU PE MINTEA RAPIDĂ!', 54, 380, enable='between(t,0.10,2.2)', slide=True),
    ], (1.30, 1.16), 0.5, 0.52, 0.10, False),
    ('nivele', 'video/read-02-nivel.jpg', 'video/s10_n2.mp3', 7, [
        dt('6 NIVELE', 84, 1130, enable='between(t,0.15,3.3)', punch=True),
        dt('90 DE TEXTE', 84, 1330, enable='between(t,0.85,3.3)', punch=True),
    ], (1.18, 1.24), 0.5, 0.40, 0.10, False),
    ('start',  'video/read-03-pregatire.jpg', 'video/s10_sil.wav', 3, [
        dt('3', 120, 900, enable='between(t,0.15,0.55)', punch=True),
        dt('2', 120, 900, enable='between(t,0.55,0.95)', punch=True),
        dt('1', 120, 900, enable='between(t,0.95,1.35)', punch=True),
        dt('START!', 96, 900, enable='between(t,1.35,1.6)', punch=True, box='0x1f9d55@0.92'),
    ], (1.20, 1.10), 0.5, 0.45, 0.08, False),
    ('citire', 'video/read-04-citire.jpg', 'video/s10_k2.mp3', 5, [
        dt('CEASUL PORNEȘTE!', 62, 1420, enable='between(t,0.10,2.5)', punch=True),
    ], (1.22, 1.22), 0.5, 0.5, 0.10, True),
    ('intreb', 'video/read-05-intrebare.jpg', 'video/s10_n3.mp3', 7, [
        dt('10 ÎNTREBĂRI DIN TEXT', 56, 1420, enable='between(t,0.10,3.3)', punch=True),
        dt('CORECT!', 76, 820, enable='between(t,0.75,3.3)', punch=True, box='0x1f9d55@0.92'),
    ], (1.16, 1.26), 0.5, 0.34, 0.10, False),
    ('feedbk', 'video/read-06-feedback.jpg', 'video/s10_sil.wav', 3, [
        dt('DOAR DIN TEXTUL CITIT', 58, 1420, enable='between(t,0.10,1.5)', punch=True),
    ], (1.18, 1.12), 0.5, 0.42, 0.08, False),
    ('rezult', 'video/read-07-rezultat.jpg', 'video/s10_k3.mp3', 5, [
        dt('24', 128, 820, enable='between(t,0.25,0.65)', punch=True, box='0x14213f@0.75'),
        dt('51', 128, 820, enable='between(t,0.65,1.05)', punch=True, box='0x14213f@0.75'),
        dt('89', 128, 820, enable='between(t,1.05,1.45)', punch=True, box='0x14213f@0.75'),
        dt('112', 128, 820, enable='between(t,1.45,1.80)', punch=True, box='0x14213f@0.75'),
        dt('131', 128, 820, enable='between(t,1.80,2.10)', punch=True, box='0x14213f@0.75'),
        dt('147', 136, 820, enable='between(t,2.10,2.7)', punch=True, box='0x1f9d55@0.92'),
        dt('CUVINTE/MIN', 64, 1050, enable='between(t,2.10,2.7)', punch=True),
    ], (1.16, 1.20), 0.5, 0.38, 0.12, False),
    ('profil', 'video/qa14_profil.png', 'video/s10_n4.mp3', 8, [
        dt('★', 96, 700, cx=320, enable='between(t,0.20,3.9)', punch=True, color='0xffc940', box=None),
        dt('★', 84, 620, cx=540, enable='between(t,0.55,3.9)', punch=True, color='0xffc940', box=None),
        dt('★', 96, 700, cx=760, enable='between(t,0.90,3.9)', punch=True, color='0xffc940', box=None),
        dt('INSIGNE NOI!', 62, 1330, enable='between(t,1.15,3.9)', punch=True),
    ], (1.15, 1.22), 0.5, 0.42, 0.12, False),
    ('provoc', 'video/art_close.png', 'video/s10_k4t.wav', 10, [
        dt('CREZI CĂ POȚI MAI REPEDE?', 58, 1180, enable='between(t,0.10,4.8)',
           y_expr='1180-text_h/2+10*sin(2*PI*2.2*t)'),
    ], (1.20, 1.12), 0.5, 0.50, 0.12, False),
    ('win',    'video/art_win.png', 'video/s10_n5.mp3', 4, [
        dt('TU POȚI!', 92, 900, enable='between(t,0.12,1.9)', punch=True, box='0x1f9d55@0.92'),
    ], (1.18, 1.10), 0.5, 0.5, 0.10, False),
    ('cta',    'video/art_hero.png', 'video/s10_k5.mp3', 5, [
        dt('JOACĂ-TE PE MINTEA RAPIDĂ!', 56, 330, enable='between(t,0.10,2.5)', punch=True),
        dt('♥', 84, 0, cx=180, enable='between(t,0.2,2.5)', color='0xff5a7a', box=None,
           y_expr='1750-330*t', alpha='min(1,t/0.25)*max(0,1-(t-1.6)/0.9)'),
        dt('♥', 64, 0, cx=380, enable='between(t,0.35,2.5)', color='0xff5a7a', box=None,
           y_expr='1850-300*t', alpha='min(1,t/0.25)*max(0,1-(t-1.7)/0.9)'),
        dt('♥', 92, 0, cx=560, enable='between(t,0.15,2.5)', color='0xff5a7a', box=None,
           y_expr='1800-360*t', alpha='min(1,t/0.25)*max(0,1-(t-1.5)/0.9)'),
        dt('♥', 64, 0, cx=740, enable='between(t,0.5,2.5)', color='0xff5a7a', box=None,
           y_expr='1880-290*t', alpha='min(1,t/0.25)*max(0,1-(t-1.8)/0.9)'),
        dt('♥', 76, 0, cx=920, enable='between(t,0.3,2.5)', color='0xff5a7a', box=None,
           y_expr='1770-345*t', alpha='min(1,t/0.25)*max(0,1-(t-1.6)/0.9)'),
    ], (1.14, 1.06), 0.5, 0.46, 0.12, False),
    ('loop',   'video/art_speed.png', 'video/s10_sil.wav', 3, [
        dt('CÂT DE REPEDE CITEȘTI?', 52, 1500, enable='between(t,0.06,1.5)', punch=True),
    ], (1.10, 1.18), 0.5, 0.5, 0.35, False),
]

plan = []
for label, img, aud, minb, extras, (zs, ze), fx, fy, fo, scroll in SECS:
    ad = dur_of(aud) if 'sil' not in aud else 0.4
    need = max(minb, math.ceil(ad / B))
    vd = round(need * B, 4)
    plan.append(dict(label=label, img=img, aud=aud, extras=extras, zs=zs, ze=ze, fx=fx, fy=fy,
                     fo=fo, scroll=scroll, vd=vd, ad=round(ad, 3)))
total = sum(p['vd'] for p in plan)
print('total', round(total, 2), 's /', len(plan), 'segmente')

bars = max(4, math.ceil(total / (4 * B)) + 1)
run(['node', '/tmp/melody6.mjs', str(bars)])
os.replace('video/melody.wav', 'video/melody10.wav')
print('melody bars', bars)

# ── segmente video ───────────────────────────────────────────────
seg_starts = []
acc = 0.0
for p in plan:
    seg_starts.append(round(acc, 3))
    acc += p['vd']

for i, p in enumerate(plan):
    nf = max(2, round(p['vd'] * FPS))
    punch = f"+if(lt(on\\,6)\\,0.10*(1-on/6)\\,0)"
    zexpr = f"{p['zs']}+({p['ze']}-{p['zs']})*on/{nf - 1}{punch}"
    if p['scroll']:
        yexpr = f"(ih-ih/zoom)*{p['fy']:.4f}+on*2.4"
    else:
        yexpr = f"(ih-ih/zoom)*{p['fy']:.4f}"
    vf = (
        f"scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,"
        f"zoompan=z='{zexpr}':x='(iw-iw/zoom)*{p['fx']:.4f}':y='{yexpr}':d=1:s=1080x1920:fps={FPS},"
        f"fade=t=in:st=0:d=0.02,fade=t=out:st={p['vd'] - p['fo']:.3f}:d={p['fo']}"
    )
    for e in p['extras']:
        vf += ',' + e
    out = f'video/v10seg_{i}.mp4'
    run([FF, '-y', '-loop', '1', '-framerate', str(FPS), '-t', f"{p['vd']:.4f}", '-i', p['img'],
         '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-an', out])
    if not os.path.exists(out):
        raise SystemExit('seg fail ' + p['label'])
    print('seg', i, p['label'], f"{p['vd']:.2f}s")

# ── VO concat (tempo ușor mărit) ─────────────────────────────────
for i, p in enumerate(plan):
    run([FF, '-y', '-i', p['aud'], '-af', f"atempo=1.04,apad=whole_dur={p['vd']:.4f}", '-ar', '44100', '-ac', '2', f'video/a10seg_{i}.wav'])
with open('video/la10.txt', 'w') as f:
    for i in range(len(plan)):
        f.write(f"file 'a10seg_{i}.wav'\n")
run([FF, '-y', '-f', 'concat', '-safe', '0', '-i', 'video/la10.txt', '-c', 'copy', 'video/vo10.wav'])

# ── pista SFX: plasamente pe timeline ─────────────────────────────
places = []  # (file, t)
places.append(('video/s10_hit.wav', 0.0))
for i, st in enumerate(seg_starts):
    if i > 0:
        places.append(('video/s10_whoosh.wav', st))
s4 = seg_starts[4]
for k in range(6):
    places.append(('video/s10_tick.wav', s4 + 0.30 + 0.35 * k))
places.append(('video/s10_ding.wav', seg_starts[5] + 0.55))
places.append(('video/s10_ding.wav', seg_starts[7] + 2.10))
places.append(('video/s10_pop.wav', seg_starts[0] + 0.10))
places.append(('video/s10_pop.wav', seg_starts[0] + 0.55))
places.append(('video/s10_pop.wav', seg_starts[2] + 0.15))
places.append(('video/s10_pop.wav', seg_starts[2] + 0.85))
places.append(('video/s10_pop.wav', seg_starts[8] + 0.20))
places.append(('video/s10_pop.wav', seg_starts[10] + 0.12))
places.append(('video/s10_pop.wav', seg_starts[11] + 0.15))

inputs, fc = [], []
for j, (f_, t_) in enumerate(places):
    inputs += ['-i', f_]
    ms = int(t_ * 1000)
    fc.append(f"[{j}:a]adelay={ms}|{ms}[s{j}]")
fc.append(''.join(f'[s{j}]' for j in range(len(places))) + f'amix=inputs={len(places)}:normalize=0[sfx]')
run([FF, '-y', *inputs, '-filter_complex', ';'.join(fc), '-map', '[sfx]', '-ar', '44100', '-ac', '2', 'video/sfx10.wav'])

with open('video/lv10.txt', 'w') as f:
    for i in range(len(plan)):
        f.write(f"file 'v10seg_{i}.mp4'\n")
run([FF, '-y', '-f', 'concat', '-safe', '0', '-i', 'video/lv10.txt', '-c', 'copy', 'video/v10cat.mp4'])

OUT = 'video/mintea-rapida-teste-citire-dinamic-916.mp4'
run([FF, '-y', '-i', 'video/v10cat.mp4', '-i', 'video/vo10.wav', '-i', 'video/melody10.wav', '-i', 'video/sfx10.wav',
     '-filter_complex', '[1:a]volume=1.0[vo];[2:a]volume=0.42[mel];[3:a]volume=0.34[sfx];'
     '[vo][mel][sfx]amix=inputs=3:duration=first:dropout_transition=3,alimiter=limit=0.95[aout]',
     '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
     '-movflags', '+faststart', '-shortest', OUT])
print('FINAL', OUT, round(dur_of(OUT), 2), 's')
