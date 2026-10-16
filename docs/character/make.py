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
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 480" width="400" height="480">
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
  <path fill="{HAIR}" d="M124 166 C100 200 126 226 108 260 C94 288 120 312 106 340
    C94 364 116 382 108 398 C134 380 138 356 142 330 C146 300 130 276 140 250
    C150 224 134 210 144 196 Z"/>
  <path fill="{HAIR}" d="M282 164 C306 198 280 224 298 258 C312 286 286 310 300 338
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
for name in ["calm", "thinking", "not-now", "happy"]:
    open(f"hybara-{name}.svg", "w").write(svg(name))
