# يولّد رسمات هيبارا الأربعة من نفس الأساس. نبدّلوا الألوان أو الملامح هني مرة وحدة.
SKIN, SKIN_SHADE, BLUSH = "#E6B898", "#D3A080", "#F2A08E"
HAIR, HAIR_DARK, HAIR_SHINE = "#3B2620", "#2A1A15", "#5A3A2E"
INK, INDIGO, INDIGO_DARK, INDIGO_LIGHT = "#1B1A1F", "#423878", "#2F2858", "#6754A8"
IRIS = "#4A2C1F"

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
    return out

MOUTHS = {
    # فم صغير، ابتسامة خفيفة، وشفة تحت وردية
    "calm": f'''  <path d="M193 254 C197 259 205 259 209 253" fill="none" stroke="#A3544A" stroke-width="3.4" stroke-linecap="round"/>
  <ellipse cx="201" cy="259.5" rx="5.5" ry="2.6" fill="#E48C82" opacity=".75"/>
''',
    "thinking": f'''  <path d="M194 256 C199 255 205 255 209 256" fill="none" stroke="#A3544A" stroke-width="3.2" stroke-linecap="round"/>
  <ellipse cx="202" cy="260" rx="4" ry="2" fill="#E48C82" opacity=".6"/>
''',
    "not-now": f'''  <path d="M192 256 C198 259 206 256 212 249" fill="none" stroke="#A3544A" stroke-width="3.4" stroke-linecap="round"/>
  <ellipse cx="202" cy="260" rx="5" ry="2.4" fill="#E48C82" opacity=".7"/>
''',
    "happy": f'''  <path d="M188 250 C192 266 210 266 214 250 Z" fill="#8A3F38"/>
  <path d="M191 251 C197 254 205 254 211 251 L210 254 C204 257 198 257 192 254 Z" fill="#FFFFFF"/>
  <ellipse cx="201" cy="261" rx="5" ry="2.4" fill="#E48C82"/>
''',
}

def svg(expr):
    look = {"calm": (0, 0), "thinking": (6, -6), "not-now": (-7, 2), "happy": (0, 0)}[expr]
    lids = {"calm": "open", "thinking": "open", "not-now": "half", "happy": "closed"}[expr]
    brow_r = {"thinking": "M218 162 C230 152 248 152 260 160", "not-now": "M218 160 C231 150 248 151 260 162"}.get(
        expr, "M218 166 C230 160 248 161 260 168")
    blush = ".6" if expr == "happy" else ".42"
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 480" width="400" height="480">
  <!-- هيبارا ({expr}). الملف هذا يتولّد من make.py، نعدّلوا هناك مش هني -->

  <!-- الشعر من ورا: طويل، مموّج، وفيه حجم -->
  <path fill="{HAIR}" d="M108 172 C96 92 150 54 206 54 C266 54 312 94 300 172
    C316 196 330 224 316 252 C334 276 330 306 312 326 C332 352 326 388 306 410
    C312 430 300 452 284 462 C276 440 268 420 266 396 L134 396
    C132 420 124 440 116 462 C100 452 88 430 94 410 C74 388 68 352 88 326
    C70 306 66 276 84 252 C70 224 84 196 108 172 Z"/>
  <g fill="none" stroke="{HAIR_DARK}" stroke-width="4" stroke-linecap="round">
    <path d="M100 262 C112 284 96 306 110 330 C122 352 104 376 118 400"/>
    <path d="M300 262 C288 284 304 306 290 330 C278 352 296 376 282 400"/>
  </g>

  <!-- الرقبة: أقصر شوية (ملامح بيبي) -->
  <path fill="{SKIN}" d="M178 254 L178 330 C188 342 212 342 222 330 L222 254 Z"/>
  <path fill="{SKIN_SHADE}" d="M178 264 C190 282 210 282 222 264 L222 298 C210 306 190 306 178 298 Z"/>

  <!-- البلوزة السوداء والجاكيت الإندكو -->
  <path fill="{INK}" d="M96 480 C100 404 136 354 178 336 C190 346 210 346 222 336 C264 354 300 404 304 480 Z"/>
  <path fill="{INDIGO}" d="M64 480 C70 400 112 350 172 334 L200 432 L228 334 C288 350 330 400 336 480 Z"/>
  <path fill="{INK}" d="M172 334 L200 432 L228 334 C214 344 186 344 172 334 Z"/>
  <path fill="{INDIGO_DARK}" d="M172 334 L152 356 L180 382 L196 422 Z"/>
  <path fill="{INDIGO_DARK}" d="M228 334 L248 356 L220 382 L204 422 Z"/>

  <!-- الوجه: دايري، خدود مليانة، ذقن صغير (بيبي فيس) -->
  <path fill="{SKIN}" d="M116 180 C116 112 156 86 200 86 C244 86 284 112 284 180
    C286 234 254 274 200 276 C146 274 114 234 116 180 Z"/>

  <!-- الحواجب: رقاق وناعمين -->
  <path d="M140 168 C152 161 170 160 182 166" fill="none" stroke="{HAIR}" stroke-width="5" stroke-linecap="round"/>
  <path d="{brow_r}" fill="none" stroke="{HAIR}" stroke-width="5" stroke-linecap="round"/>

  <!-- العيون: لوزية وكبار، بني داكن -->
{eye(160, 200, "L", look, lids)}{eye(240, 200, "R", look, lids)}
  <!-- الخشم: صغير ونازل لتحت -->
  <path d="M199 226 C198 232 200 236 204 236" fill="none" stroke="#C48A6C" stroke-width="2.6" stroke-linecap="round"/>

  <!-- الخدود -->
  <ellipse cx="142" cy="236" rx="19" ry="11" fill="{BLUSH}" opacity="{blush}"/>
  <ellipse cx="258" cy="236" rx="19" ry="11" fill="{BLUSH}" opacity="{blush}"/>

  <!-- الفم: صغير وكيوت -->
{MOUTHS[expr]}
  <!-- الشعر من قدام: فرق على اليمين، وغرة مموّجة نازلة على جنب الجبين -->
  <path fill="{HAIR}" d="M114 186 C106 104 156 64 208 64 C262 64 300 104 290 188
    C282 150 266 128 240 112 C222 132 196 142 176 154 C158 164 138 178 122 200 Z"/>
  <path fill="{HAIR}" d="M240 110 C216 130 182 138 162 158 C148 172 136 186 124 202
    C136 178 154 156 180 142 C204 130 226 124 240 110 Z"/>
  <path fill="{HAIR}" d="M124 168 C104 212 130 242 112 288 C98 322 124 352 110 394
    C136 372 140 340 144 308 C148 270 132 238 144 198 Z"/>
  <path fill="{HAIR}" d="M282 164 C302 210 276 240 294 286 C308 322 282 352 296 394
    C270 372 264 340 260 308 C256 270 272 236 262 196 Z"/>
  <g fill="none" stroke="{HAIR_DARK}" stroke-width="3" stroke-linecap="round">
    <path d="M122 222 C130 246 116 268 124 294"/>
    <path d="M278 222 C270 246 284 268 276 294"/>
  </g>
  <path d="M162 86 C184 76 214 76 238 86" fill="none" stroke="{HAIR_SHINE}" stroke-width="5" stroke-linecap="round" opacity=".9"/>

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
for name in ["calm", "thinking", "not-now", "happy"]:
    open(f"hybara-{name}.svg", "w").write(svg(name))
