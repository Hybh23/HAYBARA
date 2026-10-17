# نولّدوا موسيقى الدعوة التجريبية بالكود: لحن صندوق موسيقى هادي على مقام الحجاز (ريحة الأعراس عندنا).
# اللحن من تأليفنا، فما فيه حتى مشكلة حقوق. يطلع في public/demo/wedding/music.mp3
# لو جبنا موسيقى حقيقية بحقوق استعمال، نحطوها بنفس الاسم ونفوتوا السكربت هذا.
# التشغيل: python3 docs/demo/make-wedding-music.py  (يحتاج numpy وffmpeg)

import os
import subprocess
import numpy as np

SR = 44100
BPM = 76
BEAT = 60 / BPM

# مقام الحجاز على ري: ري، مي بيمول، فا دييز، صول، لا، سي بيمول، دو
NOTE = {"D4": 293.66, "Eb4": 311.13, "F#4": 369.99, "G4": 392.00, "A4": 440.00,
        "Bb4": 466.16, "C5": 523.25, "D5": 587.33, "Eb5": 622.25, "F#5": 739.99,
        "G5": 783.99, "A5": 880.00, "D3": 146.83, "A3": 220.00, "G3": 196.00}

# اللحن: (النوتة، عدد الضربات). None = سكتة
MELODY = [
    ("A4", 1), ("Bb4", .5), ("A4", .5), ("G4", 1), ("F#4", 1),
    ("G4", 1), ("A4", 1), ("D5", 2),
    ("C5", 1), ("Bb4", .5), ("A4", .5), ("G4", 1), ("A4", 1),
    ("F#4", 1), ("Eb4", 1), ("D4", 2),
    ("D4", .5), ("F#4", .5), ("A4", 1), ("D5", 1), ("Eb5", 1),
    ("D5", 1), ("C5", 1), ("Bb4", 2),
    ("A4", 1), ("G4", .5), ("F#4", .5), ("G4", 1), ("Eb4", 1),
    ("D4", 3), (None, 1),
]
# الباص: نوتة وحدة كل مازورة (4 ضربات)
BASS = ["D3", "G3", "A3", "D3", "D3", "G3", "A3", "D3"]


def bell(freq, dur, amp=0.35):
    """نغمة صندوق موسيقى: أساسية + هارمونيات، وتطفى بالشوية"""
    t = np.arange(int(SR * dur)) / SR
    tone = (np.sin(2 * np.pi * freq * t)
            + 0.45 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 4)
            + 0.2 * np.sin(2 * np.pi * freq * 3.01 * t) * np.exp(-t * 7))
    env = np.exp(-t * 2.2) * np.minimum(1, t / 0.004)
    return amp * tone * env


def render():
    bars = len(BASS)
    total = bars * 4 * BEAT + 3
    out = np.zeros(int(SR * total))
    pos = 0.0
    for note, beats in MELODY:
        if note:
            s = bell(NOTE[note], 2.4)
            i = int(pos * SR)
            out[i:i + len(s)] += s[: len(out) - i]
        pos += beats * BEAT
    for b, note in enumerate(BASS):
        s = bell(NOTE[note], 4 * BEAT + 1, amp=0.22)
        i = int(b * 4 * BEAT * SR)
        out[i:i + len(s)] += s[: len(out) - i]
    # صدى خفيف كأنها في قاعة
    for delay, gain in ((0.23, 0.32), (0.41, 0.2), (0.67, 0.12)):
        d = int(delay * SR)
        out[d:] += gain * out[:-d]
    out /= np.max(np.abs(out)) * 1.15
    return out


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    target = os.path.join(here, "..", "..", "public", "demo", "wedding", "music.mp3")
    wav = os.path.join(here, "_music.wav")
    pcm = (render() * 32767).astype("<i2")
    # نكرروا اللحن مرتين باش يطول، والصفحة تعاوده لوحدها (loop)
    pcm = np.concatenate([pcm, pcm])
    import wave
    with wave.open(wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", "afade=t=in:d=1.5",
                    "-c:a", "libmp3lame", "-b:a", "96k", target], check=True)
    os.remove(wav)
    print("done:", os.path.normpath(target))
