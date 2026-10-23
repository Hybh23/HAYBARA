# يطلع ألوان مختلفة لنفس صورة القالب: يبدل لون الحاجات العنابية بس (الورد، الختم)،
# والكريمي والأبيض والرمادي يقعدوا زي ما هم. هكي نطلعوا كل الألوان من صورة وحدة.
#
# نشغلوه:  python3 kroutline/tools/recolor.py صورة.jpg فولدر-الطلوع
# يطلع:    <الاسم>-wine.webp و-rose.webp و-sage.webp و-blue.webp و-gold.webp (768×1376)
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

# كل لون: درجة اللون (0-1)، وقداش نخففوا التشبع، وقداش نفتحوا
TONES = {
    "wine": None,                 # الأصلي كيف هو
    "rose": (0.985, 0.55, 1.38),  # وردي هادي
    "sage": (0.30, 0.55, 1.05),   # أخضر زيتوني
    "blue": (0.60, 0.60, 1.05),   # أزرق هادي
    "gold": (0.10, 0.70, 1.10),   # ذهبي
}


def recolor(img, tone):
    if tone is None:
        return img
    hue, sat_k, light_k = tone
    hsv = np.asarray(img.convert("HSV")).astype(np.float32) / 255.0
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    # نبدلوا العنابي والأحمر بس (الورد والختم): لازم يكون ملون فعلاً، ولونه قريب من الأحمر.
    # الكريمي والرمادي والأخضر متاع الأوراق ما يتبدلوش، باش ما يطلعش «قوس قزح» على الشريطة.
    red = np.minimum(np.abs(h - 0.97), 1 - np.abs(h - 0.97))  # المسافة من العنابي على الدايرة
    w_hue = np.clip((0.10 - red) / 0.05, 0, 1)
    w_sat = np.clip((s - 0.22) / 0.15, 0, 1)
    w = w_hue * w_sat
    h2 = h * (1 - w) + hue * w
    s2 = s * (1 - w) + s * sat_k * w
    v2 = np.clip(v * (1 - w) + np.clip(v * light_k, 0, 1) * w, 0, 1)
    out = np.stack([h2, s2, v2], -1)
    return Image.fromarray((out * 255).astype(np.uint8), "HSV").convert("RGB")


def main(src, out_dir):
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    img = ImageOps.fit(Image.open(src).convert("RGB"), (768, 1376), Image.LANCZOS)
    for name, tone in TONES.items():
        recolor(img, tone).save(out / f"{Path(src).stem}-{name}.webp", "WEBP", quality=80, method=6)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
