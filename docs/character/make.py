# يولّد رسمات هيبارا الأربعة من نفس الأساس. نبدّلوا الألوان أو الملامح هني مرة وحدة.
SKIN, SKIN_SHADE, BLUSH = "#E6B898", "#D3A080", "#F2A08E"
HAIR, HAIR_DARK, HAIR_SHINE = "#3B2620", "#2A1A15", "#5A3A2E"
INK, INDIGO, INDIGO_DARK, INDIGO_LIGHT = "#1B1A1F", "#423878", "#2F2858", "#6754A8"
IRIS = "#2B1810"  # بني داكن برشا، قريب للأسود

# العين اللوزية: o = اتجاه الطرف الخارجي (-1 للعين الشمال، +1 لليمين).
# الطرف الخارجي مرفوع شوية ومدبب، والداخلي أدور: هذا اللي يعطيها شكل اللوز.
def almond(cx, cy, o):
    inner, outer = cx - 26 * o, cx + 26 * o
    return (f"M{inner} {cy+3} C{cx-16*o} {cy-15} {cx+14*o} {cy-18} {outer} {cy-5} "
            f"C{cx+16*o} {cy+13} {cx-12*o} {cy+17} {inner} {cy+3} Z")

def eye(cx, cy, side, look=(0, 0), lids="open"):
    o = -1 if side == "L" else 1
    lx, ly = look
    shape = almond(cx, cy, o)
    if lids == "closed":
        return (f'  <path d="M{cx-23*o} {cy+2} C{cx-12*o} {cy-12} {cx+12*o} {cy-13} {cx+24*o} {cy-2}" '
                f'fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>\n')
    cid = f"eye{side}"
    out = f'  <clipPath id="{cid}"><path d="{shape}"/></clipPath>\n'
    out += f'  <path fill="#FBF7F4" d="{shape}"/>\n'
    out += f'  <g clip-path="url(#{cid})">\n'
    out += f'    <circle cx="{cx+lx}" cy="{cy+ly}" r="14.5" fill="{IRIS}"/>\n'
    out += f'    <circle cx="{cx+lx}" cy="{cy+ly}" r="6.8" fill="{INK}"/>\n'
    out += f'    <circle cx="{cx+lx+5}" cy="{cy+ly-6}" r="4.2" fill="#FFFFFF"/>\n'
    out += f'    <circle cx="{cx+lx-5}" cy="{cy+ly+6}" r="1.8" fill="#FFFFFF" opacity=".85"/>\n'
    if lids == "half":  # جفن نازل: نغطوا فوق العين بلون البشرة
        out += f'    <rect x="{cx-40}" y="{cy-30}" width="80" height="21" fill="{SKIN}"/>\n'
    out += '  </g>\n'
    if lids == "half":
        lid = f"M{cx-28*o} {cy+3} C{cx-14*o} {cy-8} {cx+14*o} {cy-10} {cx+28*o} {cy-6} L{cx+33*o} {cy-9}"
    else:
        lid = f"M{cx-28*o} {cy+3} C{cx-17*o} {cy-17} {cx+15*o} {cy-20} {cx+28*o} {cy-6} L{cx+33*o} {cy-10}"
    out += (f'  <path d="{lid}" fill="none" stroke="{INK}" stroke-width="4.5" '
            f'stroke-linecap="round" stroke-linejoin="round"/>\n')
    # رمشتين صغار في الطرف الخارجي
    out += (f'  <path d="M{cx+19*o} {cy-12} L{cx+24*o} {cy-21} M{cx+25*o} {cy-8} L{cx+33*o} {cy-15}" '
            f'fill="none" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>\n')
    return out

MOUTHS = {
    # فم صغير، ابتسامة خفيفة، وشفة تحت وردية
    "calm": f'''  <path d="M191 252 C193 258 199 258 201 253 C203 258 209 258 211 252" fill="none" stroke="#A3544A" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
''',
    "thinking": f'''  <path d="M194 256 C199 255 205 255 209 256" fill="none" stroke="#A3544A" stroke-width="3.2" stroke-linecap="round"/>
  <ellipse cx="202" cy="260" rx="4" ry="2" fill="#E48C82" opacity=".6"/>
''',
    "not-now": f'''  <path d="M192 254 C194 259 199 259 201 255 C204 258 210 256 213 249" fill="none" stroke="#A3544A" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
''',
    "happy": f'''  <path d="M190 250 C192 264 210 264 212 250 C205 253 197 253 190 250 Z" fill="#8A3F38"/>
  <path d="M195 258 C198 255 204 255 207 258 C204 261 198 261 195 258 Z" fill="#E87F78"/>
''',
}

def svg(expr):
    look = {"calm": (0, 0), "thinking": (6, -6), "not-now": (-7, 2), "happy": (0, 0)}[expr]
    lids = {"calm": "open", "thinking": "open", "not-now": "half", "happy": "closed"}[expr]
    brow_r = {"thinking": "M218 162 C230 152 248 152 260 160", "not-now": "M218 160 C231 150 248 151 260 162"}.get(
        expr, "M218 166 C230 160 248 161 260 168")
    blush = ".7" if expr == "happy" else ".55"
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520" width="400" height="520">
  <!-- هيبارا ({expr}). الملف هذا يتولّد من make.py، نعدّلوا هناك مش هني -->

  <!-- الشعر من ورا: طويل، مموّج، وفيه حجم -->
  <path fill="{HAIR}" d="M100 176 C78 150 86 108 112 92 C116 62 150 40 184 44
    C200 30 232 32 246 46 C280 44 310 70 312 104 C334 122 334 156 314 176
    C334 200 342 226 324 252 C344 276 340 308 318 328 C340 352 334 390 312 410
    C320 432 306 456 286 466 C276 444 268 422 266 398 L134 398
    C132 422 124 444 114 466 C94 456 80 432 88 410 C66 390 60 352 82 328
    C60 308 56 276 76 252 C58 226 66 200 86 176 C90 174 96 175 100 176 Z"/>
  <g fill="none" stroke="{HAIR_DARK}" stroke-width="4" stroke-linecap="round">
    <path d="M96 262 C110 284 92 306 106 330 C120 352 100 376 116 400"/>
    <path d="M304 262 C290 284 308 306 294 330 C280 352 300 376 284 400"/>
    <path d="M84 300 C96 316 84 336 94 352"/>
    <path d="M316 300 C304 316 316 336 306 352"/>
  </g>

  <!-- الجسم كامل مرفوع 14 بكسل باش الرقبة ما تطولش -->
  <g transform="translate(0 -14)">
  <!-- القبعة متاع الكارديجان، صغيرة ورا الرقبة -->
  <path fill="{INDIGO_DARK}" d="M154 354 C160 330 240 330 246 354 C230 362 170 362 154 354 Z"/>

  <!-- الرقبة: رقيقة وأطول شوية -->
  <path fill="{SKIN}" d="M184 262 L184 338 C192 346 208 346 216 338 L216 262 Z"/>
  <path fill="{SKIN_SHADE}" d="M184 276 C194 294 206 294 216 276 L216 304 C206 312 194 312 184 304 Z"/>

  <!-- الكارديجان: على المقاس، أكتاف أضيق، والخصر مرسوم -->
  <path fill="{INDIGO}" d="M118 536 C124 500 130 482 128 466 C124 440 108 420 112 396
    C116 368 140 350 162 346 C178 342 222 342 238 346 C260 350 284 368 288 396
    C292 420 276 440 272 466 C270 482 276 500 282 536 Z"/>
  <!-- البلوزة السوداء: رقبة V خفيفة -->
  <path fill="{INK}" d="M180 342 C188 350 194 362 200 378 C206 362 212 350 220 342 L230 536 L170 536 Z"/>
  <!-- حواف الكارديجان -->
  <path d="M180 344 L170 536" stroke="{INDIGO_DARK}" stroke-width="7" stroke-linecap="round"/>
  <path d="M220 344 L230 536" stroke="{INDIGO_DARK}" stroke-width="7" stroke-linecap="round"/>

  <!-- قلادة رقيقة فيها الشعار -->
  <path d="M186 342 C190 358 196 368 200 372 C204 368 210 358 214 342" fill="none" stroke="#E7E5EA" stroke-width="1.6" opacity=".9"/>
  <g transform="translate(194.5 369) scale(.11)">
    <circle cx="30" cy="30" r="15" fill="{INDIGO_LIGHT}"/>
    <circle cx="70" cy="70" r="15" fill="{INDIGO_LIGHT}"/>
    <rect x="15" y="43" width="70" height="14" rx="7" fill="{INDIGO_LIGHT}" transform="rotate(45 50 50)"/>
  </g>

  <!-- الأكمام: أرق، ماسكة الكوب قريب من الصدر -->
  <path fill="{INDIGO}" d="M112 396 C104 446 126 482 166 480 L176 450 C146 452 136 432 140 398 Z"/>
  <path fill="{INDIGO}" d="M288 396 C296 446 274 482 234 480 L224 450 C254 452 264 432 260 398 Z"/>
  <!-- خط الكم من برا ومن جوا بس، باش الذراع يبان -->
  <g fill="none" stroke="{INDIGO_DARK}" stroke-width="4" stroke-linecap="round">
    <path d="M113 404 C106 448 128 482 166 480"/>
    <path d="M140 404 C136 432 148 452 174 450"/>
    <path d="M287 404 C294 448 272 482 234 480"/>
    <path d="M260 404 C264 432 252 452 226 450"/>
  </g>
  <!-- الأساور الفاتحة -->
  <path fill="{INDIGO_LIGHT}" d="M158 449 L176 449 L172 482 L156 481 Z"/>
  <path fill="{INDIGO_LIGHT}" d="M242 449 L224 449 L228 482 L244 481 Z"/>

  <!-- كوب القهوة: أبيض، والشعار عليه -->
  <path d="M190 408 C184 400 196 394 190 384" fill="none" stroke="#9A97A3" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
  <path d="M206 410 C200 400 212 394 206 382" fill="none" stroke="#9A97A3" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
  <rect x="177" y="416" width="46" height="56" rx="10" fill="#FAFAFA"/>
  <rect x="177" y="416" width="46" height="9" rx="4.5" fill="#E7E5EA"/>
  <g transform="translate(190 436) scale(.2)">
    <circle cx="30" cy="30" r="15" fill="{INDIGO}"/>
    <circle cx="70" cy="70" r="15" fill="{INDIGO}"/>
    <rect x="15" y="43" width="70" height="14" rx="7" fill="{INDIGO}" transform="rotate(45 50 50)"/>
  </g>
  <!-- الإيدين حوالين الكوب: رقاق -->
  <ellipse cx="176" cy="456" rx="11.5" ry="16" fill="{SKIN}"/>
  <ellipse cx="224" cy="456" rx="11.5" ry="16" fill="{SKIN}"/>
  <g fill="none" stroke="{SKIN_SHADE}" stroke-width="1.8" stroke-linecap="round">
    <path d="M181 448 L187 448"/><path d="M182 455 L188 455"/><path d="M181 462 L187 462"/>
    <path d="M219 448 L213 448"/><path d="M218 455 L212 455"/><path d="M219 462 L213 462"/>
  </g>

  </g>

  <!-- الوجه: دايري، خدود مليانة، ذقن صغير (بيبي فيس) -->
  <path fill="{SKIN}" d="M118 178 C118 112 156 86 200 86 C244 86 282 112 282 178
    C284 228 252 268 200 280 C148 268 116 228 118 178 Z"/>

  <!-- الحواجب: رقاق وناعمين -->
  <path d="M140 168 C152 161 170 160 182 166" fill="none" stroke="{HAIR}" stroke-width="5" stroke-linecap="round"/>
  <path d="{brow_r}" fill="none" stroke="{HAIR}" stroke-width="5" stroke-linecap="round"/>

  <!-- العيون: لوزية وكبار، بني داكن -->
{eye(160, 200, "L", look, lids)}{eye(240, 200, "R", look, lids)}
  <!-- الخشم: صغير ونازل لتحت -->
  <path d="M199 226 C198 232 200 236 204 236" fill="none" stroke="#C48A6C" stroke-width="2.6" stroke-linecap="round"/>

  <!-- الخدود -->
  <ellipse cx="140" cy="236" rx="22" ry="14" fill="{BLUSH}" opacity="{blush}"/>
  <ellipse cx="260" cy="236" rx="22" ry="14" fill="{BLUSH}" opacity="{blush}"/>
  <g stroke="#E07F70" stroke-width="2" stroke-linecap="round" opacity=".55">
    <path d="M130 238 L134 232"/><path d="M138 239 L142 233"/><path d="M146 238 L150 232"/>
    <path d="M250 238 L254 232"/><path d="M258 239 L262 233"/><path d="M266 238 L270 232"/>
  </g>

  <!-- الفم: صغير وكيوت -->
{MOUTHS[expr]}
  <!-- الشعر من قدام: فرق على اليمين، وغرة مموّجة نازلة على جنب الجبين -->
  <path fill="{HAIR}" d="M112 188 C98 130 118 84 156 66 C170 50 196 46 214 54
    C236 46 266 56 280 78 C304 100 304 150 292 190
    C282 150 266 128 240 112 C222 132 196 142 176 154 C158 164 138 178 122 200 Z"/>
  <path fill="{HAIR}" d="M240 110 C216 130 182 138 162 158 C148 172 136 186 124 202
    C136 178 154 156 180 142 C204 130 226 124 240 110 Z"/>
  <path transform="translate(-14 0)" fill="{HAIR}" d="M124 166 C100 200 126 226 108 260 C94 288 120 312 106 340
    C94 364 116 382 108 398 C134 380 138 356 142 330 C146 300 130 276 140 250
    C150 224 134 210 144 196 Z"/>
  <path transform="translate(8 0)" fill="{HAIR}" d="M282 164 C306 198 280 224 298 258 C312 286 286 310 300 338
    C312 362 290 380 298 396 C272 378 266 354 262 328 C258 298 274 274 264 248
    C254 222 270 208 262 194 Z"/>
  <g fill="none" stroke="{HAIR_DARK}" stroke-width="3" stroke-linecap="round">
    <path d="M122 222 C130 246 116 268 124 294"/>
    <path d="M278 222 C270 246 284 268 276 294"/>
  </g>
  <g fill="none" stroke="{HAIR_DARK}" stroke-width="3" stroke-linecap="round">
    <path d="M150 80 C158 92 152 104 160 116"/>
    <path d="M262 82 C254 94 262 106 256 118"/>
  </g>
  <path d="M160 72 C180 60 216 60 240 70" fill="none" stroke="{HAIR_SHINE}" stroke-width="6" stroke-linecap="round" opacity=".9"/>
  <path d="M172 82 C186 76 204 76 216 80" fill="none" stroke="{HAIR_SHINE}" stroke-width="3" stroke-linecap="round" opacity=".6"/>

  <!-- مساكة الشعر بشكل الشعار -->
  <g transform="translate(246 94) rotate(-14) scale(.44)">
    <circle cx="30" cy="30" r="17" fill="#FAFAFA" opacity=".9"/>
    <circle cx="70" cy="70" r="17" fill="#FAFAFA" opacity=".9"/>
    <rect x="13" y="41" width="74" height="18" rx="9" fill="#FAFAFA" opacity=".9" transform="rotate(45 50 50)"/>
    <circle cx="30" cy="30" r="14" fill="{INDIGO_LIGHT}"/>
    <circle cx="70" cy="70" r="14" fill="{INDIGO_LIGHT}"/>
    <rect x="16" y="44" width="68" height="12" rx="6" fill="{INDIGO_LIGHT}" transform="rotate(45 50 50)"/>
  </g>
</svg>
'''

# نشغّلوه من فولدر docs/character:  python3 make.py
import os
# الموقع ياخذ نسخته من public/characters (نفس الملفات)
public = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "characters")
os.makedirs(public, exist_ok=True)
for name in ["calm", "thinking", "not-now", "happy"]:
    for folder in [".", public]:
        open(os.path.join(folder, f"hybara-{name}.svg"), "w").write(svg(name))
