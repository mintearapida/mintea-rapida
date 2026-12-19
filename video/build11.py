#!/usr/bin/env python3
# build11.py — video TikTok ANIMAT „teste de viteză de citire”.
# Față de build10 (text cinetic peste poze statice): particule continue care cad,
# dungi de viteză în buclă, stele în orbită, explozie radială, scanare de evidențiere,
# blitz la fiecare tăietură, micro-tremur de cameră pe toată durata, SFX mai bogat.
import math, os, re, subprocess

FF = '/tmp/pyv/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2'
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
B = 60 / 124.0
FPS = 25

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    return r.stderr

def run_ok(cmd, label=''):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f'fail {label}\n{r.stderr[-1200:]}')
    return r.stderr

def dur_of(path):
    m = re.search(r'Duration: (\d+):(\d+):(\d+\.\d+)', run([FF, '-i', path]))
    if not m:
        raise SystemExit('durata lipsă: ' + path)
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))

def E(s):
    """virgulele din expresii trebuie escape-uite în filtergraph"""
    return s.replace(',', '\\,')

# ── SFX procedurale (build10 + mai multe plasamente) ──────────────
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
    run([FF, '-y', '-f', 'lavfi', '-i', 'sine=f=1568:d=0.45,volume=0.22', '-ar', '44100', '-ac', '2', 'video/s10_ding2.wav'])
    run([FF, '-y', '-i', 'video/s10_ding.wav', '-i', 'video/s10_ding2.wav',
         '-filter_complex', '[0:a][1:a]amix=inputs=2:duration=first,afade=t=out:st=0.18:d=0.34[a]', '-map', '[a]', 'video/s10_dingx.wav'])
    os.replace('video/s10_dingx.wav', 'video/s10_ding.wav')

synth()

# ── drawtext helpers ──────────────────────────────────────────────
def dt(text, size, cy, cx=540, enable=None, slide=False, punch=False, box='0x14213f@0.88',
       color='white', alpha=None, x_expr=None, y_expr=None):
    p = [f"drawtext=fontfile={FONT}:text='{E(text)}':fontcolor={color}:fontsize={size}"]
    if x_expr:
        p.append(f"x='{E(x_expr)}'")
    elif slide:
        p.append(f"x='min({cx}-text_w/2\\,-420+1500*t)'")
    else:
        p.append(f"x={cx}-text_w/2")
    if y_expr:
        p.append(f"y='{E(y_expr)}'")
    elif punch:
        p.append(f"y={cy}-text_h/2-40*(1-t/0.30)*(lt(t\\,0.30))")
    else:
        p.append(f"y={cy}-text_h/2")
    if enable:
        p.append(f"enable='{E(enable)}'")
    if alpha:
        p.append(f"alpha='{E(alpha)}'")
    if box:
        p.append(f"box=1:boxcolor={box}:boxborderw=20:borderw=2:bordercolor=0x14213f")
    return ':'.join(p)

def pt(glyph, size, color, x_expr, y_expr, enable=None, alpha=None):
    """particulă / simbol mobil (fără cutie)"""
    return dt(glyph, size, 0, enable=enable, color=color, box=None, alpha=alpha,
              x_expr=x_expr, y_expr=y_expr)

def fall(glyph, size, color, x, off, speed=240, sway=36, enable=None, alpha='0.85'):
    """particulă care cade continuu, cu legănat"""
    return pt(glyph, size, color,
              f"{x}+{sway}*sin(0.9*t+{off/300:.2f})",
              f"mod({speed}*t+{off},2400)-260",
              enable=enable, alpha=alpha)

def orbit(glyph, size, color, cx, cy, r, phase, speed=0.22, enable=None, alpha='0.95'):
    """simbol care se învârte în cerc"""
    return pt(glyph, size, color,
              f"{cx}+{r}*cos(2*PI*{speed}*t+{phase})",
              f"{cy}+{r}*sin(2*PI*{speed}*t+{phase})",
              enable=enable, alpha=alpha)

def streak(y, off=0, speed=2800, length=7, alpha=0.26, size=22):
    """dungă de viteză care traversează ecranul în buclă"""
    return pt('▬' * length, size, 'white',
              f"-400+mod({speed}*t+{off},3200)",
              str(y), alpha=str(alpha))

def flash(color='white@0.55', t0=0.0, t1=0.07):
    return f"drawbox=x=0:y=0:w=1080:h=1920:color={color}:t=fill:enable='between(t\\,{t0}\\,{t1})'"

def burst(cx, cy, n=8, r0=40, speed=380, size=34, enable='between(t,0,1.2)', color='0xffd34d'):
    """explozie radială de stele"""
    out = []
    for k in range(n):
        th = 2 * math.pi * k / n
        out.append(pt('✦', size, color,
                      f"{cx}+{r0}*cos({th:.3f})+{speed}*cos({th:.3f})*t",
                      f"{cy}+{r0}*sin({th:.3f})+{speed}*sin({th:.3f})*t",
                      enable=enable, alpha='max(0.25,1-t/1.2)'))
    return out

# ── planul segmentelor ────────────────────────────────────────────
# (label, image, audio, minbeats, extras, (zs,ze), fx, fy, fadeout, scroll, wobble)
SECS = [
    ('hook',   'video/art_shock.png', 'video/s10_n1.mp3', 4, [
        flash(),
        dt('CÂT DE REPEDE', 92, 720, enable='between(t,0.08,2.4)', punch=True),
        dt('CITEȘTI?', 112, 920, enable='between(t,0.55,2.4)', punch=True),
        streak(300, 0), streak(760, 1300), streak(1480, 2400), streak(1720, 700),
        orbit('✦', 52, '0xffd34d', 180, 420, 120, 0.0, 0.30, enable='between(t,0.3,2.4)'),
        orbit('✦', 40, '0xffd34d', 900, 480, 150, 2.1, 0.26, enable='between(t,0.3,2.4)'),
        orbit('✦', 30, '0xffd34d', 260, 1500, 130, 4.0, 0.34, enable='between(t,0.3,2.4)'),
    ], (1.22, 1.10), 0.5, 0.5, 0.10, False, True),
    ('flash',  'video/art_speed.png', 'video/s10_k1.mp3', 4, [
        flash(),
        dt('TEST NOU PE MINTEA RAPIDĂ!', 56, 380, enable='between(t,0.10,2.2)', slide=True),
        dt('HAI SĂ AFLĂM!', 66, 620, enable='between(t,0.75,2.2)', punch=True, box='0x1f9d55@0.92'),
        streak(200, 400), streak(1650, 1900),
        fall('✦', 34, '0xffd34d', 220, 100), fall('✦', 26, '0xffd34d', 820, 800),
        fall('✦', 30, '0xffd34d', 520, 1500),
    ], (1.30, 1.16), 0.5, 0.52, 0.10, False, True),
    ('nivele', 'video/read-02-nivel.jpg', 'video/s10_n2.mp3', 8, [
        flash(),
        dt('6 NIVELE', 88, 1130, enable='between(t,0.15,3.3)', punch=True),
        dt('90 DE TEXTE', 88, 1330, enable='between(t,0.85,3.3)', punch=True),
        dt('1', 54, 430, cx=170, enable='between(t,0.35,3.3)', punch=True, box='0x1f9d55@0.9'),
        dt('2', 54, 430, cx=380, enable='between(t,0.55,3.3)', punch=True, box='0x2b7cd3@0.9'),
        dt('3', 54, 900, cx=170, enable='between(t,0.75,3.3)', punch=True, box='0xe8a13c@0.9'),
        dt('4', 54, 900, cx=380, enable='between(t,0.95,3.3)', punch=True, box='0x8b5cf6@0.9'),
        dt('5', 54, 1010, cx=170, enable='between(t,1.15,3.3)', punch=True, box='0xef6c4c@0.9'),
        dt('6', 54, 1010, cx=380, enable='between(t,1.35,3.3)', punch=True, box='0x14213f@0.9'),
        streak(1780, 2200),
    ], (1.18, 1.24), 0.5, 0.40, 0.10, False, True),
    ('start',  'video/read-03-pregatire.jpg', 'video/s10_sil.wav', 3, [
        flash(),
        dt('3', 130, 900, enable='between(t,0.15,0.55)', punch=True),
        dt('2', 150, 900, enable='between(t,0.55,0.95)', punch=True),
        dt('1', 170, 900, enable='between(t,0.95,1.35)', punch=True),
        flash('0x1f9d55@0.45', 1.35, 1.50),
        dt('START!', 110, 900, enable='between(t,1.35,1.62)', punch=True, box='0x1f9d55@0.92'),
    ] + burst(540, 900, 8, 60, 420, 38, enable='between(t,1.35,1.62)', color='0xffd34d'),
      (1.20, 1.10), 0.5, 0.45, 0.08, False, True),
    ('citire', 'video/read-04-citire.jpg', 'video/s10_k2.mp3', 5, [
        flash(),
        f"drawbox=x=70:y='120+1500*t':w=940:h=250:color=0xffe066@0.20:t=fill:enable='between(t\\,0.2\\,2.2)'",
        dt('CEASUL PORNEȘTE!', 64, 1420, enable='between(t,0.10,2.5)', punch=True),
        streak(120, 900),
    ], (1.22, 1.22), 0.5, 0.5, 0.10, True, True),
    ('intreb', 'video/read-05-intrebare.jpg', 'video/s10_n3.mp3', 7, [
        flash(),
        dt('10 ÎNTREBĂRI DIN TEXT', 58, 1420, enable='between(t,0.10,3.3)', punch=True),
        flash('0x1f9d55@0.35', 0.75, 0.95),
        dt('CORECT!', 80, 820, enable='between(t,0.75,3.3)', punch=True, box='0x1f9d55@0.92'),
        orbit('★', 44, '0xffd34d', 300, 620, 110, 0.5, 0.30, enable='between(t,0.75,3.3)'),
        orbit('★', 36, '0xffd34d', 800, 640, 130, 2.6, 0.28, enable='between(t,0.75,3.3)'),
    ], (1.16, 1.26), 0.5, 0.34, 0.10, False, True),
    ('feedbk', 'video/read-06-feedback.jpg', 'video/s10_sil.wav', 3, [
        flash(),
        dt('DOAR DIN TEXTUL CITIT', 60, 1420, enable='between(t,0.10,1.5)', punch=True),
        dt('●', 48, 1560, cx=460, enable='between(t,0.25,1.5)', punch=True, color='0x1f9d55', box=None),
        dt('●', 48, 1560, cx=545, enable='between(t,0.45,1.5)', punch=True, color='0x1f9d55', box=None),
        dt('●', 48, 1560, cx=630, enable='between(t,0.65,1.5)', punch=True, color='0x1f9d55', box=None),
        streak(300, 1700),
    ], (1.18, 1.12), 0.5, 0.42, 0.08, False, True),
    ('rezult', 'video/read-07-rezultat.jpg', 'video/s10_k3.mp3', 5, [
        flash(),
        dt('24', 128, 820, enable='between(t,0.25,0.65)', punch=True, box='0x14213f@0.75'),
        dt('51', 128, 820, enable='between(t,0.65,1.05)', punch=True, box='0x14213f@0.75'),
        dt('89', 128, 820, enable='between(t,1.05,1.45)', punch=True, box='0x14213f@0.75'),
        dt('112', 128, 820, enable='between(t,1.45,1.80)', punch=True, box='0x14213f@0.75'),
        dt('131', 128, 820, enable='between(t,1.80,2.10)', punch=True, box='0x14213f@0.75'),
        flash('white@0.5', 2.10, 2.22),
        dt('147', 136, 820, enable='between(t,2.10,2.7)', punch=True, box='0x1f9d55@0.92'),
        dt('CUVINTE/MIN', 64, 1050, enable='between(t,2.10,2.7)', punch=True),
        fall('✦', 36, '0xffd34d', 160, 200), fall('✦', 30, '0xffd34d', 380, 900),
        fall('✦', 42, '0xffd34d', 620, 1400), fall('✦', 28, '0xffd34d', 840, 500),
        fall('✦', 34, '0xffd34d', 960, 1900), fall('✦', 26, '0xffd34d', 700, 2200),
    ], (1.16, 1.20), 0.5, 0.38, 0.12, False, True),
    ('profil', 'video/qa14_profil.png', 'video/s10_n4.mp3', 9, [
        flash(),
        dt('★', 96, 700, cx=320, enable='between(t,0.20,3.9)', punch=True, color='0xffc940', box=None,
           y_expr='700-text_h/2+12*sin(2*PI*1.6*t)'),
        dt('★', 84, 620, cx=540, enable='between(t,0.55,3.9)', punch=True, color='0xffc940', box=None,
           y_expr='620-text_h/2+12*sin(2*PI*1.6*t+2)'),
        dt('★', 96, 700, cx=760, enable='between(t,0.90,3.9)', punch=True, color='0xffc940', box=None,
           y_expr='700-text_h/2+12*sin(2*PI*1.6*t+4)'),
        dt('INSIGNE NOI!', 64, 1330, enable='between(t,1.15,3.9)', punch=True),
        orbit('✦', 34, '0xffd34d', 200, 1150, 120, 1.0, 0.30, enable='between(t,1.15,3.9)'),
        orbit('✦', 30, '0xffd34d', 880, 1150, 140, 3.1, 0.27, enable='between(t,1.15,3.9)'),
        streak(1760, 2600),
    ], (1.15, 1.22), 0.5, 0.42, 0.12, False, True),
    ('provoc', 'video/art_close.png', 'video/s10_k4t.wav', 8, [
        flash(),
        dt('CREZI CĂ POȚI MAI REPEDE?', 60, 1180, enable='between(t,0.10,4.2)',
           y_expr='1180-text_h/2+12*sin(2*PI*2.2*t)'),
        orbit('♥', 46, '0xff5a7a', 220, 520, 130, 0.0, 0.24, enable='between(t,0.10,4.2)'),
        orbit('♥', 38, '0xff5a7a', 860, 560, 150, 3.14, 0.21, enable='between(t,0.10,4.2)'),
        fall('✦', 30, '0xffd34d', 300, 300), fall('✦', 26, '0xffd34d', 760, 1200),
        streak(240, 300), streak(1560, 1600),
    ], (1.20, 1.12), 0.5, 0.50, 0.12, False, True),
    ('win',    'video/art_win.png', 'video/s10_n5.mp3', 4, [
        flash(),
        dt('TU POȚI!', 96, 900, enable='between(t,0.12,1.9)', punch=True, box='0x1f9d55@0.92'),
    ] + burst(540, 900, 10, 80, 460, 36, enable='between(t,0.12,1.6)', color='0xffd34d')
      + burst(540, 900, 6, 60, 300, 30, enable='between(t,0.6,1.9)', color='0xff8fa3')
      + [fall('✦', 30, '0xffd34d', 180, 400), fall('✦', 26, '0xffd34d', 900, 1100)],
      (1.18, 1.10), 0.5, 0.5, 0.10, False, True),
    ('cta',    'video/art_hero.png', 'video/s10_k5.mp3', 5, [
        flash(),
        dt('JOACĂ-TE PE MINTEA RAPIDĂ!', 58, 330, enable='between(t,0.10,2.5)', punch=True),
        dt('♥', 84, 0, cx=180, enable='between(t,0.2,2.5)', color='0xff5a7a', box=None,
           y_expr='1750-330*t+18*sin(2*PI*1.2*t)', alpha='min(1,t/0.25)*max(0,1-(t-1.6)/0.9)'),
        dt('♥', 64, 0, cx=380, enable='between(t,0.35,2.5)', color='0xff5a7a', box=None,
           y_expr='1850-300*t+18*sin(2*PI*1.1*t+1)', alpha='min(1,t/0.25)*max(0,1-(t-1.7)/0.9)'),
        dt('♥', 92, 0, cx=560, enable='between(t,0.15,2.5)', color='0xff5a7a', box=None,
           y_expr='1800-360*t+18*sin(2*PI*1.3*t+2)', alpha='min(1,t/0.25)*max(0,1-(t-1.5)/0.9)'),
        dt('♥', 64, 0, cx=740, enable='between(t,0.5,2.5)', color='0xff5a7a', box=None,
           y_expr='1880-290*t+18*sin(2*PI*1.15*t+3)', alpha='min(1,t/0.25)*max(0,1-(t-1.8)/0.9)'),
        dt('♥', 76, 0, cx=920, enable='between(t,0.3,2.5)', color='0xff5a7a', box=None,
           y_expr='1770-345*t+18*sin(2*PI*1.25*t+4)', alpha='min(1,t/0.25)*max(0,1-(t-1.6)/0.9)'),
        fall('✦', 28, '0xffd34d', 300, 600), fall('✦', 24, '0xffd34d', 800, 1500),
    ], (1.14, 1.06), 0.5, 0.46, 0.12, False, True),
    ('loop',   'video/art_shock.png', 'video/s10_sil.wav', 3, [
        flash(),
        dt('CÂT DE REPEDE CITEȘTI?', 54, 1500, enable='between(t,0.06,1.5)', punch=True),
        streak(600, 2100), streak(1300, 500),
    ], (1.10, 1.18), 0.5, 0.5, 0.35, False, True),
]

plan = []
for label, img, aud, minb, extras, (zs, ze), fx, fy, fo, scroll, wobble in SECS:
    ad = dur_of(aud) if 'sil' not in aud else 0.4
    need = max(minb, math.ceil(ad / B))
    vd = round(need * B, 4)
    plan.append(dict(label=label, img=img, aud=aud, extras=extras, zs=zs, ze=ze, fx=fx, fy=fy,
                     fo=fo, scroll=scroll, wobble=wobble, vd=vd, ad=round(ad, 3)))
total = sum(p['vd'] for p in plan)
print('total', round(total, 2), 's /', len(plan), 'segmente')

bars = max(4, math.ceil(total / (4 * B)) + 1)
run(['node', '/tmp/melody6.mjs', str(bars)])
os.replace('video/melody.wav', 'video/melody11.wav')
print('melody bars', bars)

# ── segmente video ────────────────────────────────────────────────
seg_starts = []
acc = 0.0
for p in plan:
    seg_starts.append(round(acc, 3))
    acc += p['vd']

for i, p in enumerate(plan):
    nf = max(2, round(p['vd'] * FPS))
    punch = "+if(lt(on,6),0.14*(1-on/6),0)"
    zexpr = f"{p['zs']}+({p['ze']}-{p['zs']})*on/{nf - 1}{punch}"
    jitx = "+6*sin(on*0.8)" if p['wobble'] else ""
    jity = "+6*cos(on*0.7)" if p['wobble'] else ""
    xexpr = f"(iw-iw/zoom)*{p['fx']:.4f}{jitx}"
    if p['scroll']:
        yexpr = f"(ih-ih/zoom)*{p['fy']:.4f}+on*2.4{jity}"
    else:
        yexpr = f"(ih-ih/zoom)*{p['fy']:.4f}{jity}"
    vf = (
        f"scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,"
        f"zoompan=z='{E(zexpr)}':x='{E(xexpr)}':y='{E(yexpr)}':d=1:s=1080x1920:fps={FPS},"
        f"fade=t=in:st=0:d=0.02,fade=t=out:st={p['vd'] - p['fo']:.3f}:d={p['fo']}"
    )
    for e in p['extras']:
        vf += ',' + e
    out = f'video/v11seg_{i}.mp4'
    run_ok([FF, '-y', '-loop', '1', '-framerate', str(FPS), '-t', f"{p['vd']:.4f}", '-i', p['img'],
            '-vf', vf, '-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-pix_fmt', 'yuv420p', '-an', out],
           p['label'])
    if not os.path.exists(out) or os.path.getsize(out) == 0:
        raise SystemExit('seg fail ' + p['label'])
    print('seg', i, p['label'], f"{p['vd']:.2f}s")

# ── VO concat (tempo ușor mărit) ─────────────────────────────────
for i, p in enumerate(plan):
    run([FF, '-y', '-i', p['aud'], '-af', f"atempo=1.04,apad=whole_dur={p['vd']:.4f}", '-ar', '44100', '-ac', '2', f'video/a11seg_{i}.wav'])
with open('video/la11.txt', 'w') as f:
    for i in range(len(plan)):
        f.write(f"file 'a11seg_{i}.wav'\n")
run([FF, '-y', '-f', 'concat', '-safe', '0', '-i', 'video/la11.txt', '-c', 'copy', 'video/vo11.wav'])

# ── pista SFX: plasamente pe timeline ─────────────────────────────
places = [('video/s10_hit.wav', 0.0)]
for i, st in enumerate(seg_starts):
    if i > 0:
        places.append(('video/s10_whoosh.wav', st))
s4 = seg_starts[4]
for k in range(8):
    places.append(('video/s10_tick.wav', s4 + 0.25 + 0.28 * k))
places.append(('video/s10_ding.wav', seg_starts[5] + 0.75))
places.append(('video/s10_ding.wav', seg_starts[7] + 2.10))
places.append(('video/s10_ding.wav', seg_starts[3] + 1.35))
pops = [(0, 0.08), (0, 0.55), (1, 0.10), (1, 0.75), (2, 0.15), (2, 0.85),
        (3, 0.15), (3, 0.55), (3, 0.95), (3, 1.35), (5, 0.10), (5, 0.75),
        (6, 0.10), (7, 2.10), (8, 0.20), (8, 0.55), (8, 0.90), (8, 1.15),
        (10, 0.12), (11, 0.15), (12, 0.06)]
for si, t in pops:
    places.append(('video/s10_pop.wav', seg_starts[si] + t))

inputs, fc = [], []
for j, (f_, t_) in enumerate(places):
    inputs += ['-i', f_]
    ms = int(t_ * 1000)
    fc.append(f"[{j}:a]adelay={ms}|{ms}[s{j}]")
fc.append(''.join(f'[s{j}]' for j in range(len(places))) + f'amix=inputs={len(places)}:normalize=0[sfx]')
run([FF, '-y', *inputs, '-filter_complex', ';'.join(fc), '-map', '[sfx]', '-ar', '44100', '-ac', '2', 'video/sfx11.wav'])

with open('video/lv11.txt', 'w') as f:
    for i in range(len(plan)):
        f.write(f"file 'v11seg_{i}.mp4'\n")
run([FF, '-y', '-f', 'concat', '-safe', '0', '-i', 'video/lv11.txt', '-c', 'copy', 'video/v11cat.mp4'])

OUT = 'video/mintea-rapida-teste-citire-ANIMAT-916.mp4'
run_ok([FF, '-y', '-i', 'video/v11cat.mp4', '-i', 'video/vo11.wav', '-i', 'video/melody11.wav', '-i', 'video/sfx11.wav',
        '-filter_complex', '[1:a]volume=1.0[vo];[2:a]volume=0.40[mel];[3:a]volume=0.36[sfx];'
        '[vo][mel][sfx]amix=inputs=3:duration=first:dropout_transition=3,alimiter=limit=0.95[aout]',
        '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
        '-movflags', '+faststart', '-shortest', OUT], 'final')
print('FINAL', OUT, round(dur_of(OUT), 2), 's')
print('seg_starts', seg_starts)
