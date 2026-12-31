# الصوت متاع النسخة 5 («المحادثة»)، كله مصنوع بالكود (بلا حقوق لحد).
# «قبل»: ما فيش موسيقى، بس أصوات الرسايل والساعة وتوتر خفيف ← الـrewind: صوت شريط يرجع لورا
# ← «بعد»: الإيقاع يبدا (120 BPM) والرسايل تمشي بسرعة ← الشعار: ضربة باص ← النهاية.
# نشغلوه بعد render.mjs:  python3 mix.py
# يطلّع:
#   build/hybara-promo-full.mp4 و build/hybara-promo-sfx-only-full.mp4  ← الجودة الكاملة (حوالي 60MB)، للنشر
#   hybara-promo.mp4 و hybara-promo-sfx-only.mp4  ← نسخ خفاف (حوالي 4MB) اللي نحطوهم في الريبو
# sfx-only = بلا إيقاع، لو نبوا نحطوا موسيقى من مكتبة المنصة (نختاروا وحدة 120 BPM)
import subprocess, wave, pathlib
import numpy as np

here = pathlib.Path(__file__).parent
SR = 48000; DUR = 19; N = int(DUR * SR)
rng = np.random.default_rng(5)  # بذرة ثابتة


def env(n, a, d):
    t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / d)

def band(n, lo, hi):
    spec = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    spec[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(spec, n); return y / (np.abs(y).max() + 1e-9)

def tone(n, f):
    return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, n)) / SR)

# ---- أصوات المحادثة ----
def recv():   # رسالة جاية: نقرتين صغار طالعين
    n = int(.16 * SR); t = np.arange(n) / SR
    a = tone(n, 880) * env(n, .002, .03); b = np.zeros(n); i = int(.06 * SR); b[i:] = tone(n - i, 1320) * env(n - i, .002, .04)
    return a + b

def send():   # رسالة طالعة: «ووب» خفيف
    n = int(.14 * SR); t = np.arange(n) / SR
    return tone(n, 500 + 900 * (t / .14)) * env(n, .002, .04) + .3 * band(n, 2000, 8000) * env(n, .001, .01)

def tick():
    n = int(.03 * SR); return band(n, 2000, 8000) * env(n, .0005, .004)

def leave():  # الزبون خرج: نغمتين نازلين
    n = int(.5 * SR); t = np.arange(n) / SR
    return np.where(t < .2, tone(n, 660), tone(n, 440)) * env(n, .002, .25)

def fail():   # «ما وصلتش»: بوق واطي مرتين
    n = int(.4 * SR); t = np.arange(n) / SR
    y = tone(n, 150) * ((t % .2) < .12) * .8
    return y * np.exp(-t / .3)

def chime():  # «تم الدفع»: نغمتين طالعين فرحانين
    n = int(.6 * SR); t = np.arange(n) / SR
    return (np.where(t < .12, tone(n, 1046), tone(n, 1568)) + .3 * tone(n, 2093) * (t >= .12)) * env(n, .002, .25)

def thud():
    n = int(.4 * SR); t = np.arange(n) / SR
    return tone(n, 50 + 70 * np.exp(-t / .04)) * env(n, .001, .15) + .2 * band(n, 600, 4000) * env(n, .001, .01)

def drone(d):  # توتر خفيف تحت «زبون ضاع»
    n = int(d * SR); t = np.arange(n) / SR
    return (tone(n, 55) + .5 * tone(n, 58.3)) * np.minimum(t / .4, 1) * np.minimum((d - t) / .2, 1)

def rewind(d=1.0):  # شريط يرجع لورا: ضجة ترجف + صفير طالع نازل + كليك في الآخر
    n = int(d * SR); t = np.arange(n) / SR
    wob = 1 + .5 * np.sin(2 * np.pi * 11 * t)
    squeal = .35 * tone(n, 1800 + 1200 * np.sin(2 * np.pi * 3 * t) * wob)
    hiss = band(n, 1500, 9000) * (.5 + .5 * np.sin(2 * np.pi * 23 * t) ** 2)
    y = (squeal + .6 * hiss) * np.minimum(t / .05, 1)
    k = int((d - .03) * SR); y[k:] = 0; y[k:k + int(.03 * SR)] += band(int(.03 * SR), 500, 6000)[: n - k] * .8
    return y

def whoosh(d=.35):
    n = int(d * SR); t = np.arange(n) / SR; return band(n, 300, 7000) * np.sin(np.pi * t / d) ** 2

def pop():
    n = int(.12 * SR); t = np.arange(n) / SR; return tone(n, 160 + 700 * np.exp(-t / .015)) * env(n, .002, .03)

def impact():
    n = int(1.2 * SR); t = np.arange(n) / SR
    return tone(n, 38 + 80 * np.exp(-t / .05)) * env(n, .001, .45) + .35 * band(n, 2000, 12000) * env(n, .001, .08)

def click():
    n = int(.05 * SR); return band(n, 2500, 9000) * env(n, .0005, .006)

# ---- الإيقاع ----
def kick():
    n = int(.35 * SR); t = np.arange(n) / SR; return tone(n, 45 + 110 * np.exp(-t / .03)) * env(n, .001, .12)
def hat():
    n = int(.06 * SR); return band(n, 7000, 16000) * env(n, .0005, .015)
def clap():
    n = int(.2 * SR); y = band(n, 900, 6000) * env(n, .001, .05)
    for k in (.008, .016): i = int(k * SR); y[i:] += .6 * band(n - i, 900, 6000) * env(n - i, .001, .04)
    return y
def sub(f):
    n = int(.48 * SR); return tone(n, f) * np.minimum(np.arange(n) / (.01 * SR), 1) * np.exp(-np.arange(n) / SR / .35)


def place(buf, t, s, g):
    i = int(t * SR); buf[i:i + len(s)] += g * s[: max(0, len(buf) - i)]

music = np.zeros(N); fx = np.zeros(N)

# «قبل» (نفس أوقات BEFORE في index.html)
for t in (.05, .6, 1.15, 4.2, 4.8): place(fx, t + .05, recv(), .6)
place(fx, 1.6, tick(), .4)
for i in range(40):                                   # الساعة تجري: تكات تتسارع
    t = 2 + 2 * (1 - (1 - i / 40) ** 1.6); place(fx, t, tick(), .35)
place(fx, 5.45, leave(), .45)
place(fx, 6.2, send(), .55); place(fx, 6.6, fail(), .5)
place(music, 6.9, drone(1.5), .35)
place(fx, 6.95, thud(), .9); place(fx, 7.55, thud(), .6)
place(fx, 8.4, rewind(1.0), .55)

# «بعد» (AFTER + 9.4)
A = 9.4
for t in (.2, 1.3, 2.45, 4.05): place(fx, A + t + .05, recv(), .55)
for t in (.65, 1.7, 2.85): place(fx, A + t + .05, send(), .5)
place(fx, A + 3.6, chime(), .55)
place(fx, A + 4.35, thud(), .7)
for k in range(int((18.5 - A) / .5)):                 # الإيقاع يبدا مع «بعد»
    t = A + k * .5
    if 14.3 <= t < 15.3: continue                     # يسكت قبل ضربة الشعار
    place(music, t, kick(), .8)
    place(music, t, sub(55 if (k // 4) % 2 == 0 else 49), .3)
    place(music, t + .25, hat(), .22)
    if k % 2: place(music, t, clap(), .3)

# الشعار (14.4) والنهاية (15.8)
place(fx, 14.2, whoosh(.3), .45); place(fx, 14.35, pop(), .5); place(fx, 14.9, pop(), .5)
place(music, 15.0, impact(), 1.0)
place(fx, 15.5, whoosh(.3), .25)
place(fx, 17.0, click(), .9); place(fx, 15.8 + .25, pop(), .45)
place(music, 18.5, impact(), .5)

build = here / "build"
def write(name, y):
    o = wave.open(str(build / name), "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
write("full.wav", .45 * (music + fx)); write("fx.wav", .5 * fx)

def mux(wav, out, lufs):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(build / "picture.mp4"), "-i", str(build / wav),
                    "-af", f"loudnorm=I={lufs}:TP=-1:LRA=11", "-ac", "2", "-ar", "48000",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
                    str(build / f"{out}-full.mp4")], check=True)
    # نسخة خفيفة للريبو: الحبيبات تكبّر الملف برشا، فنضغطوها شوية (الفرق ما يبانش على الموبايل)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(build / f"{out}-full.mp4"),
                    "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p",
                    "-c:a", "copy", "-movflags", "+faststart", str(here / f"{out}.mp4")], check=True)
    print("خلص:", build / f"{out}-full.mp4", "و", here / f"{out}.mp4")

mux("full.wav", "hybara-promo", -14)
mux("fx.wav", "hybara-promo-sfx-only", -18)   # أوطى، باش الموسيقى اللي تتزاد تاخذ مكانها
