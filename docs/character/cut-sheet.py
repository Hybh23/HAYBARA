# نقصّوا ورقة الشخصية (sheet.png) لصور PNG شفافة، وحدة لكل وضعية وتعبير.
# وقبل القص نبدّلوا مساكة الشعر بشكل الشعار (دايرتين وخط مايل).
# الصور تطلع في public/characters/ وهي اللي يستعملها الموقع.
# لو جبنا نسخة أكبر من الورقة، نبدّلوا sheet.png بيها ونشغّلوه من جديد:  python3 cut-sheet.py
# (كل الأماكن تحت محسوبة على ورقة عرضها 896، وتتكبّر لوحدها مع أي مقاس بنفس النسبة)

import os
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "characters")
os.makedirs(OUT, exist_ok=True)

sheet = Image.open(os.path.join(HERE, "sheet.png")).convert("RGB")
W, H = sheet.size
s = W / 896  # نسبة التكبير مقارنة بالورقة الأصلية

# لون المساكة الجديدة = إندكو الوضع الداكن (يبان على الشعر الغامق)، والحد بنفس سواد الخطوط
CLIP_FILL = (0x67, 0x54, 0xA8)
CLIP_LINE = (0x1B, 0x1A, 0x1F)

# وين ندوروا على المساكة القديمة في كل رسمة (x1, y1, x2, y2)
CLIP_SEARCH = [
    (145, 80, 172, 104),  # قدام (الصندوق ضيق باش ما ياخذش العين، لونها بنفسجي برضو)
    (355, 82, 384, 104),  # ثلاث أرباع
    (530, 75, 580, 125),  # جنب
    (195, 700, 235, 745),  # هادية
    (475, 700, 515, 745),  # تفكر
    (750, 700, 790, 745),  # نص ابتسامة
    (340, 945, 380, 990),  # مش مهم توا
    (625, 945, 665, 990),  # فرحانة
]

# حدود كل صورة نقصّوها، والاسم اللي تطلع بيه
CUTS = {
    "front": (24, 41, 222, 640),
    "three-quarter": (258, 41, 448, 640),
    "side": (494, 41, 654, 640),
    "back": (673, 41, 871, 640),
    "calm": (52, 648, 287, 897),
    "thinking": (331, 648, 567, 897),
    "half-smile": (610, 648, 844, 897),
    "not-now": (195, 894, 430, 1143),
    "happy": (484, 894, 718, 1143),
}


def box(b):
    return tuple(int(round(v * s)) for v in b)


def replace_clip(img, search):
    a = np.array(img).astype(int)
    x1, y1, x2, y2 = box(search)
    part = a[y1:y2, x1:x2]
    r, g, b = part[..., 0], part[..., 1], part[..., 2]
    # المساكة القديمة هي البكسلات البنفسجية الفاتحة الوحيدة في الشعر
    m = (b > 70) & (b - r > 25)
    if m.sum() < 5:
        return img
    ys, xs = np.nonzero(m)
    cx, cy = x1 + xs.mean(), y1 + ys.mean()
    size = max(xs.max() - xs.min(), ys.max() - ys.min()) + 1

    # نوسّعوا القناع شوية باش ناكلوا الحد الأسود متاع المساكة القديمة برضو
    mask = Image.fromarray((m * 255).astype("uint8"))
    grow = max(5, int(round(5 * s))) * 2 + 1
    mask = mask.filter(ImageFilter.MaxFilter(grow))
    mk = np.array(mask) > 0
    # ما نلمسوش البشرة ولا الخط الأسود اللي بين الشعر والوجه، وإلا يطلع الشعر نازل على الجبين
    skin = (r > 170) & (r - b > 30)
    near_skin = np.array(Image.fromarray((skin * 255).astype("uint8")).filter(ImageFilter.MaxFilter(3))) > 0
    mk = mk & ~skin & ~(near_skin & ~m)

    # نغطّوها بلون الشعر (أوسط لون غامق حواليها، مش الخطوط السودا)
    dark = part.min(axis=2)
    hair = part[(~mk) & (dark > 25) & (dark < 70)]
    fill = np.median(hair, axis=0) if len(hair) else np.array([36, 38, 51])
    part[mk] = fill
    a[y1:y2, x1:x2] = part
    img = Image.fromarray(a.astype("uint8"))

    # نرسموا الشعار بدقة 8 مرات وبعدين نصغّروه، باش الحواف تطلع ناعمة
    k = 8
    d = int(size * 1.25) * k
    logo = Image.new("L", (d, d), 0)
    dr = ImageDraw.Draw(logo)
    u = d / 100  # نفس أرقام SVG الشعار (viewBox 100)
    # المساكة لابستها مدوّرة ربع لفة (الدواير من تحت-يسار لفوق-يمين): الدايرة اللي تحت
    # تغطي الطرف اللي كان نازل من المساكة القديمة على الجبين
    dr.ellipse([15 * u, 55 * u, 45 * u, 85 * u], fill=255)
    dr.ellipse([55 * u, 15 * u, 85 * u, 45 * u], fill=255)
    bar = Image.new("L", (d, d), 0)
    ImageDraw.Draw(bar).rounded_rectangle([15 * u, 43 * u, 85 * u, 57 * u], radius=7 * u, fill=255)
    logo = Image.fromarray(np.maximum(np.array(logo), np.array(bar.rotate(45, center=(d / 2, d / 2)))))
    line = logo.filter(ImageFilter.MaxFilter(int(1.6 * s * k) * 2 + 1))

    small = d // k
    line = line.resize((small, small), Image.LANCZOS)
    logo = logo.resize((small, small), Image.LANCZOS)
    # نزحزحوها شوية لتحت ويسار باش الدايرة تقعد بالضبط على مكان الطرف القديم
    ox, oy = int(cx - small / 2 - size * 0.12), int(cy - small / 2 + size * 0.12)
    img.paste(Image.new("RGB", (small, small), CLIP_LINE), (ox, oy), line)
    img.paste(Image.new("RGB", (small, small), CLIP_FILL), (ox, oy), logo)
    return img


def transparent(img, body):
    a = np.array(img).astype(int)
    h, w, _ = a.shape
    light = (a.min(axis=2) > 225) & (a.max(axis=2) - a.min(axis=2) < 20)
    # الخلفية = الأبيض الموصول بحواف الصورة. الأبيض اللي جوا الخطوط (العيون، الحذاء) يقعد
    bg = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        q.extend([(0, x), (h - 1, x)])
    for y in range(h):
        q.extend([(y, 0), (y, w - 1)])
    while q:
        y, x = q.popleft()
        if 0 <= y < h and 0 <= x < w and light[y, x] and not bg[y, x]:
            bg[y, x] = True
            q.extend([(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)])

    if body:
        # في الرسمات الكاملة فيه فراغات صغيرة مسكّرة بين الإيد والجسم، هذي خلفية برضو.
        # نفرقوها على الحذاء الأبيض والعيون بمكانها: نص الجسم بس
        seen = bg.copy()
        for y0 in range(int(h * 0.3), int(h * 0.85)):
            for x0 in range(w):
                if light[y0, x0] and not seen[y0, x0]:
                    comp, q = [], deque([(y0, x0)])
                    seen[y0, x0] = True
                    while q:
                        y, x = q.popleft()
                        comp.append((y, x))
                        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                            if 0 <= ny < h and 0 <= nx < w and light[ny, nx] and not seen[ny, nx]:
                                seen[ny, nx] = True
                                q.append((ny, nx))
                    for y, x in comp:
                        bg[y, x] = True

    alpha = np.where(bg, 0, 255).astype(float)
    # الحافة الناعمة: البكسلات اللي لاصقة في الخلفية نخلّوها شفافة شوية حسب فتاحتها
    near = np.array(Image.fromarray((bg * 255).astype("uint8")).filter(ImageFilter.MaxFilter(5))) > 0
    edge = near & ~bg
    lum = a.mean(axis=2)
    alpha[edge] = np.clip((248 - lum[edge]) / (248 - 30), 0, 1) * 255
    rgb = a.copy()
    rgb[edge] = [27, 26, 31]  # الحافة كلها خط أسود، فنخلّوا لونها أسود ونلعبوا بالشفافية بس
    out = np.dstack([rgb, alpha]).astype("uint8")
    return Image.fromarray(out, "RGBA")


img = sheet
for search in CLIP_SEARCH:
    img = replace_clip(img, search)
img.save(os.path.join(HERE, "sheet-new-clip.png"))

for name, b in CUTS.items():
    piece = transparent(img.crop(box(b)), body=name in ("front", "three-quarter", "side", "back"))
    piece = piece.crop(piece.getbbox())  # نشيلوا الفراغ الزايد حوالين الرسمة
    piece.save(os.path.join(OUT, f"hybara-{name}.png"), optimize=True)
    print(name, piece.size)
