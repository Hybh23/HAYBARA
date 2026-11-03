// القوالب والأسعار وأنواع الدعوات والصياغة. ملف واحد يستعمله المتصفح (المعرض، المحرر، الدعوة)
// والـWorker (باش السعر والنص يتحسبوا عندنا مش من المتصفح).
// لو زدنا قالب: نزيدوه هني، ونحطوا صوره في img/<id>/، ونزيدوا شكله في css/invite.css لو يلزم.

// صور حقيقية من Unsplash (رخصتهم تسمح بالاستعمال حتى التجاري). نعرضوها من سيرفرهم (images.unsplash.com)
// زي ما تطلب شروط الـAPI، واسم كل مصور يطلع في آخر الدعوة (credits).
// photo() تزيد المقاس والجودة. لو زدنا صورة: نجيبوا رابطها من API متاعهم، مش من الموقع.
export const photo = (u, w = 1080) => (u && u.startsWith("https://images.unsplash.com/") ? `${u}&w=${w}&q=72&auto=format` : u);

// for: المناسبات اللي يناسبها القالب (null = الكل). style: الستايل (STYLES تحت). المعرض والمحرر يفلتروا بيهم.
// variants: نفس القالب بأكثر من لون، كل لون بصوره (closed وopen) وأسماء مصوريه. الزبون يختار اللون في المحرر.
const WEDDING = ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"];
export const TEMPLATES = [
  // ===== القوالب الكاملة: الدعوة كلها مزخرفة (rich.js وcss/rich.css) =====
  // rich: صور القالب. closed وopen الظرف (مقصوصين بلا خلفية)، bg الخلفية، garland شريط الورد فوق كل قسم، corner الورد في الزوايا
  {
    id: "lulu-ward",
    name: "اللؤلؤ والورد",
    price: 50,
    for: WEDDING,
    style: "raqi",
    opening: "envelope",
    hint: "اضغطوا على اللؤلؤة باش تنفتح الدعوة",
    tag: "ظرف دانتيل بلؤلؤة يتفتح وتطلع منه البطاقة، والدعوة كاملة على ستان بورد ولؤلؤ",
    effect: "petals",
    font: "ruqaa",
    rich: {
      closed: "/img/lulu/env-closed.webp",
      open: "/img/lulu/env-open.webp",
      bg: "/img/lulu/satin.webp",
      garland: "/img/lulu/garland.webp",
      corner: "/img/lulu/corner.webp",
      hint: "اضغطوا على اللؤلؤة باش تنفتح الدعوة",
      openMs: 3500,
    },
    images: { closed: "/img/lulu/cover.webp" },
  },
  {
    id: "ghilaf",
    name: "الغلاف المربوط",
    price: 50,
    for: ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"],
    style: "raqi",
    opening: "split",
    hint: "اضغطوا باش ينفتح الغلاف",
    tag: "كرت مربوط بشريطة وختم، ينفتح من النص على ورق",
    panel: "frame",
    variants: {
      sage: { closed: "https://images.unsplash.com/photo-1791002598730-90b3f0f4b283?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTN8fHdheCUyMHNlYWwlMjByaWJib258ZW58MXwxfHx8MTc5MzIzMzQ4Nnww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1601662528567-526cd06f6582?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Mnx8d2hpdGUlMjBwYXBlciUyMGZsb3JhbCUyMHRleHR1cmV8ZW58MXwxfHx8MTc5MzIzMzUyMHww&ixlib=rb-4.1.0", credits: [{"author": "Abigail Ybarra", "page": "https://unsplash.com/photos/envelope-with-green-ribbon-and-seal-dfYQp0YZQdU"}, {"author": "Olga Thelavart", "page": "https://unsplash.com/photos/white-textured-paper-or-plaster-surface-vS3idIiYxX0"}] },
    },
  },
  {
    id: "dantil",
    name: "الدانتيل",
    price: 50,
    for: ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"],
    style: "raqi",
    opening: "door",
    hint: "اضغطوا على الدانتيل",
    tag: "دانتيل عروسة حقيقي، والأسماء في إطار مزخرف",
    panel: "scallop",
    variants: {
      ivory: { closed: "https://images.unsplash.com/photo-1625224702026-dd5f6734ccdc?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Mnx8d2hpdGUlMjBsYWNlJTIwdGV4dHVyZXxlbnwxfDF8fHwxNzkzMjMzNDk1fDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1673960507883-5d7a5351726f?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8M3x8d2hpdGUlMjBsYWNlJTIwdGV4dHVyZXxlbnwxfDF8fHwxNzkzMjMzNDk1fDA&ixlib=rb-4.1.0", credits: [{"author": "Vitor Monthay", "page": "https://unsplash.com/photos/white-floral-lace-textile-on-brown-wooden-table-0Y_FnSagiGQ"}, {"author": "Sandie Clarke", "page": "https://unsplash.com/photos/a-close-up-of-a-white-wedding-dress-aChcFIX7JS0"}] },
      blush: { closed: "https://images.unsplash.com/photo-1769420290265-6359445daaa4?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8d2hpdGUlMjBsYWNlJTIwdGV4dHVyZXxlbnwxfDF8fHwxNzkzMjMzNDk1fDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1769420290265-6359445daaa4?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8d2hpdGUlMjBsYWNlJTIwdGV4dHVyZXxlbnwxfDF8fHwxNzkzMjMzNDk1fDA&ixlib=rb-4.1.0", credits: [{"author": "Anita Austvika", "page": "https://unsplash.com/photos/delicate-white-lace-fabric-on-a-soft-pink-background-E7DXHeozCgs"}] },
    },
  },
  {
    id: "lulu",
    name: "اللؤلؤ",
    price: 50,
    for: ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"],
    style: "fakhm",
    opening: "door",
    hint: "اضغطوا على اللؤلؤ",
    tag: "عقد لؤلؤ وشريطة، يتفتح على حرير بالون اللي تختاره",
    panel: "oval",
    focus: "50% 45%",
    variants: {
      ivory: { closed: "https://images.unsplash.com/photo-1767050362923-79ff3b7971dc?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MzB8fHBlYXJscyUyMGl2b3J5JTIwc2lsa3xlbnwxfDF8fHwxNzkzMjMzNTA3fDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1606259457945-67dc66271ee6?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8cGVhcmxzJTIwaXZvcnklMjBzaWxrfGVufDF8MXx8fDE3OTMyMzM1MDd8MA&ixlib=rb-4.1.0", credits: [{"author": "Katie Puzatova", "page": "https://unsplash.com/photos/elegant-place-setting-with-pearls-and-ribbon-X7lE3-WSqxU"}, {"author": "Susan Wilkinson", "page": "https://unsplash.com/photos/cream-satin-fabric-with-soft-folds-R_bv0S9MC8c"}] },
      champagne: { closed: "https://images.unsplash.com/photo-1767050362923-79ff3b7971dc?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MzB8fHBlYXJscyUyMGl2b3J5JTIwc2lsa3xlbnwxfDF8fHwxNzkzMjMzNTA3fDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1631737859676-20e3d0a25f01?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8N3x8cGVhcmxzJTIwaXZvcnklMjBzaWxrfGVufDF8MXx8fDE3OTMyMzM1MDd8MA&ixlib=rb-4.1.0", credits: [{"author": "Katie Puzatova", "page": "https://unsplash.com/photos/elegant-place-setting-with-pearls-and-ribbon-X7lE3-WSqxU"}, {"author": "Susan Wilkinson", "page": "https://unsplash.com/photos/a-close-up-view-of-a-white-fabric-bVVUJd13mnc"}] },
      silver: { closed: "https://images.unsplash.com/photo-1767050362923-79ff3b7971dc?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MzB8fHBlYXJscyUyMGl2b3J5JTIwc2lsa3xlbnwxfDF8fHwxNzkzMjMzNTA3fDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1606603051101-5b937557af29?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8OHx8cGVhcmxzJTIwaXZvcnklMjBzaWxrfGVufDF8MXx8fDE3OTMyMzM1MDd8MA&ixlib=rb-4.1.0", credits: [{"author": "Katie Puzatova", "page": "https://unsplash.com/photos/elegant-place-setting-with-pearls-and-ribbon-X7lE3-WSqxU"}, {"author": "Susan Wilkinson", "page": "https://unsplash.com/photos/white-textile-on-white-textile-WOpn4JUJk9c"}] },
    },
  },
  {
    id: "harir",
    name: "الحرير",
    price: 30,
    for: null,
    style: "simple",
    opening: "fade",
    hint: "اضغطوا باش تنفتح الدعوة",
    tag: "حرير ناعم بأربع ألوان، بسيط وراقي",
    panel: "frame",
    variants: {
      ivory: { closed: "https://images.unsplash.com/photo-1732869415090-179de017b6d6?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Nnx8cGVhcmxzJTIwaXZvcnklMjBzaWxrfGVufDF8MXx8fDE3OTMyMzM1MDd8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1732869415090-179de017b6d6?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Nnx8cGVhcmxzJTIwaXZvcnklMjBzaWxrfGVufDF8MXx8fDE3OTMyMzM1MDd8MA&ixlib=rb-4.1.0", credits: [{"author": "Pawel Czerwinski", "page": "https://unsplash.com/photos/a-close-up-view-of-a-white-fabric-ln8ZmISaPxM"}] },
      champagne: { closed: "https://images.unsplash.com/photo-1606603049788-24284ce70986?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTB8fHBlYXJscyUyMGl2b3J5JTIwc2lsa3xlbnwxfDF8fHwxNzkzMjMzNTA3fDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1606603049788-24284ce70986?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTB8fHBlYXJscyUyMGl2b3J5JTIwc2lsa3xlbnwxfDF8fHwxNzkzMjMzNTA3fDA&ixlib=rb-4.1.0", credits: [{"author": "Susan Wilkinson", "page": "https://unsplash.com/photos/white-textile-on-brown-wooden-table-aw6oLIfAoEk"}] },
      peach: { closed: "https://images.unsplash.com/photo-1777566131335-c9b37dcbcdbd?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MjR8fHBlYXJscyUyMGl2b3J5JTIwc2lsa3xlbnwxfDF8fHwxNzkzMjMzNTA3fDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1777566131335-c9b37dcbcdbd?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MjR8fHBlYXJscyUyMGl2b3J5JTIwc2lsa3xlbnwxfDF8fHwxNzkzMjMzNTA3fDA&ixlib=rb-4.1.0", credits: [{"author": "Nataliya Melnychuk", "page": "https://unsplash.com/photos/smooth-flowing-champagne-colored-satin-fabric-KnjhQGer2_Y"}] },
      silver: { closed: "https://images.unsplash.com/photo-1606603050383-42d5c4e72031?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTd8fHBlYXJscyUyMGl2b3J5JTIwc2lsa3xlbnwxfDF8fHwxNzkzMjMzNTA3fDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1606603050383-42d5c4e72031?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTd8fHBlYXJscyUyMGl2b3J5JTIwc2lsa3xlbnwxfDF8fHwxNzkzMjMzNTA3fDA&ixlib=rb-4.1.0", credits: [{"author": "Susan Wilkinson", "page": "https://unsplash.com/photos/gray-textile-on-brown-wooden-table-Jx-SL0nsv-Y"}] },
    },
  },
  {
    id: "bariz",
    name: "الورق البارز",
    price: 40,
    for: ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"],
    style: "raqi",
    opening: "door",
    hint: "اضغطوا على الورد",
    tag: "ورد ورق بارز، يتفتح على ورقة بيضا",
    panel: "arch",
    variants: {
      white: { closed: "https://images.unsplash.com/photo-1679038575520-0ef7b65102f4?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NHx8ZW1ib3NzZWQlMjBwYXBlciUyMGZsb3dlcnN8ZW58MXwxfHx8MTc5MzIzMzUxOXww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1601662528567-526cd06f6582?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Mnx8d2hpdGUlMjBwYXBlciUyMGZsb3JhbCUyMHRleHR1cmV8ZW58MXwxfHx8MTc5MzIzMzUyMHww&ixlib=rb-4.1.0", credits: [{"author": "Nina Grafova", "page": "https://unsplash.com/photos/a-black-and-white-photo-of-large-flowers-6kg0BqZlF4A"}, {"author": "Olga Thelavart", "page": "https://unsplash.com/photos/white-textured-paper-or-plaster-surface-vS3idIiYxX0"}] },
      blush: { closed: "https://images.unsplash.com/photo-1653848996453-d9f6c113e2ec?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8ZW1ib3NzZWQlMjBwYXBlciUyMGZsb3dlcnN8ZW58MXwxfHx8MTc5MzIzMzUxOXww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1601662528567-526cd06f6582?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Mnx8d2hpdGUlMjBwYXBlciUyMGZsb3JhbCUyMHRleHR1cmV8ZW58MXwxfHx8MTc5MzIzMzUyMHww&ixlib=rb-4.1.0", credits: [{"author": "Outi Marjaana", "page": "https://unsplash.com/photos/a-table-topped-with-lots-of-pink-flowers-U99kMUgQ1bk"}, {"author": "Olga Thelavart", "page": "https://unsplash.com/photos/white-textured-paper-or-plaster-surface-vS3idIiYxX0"}] },
    },
  },
  {
    id: "tulip",
    name: "التوليب",
    price: 40,
    for: null,
    style: "raqi",
    opening: "bloom",
    hint: "اضغطوا على التوليبة",
    tag: "بتلة توليب تتفتح على باقة، بثلاث ألوان",
    panel: "arch",
    variants: {
      lilac: { closed: "https://images.unsplash.com/photo-1567633426255-7b65a6385047?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Mnx8cHVycGxlJTIwdHVsaXAlMjBjbG9zZSUyMHVwfGVufDF8MXx8fDE3OTMyMzM1MzN8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1589197515037-64a145b254be?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8cHVycGxlJTIwdHVsaXAlMjBjbG9zZSUyMHVwfGVufDF8MXx8fDE3OTMyMzM1MzN8MA&ixlib=rb-4.1.0", credits: [{"author": "Pedro Vit", "page": "https://unsplash.com/photos/pink-flower-pI7KaSca7Jk"}, {"author": "Krzysztof Kowalik", "page": "https://unsplash.com/photos/pink-rose-in-bloom-during-daytime-ieQuUxXWV1M"}] },
      rose: { closed: "https://images.unsplash.com/photo-1785893818489-50e08a79a21c?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTR8fHB1cnBsZSUyMHR1bGlwJTIwY2xvc2UlMjB1cHxlbnwxfDF8fHwxNzkzMjMzNTMzfDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1773496756656-cdde2868c5b2?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTB8fHB1cnBsZSUyMHR1bGlwJTIwY2xvc2UlMjB1cHxlbnwxfDF8fHwxNzkzMjMzNTMzfDA&ixlib=rb-4.1.0", credits: [{"author": "Inna Merryweather", "page": "https://unsplash.com/photos/vibrant-pink-and-white-tulip-blossom-with-visible-center-teYgeNMWWl8"}, {"author": "Yang Brigitte", "page": "https://unsplash.com/photos/a-cluster-of-pink-tulips-blooming-in-a-garden-DKr9bAWqBiQ"}] },
      white: { closed: "https://images.unsplash.com/photo-1686669124488-297843b5917e?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Nnx8d2hpdGUlMjB0dWxpcHN8ZW58MXwxfHx8MTc5MzIzMzUzNHww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1702505704531-390436c28b6d?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Mnx8d2hpdGUlMjB0dWxpcHN8ZW58MXwxfHx8MTc5MzIzMzUzNHww&ixlib=rb-4.1.0", credits: [{"author": "Elize Bezuidenhout", "page": "https://unsplash.com/photos/a-bunch-of-white-tulips-in-a-vase-OK-7CBea8Yw"}, {"author": "A Studios", "page": "https://unsplash.com/photos/a-bouquet-of-white-tulips-in-a-vase-gfLP3nwcTnY"}] },
    },
  },
  {
    id: "nafura",
    name: "النافورة",
    price: 50,
    for: ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"],
    style: "classic",
    opening: "door",
    hint: "اضغطوا على النافورة",
    tag: "نافورة بين الورد، والأسماء في إطار مزخرف",
    panel: "scallop",
    variants: {
      sage: { closed: "https://images.unsplash.com/photo-1792323244946-f6174458df84?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTZ8fGdhcmRlbiUyMGZvdW50YWlufGVufDF8MXx8fDE3OTMyMzM1NTV8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1775571823001-7cc383f8f419?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8M3x8Zm91bnRhaW4lMjByb3Nlc3xlbnwxfDF8fHwxNzkzMjMzNTU2fDA&ixlib=rb-4.1.0", credits: [{"author": "Eugenia Pan'kiv", "page": "https://unsplash.com/photos/white-dahlia-flowers-in-garden-fountain-QlsdNTXqhp4"}, {"author": "Ava Williams", "page": "https://unsplash.com/photos/a-stone-fountain-with-water-flowing-in-a-garden-BXO_jHE4HP8"}] },
    },
  },
  {
    id: "riyad",
    name: "الرياض",
    price: 50,
    for: ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"],
    style: "taqlidi",
    opening: "door",
    hint: "اضغطوا باش تدخلوا",
    tag: "باب رياض بستاير، يتفتح على حوش وبركة",
    panel: "mihrab",
    focus: "50% 55%",
    variants: {
      emerald: { closed: "https://images.unsplash.com/photo-1750859537685-24f071b0ae8f?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Mnx8bW9yb2NjYW4lMjByaWFkJTIwY291cnR5YXJkfGVufDF8MXx8fDE3OTMyMzM1OTh8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1750859464437-b66433efd869?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8N3x8bW9yb2NjYW4lMjByaWFkJTIwY291cnR5YXJkfGVufDF8MXx8fDE3OTMyMzM1OTh8MA&ixlib=rb-4.1.0", credits: [{"author": "Alexander Psiuk", "page": "https://unsplash.com/photos/an-ornate-doorway-with-curtains-leads-inside-VkS_3aeYQVw"}, {"author": "Alexander Psiuk", "page": "https://unsplash.com/photos/a-courtyard-with-a-pool-and-elegant-architecture-TFhl8b-rRPg"}] },
    },
  },
  {
    id: "qasr",
    name: "القصر",
    price: 50,
    for: ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"],
    style: "fakhm",
    opening: "door",
    hint: "اضغطوا باش تدخلوا القصر",
    tag: "أعمدة بيضا وذهب، تفتح على قاعة قصر",
    panel: "arch",
    variants: {
      gold: { closed: "https://images.unsplash.com/photo-1725201896700-7d14f47c7159?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTV8fHBhbGFjZSUyMGludGVyaW9yJTIwZ29sZCUyMGNvbHVtbnN8ZW58MXwxfHx8MTc5MzIzMzYxNHww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1693405078966-20031dfe4665?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NHx8cGFsYWNlJTIwaW50ZXJpb3IlMjBnb2xkJTIwY29sdW1uc3xlbnwxfDF8fHwxNzkzMjMzNjE0fDA&ixlib=rb-4.1.0", credits: [{"author": "Shushan Meloyan", "page": "https://unsplash.com/photos/a-white-and-gold-building-with-columns-and-chandeliers-_qVBmJoKvIg"}, {"author": "Aleksandr Eremin", "page": "https://unsplash.com/photos/a-hallway-in-a-palace-with-gold-decorations-hAu242k2OOQ"}] },
    },
  },
  {
    id: "thurayya",
    name: "الثريا",
    price: 50,
    for: ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"],
    style: "fakhm",
    opening: "door",
    hint: "اضغطوا على الثريا",
    tag: "ثريا كريستال، والسهرة تتفتح تحت الضو",
    dark: true,
    focus: "50% 50%",
    variants: {
      gold: { closed: "https://images.unsplash.com/photo-1627306411131-358d6d0fd2cb?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8Y3J5c3RhbCUyMGNoYW5kZWxpZXJ8ZW58MXwxfHx8MTc5MzIzMzYxNHww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1753105619712-4bf61810ef2a?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTZ8fGNhbmRsZXMlMjB3ZWRkaW5nJTIwdGFibGV8ZW58MXwxfHx8MTc5MzIzMzYzMnww&ixlib=rb-4.1.0", credits: [{"author": "Marcos Ferreira", "page": "https://unsplash.com/photos/brass-uplight-chandelier-turned-on-in-room-pIKMAutoksY"}, {"author": "Vidit Goswami", "page": "https://unsplash.com/photos/elegant-wedding-decorations-lit-by-chandeliers-Aw4YLjCZfBE"}] },
    },
  },
  {
    id: "shumoo",
    name: "الشموع",
    price: 40,
    for: ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"],
    style: "classic",
    opening: "door",
    hint: "اضغطوا على الشمعة",
    tag: "شمعة وحدة تولّع، وتفتح على شموع السهرة",
    dark: true,
    focus: "50% 40%",
    variants: {
      gold: { closed: "https://images.unsplash.com/photo-1543251660-5a44456d2246?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Mjd8fGNhbmRsZXMlMjB3ZWRkaW5nJTIwdGFibGV8ZW58MXwxfHx8MTc5MzIzMzYzMnww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1613068431228-8cb6a1e92573?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8Y2FuZGxlcyUyMHdlZGRpbmclMjB0YWJsZXxlbnwxfDF8fHwxNzkzMjMzNjMyfDA&ixlib=rb-4.1.0", credits: [{"author": "Annie Spratt", "page": "https://unsplash.com/photos/lighted-candle-inside-dark-room-in-bokeh-photography-q5V2dqa161I"}, {"author": "Claudio Schwarz", "page": "https://unsplash.com/photos/lit-pillar-candles-with-eucalyptus-leaves-e7cDMN6f0gs"}] },
    },
  },
  {
    id: "fawanees",
    name: "الفوانيس",
    price: 40,
    for: ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"],
    style: "taqlidi",
    opening: "door",
    hint: "اضغطوا باش تدخلوا",
    tag: "فوانيس السوق، وتدخلوا من قوس منقوش",
    panel: "mihrab",
    variants: {
      gold: { closed: "https://images.unsplash.com/photo-1771148886150-fe1784951a68?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Mnx8bW9yb2NjYW4lMjBsYW50ZXJuc3xlbnwxfDF8fHwxNzkzMjMzNjMyfDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1761416182644-2d9d4f432563?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NHx8bW9yb2NjYW4lMjBsYW50ZXJuc3xlbnwxfDF8fHwxNzkzMjMzNjMyfDA&ixlib=rb-4.1.0", credits: [{"author": "quentin touvard", "page": "https://unsplash.com/photos/ornate-lanterns-illuminate-a-bustling-moroccan-marketplace-at-night-FHaZJFdoK2o"}, {"author": "mana5280", "page": "https://unsplash.com/photos/intricate-moroccan-ceiling-with-geometric-patterns-and-lantern-aHHUV_sRcBM"}] },
    },
  },
  {
    id: "henna-yad",
    name: "يد الحنة",
    price: 40,
    for: ["henna"],
    style: "taqlidi",
    opening: "door",
    hint: "اضغطوا على الحنة",
    tag: "يد بالحنة وورد أبيض، تفتح على محراب منقوش",
    panel: "mihrab",
    focus: "55% 55%",
    variants: {
      wine: { closed: "https://images.unsplash.com/photo-1572969147844-920fff94e326?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NHx8aGVubmF8ZW58MXwxfHx8MTc5MzIzMzY0NXww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1778752780807-923b5ea73ef1?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MjN8fG1vcm9jY2FuJTIwcmlhZCUyMGNvdXJ0eWFyZHxlbnwxfDF8fHwxNzkzMjMzNTk4fDA&ixlib=rb-4.1.0", credits: [{"author": "Mee Nee", "page": "https://unsplash.com/photos/person-with-brown-mehndi-tattoo-holding-white-rose-flowers-CBWotctkWYw"}, {"author": "AlaDin Habboubi", "page": "https://unsplash.com/photos/intricate-islamic-architecture-with-a-reflecting-pool-SZHAs2JyNtU"}] },
    },
  },
  {
    id: "hammam",
    name: "الحمّام",
    price: 40,
    for: ["hammam"],
    style: "taqlidi",
    opening: "door",
    hint: "اضغطوا على الورد",
    tag: "طاسة نحاس فيها ورد، تفتح على حوض بالورد",
    panel: "oval",
    variants: {
      rose: { closed: "https://images.unsplash.com/photo-1683563696157-db5cc58f6a6f?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NHx8cm9zZSUyMHBldGFscyUyMGJhdGglMjB3YXRlcnxlbnwxfDF8fHwxNzkzMjMzNjYwfDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1675015015709-483f5e1cea4a?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MjN8fHJvc2UlMjBwZXRhbHMlMjBiYXRoJTIwd2F0ZXJ8ZW58MXwxfHx8MTc5MzIzMzY2MHww&ixlib=rb-4.1.0", credits: [{"author": "Luwadlin Bosman", "page": "https://unsplash.com/photos/a-bowl-filled-with-lots-of-pink-and-yellow-flowers-2HnGHNqUEFk"}, {"author": "Darya Luganskaya", "page": "https://unsplash.com/photos/a-white-bowl-filled-with-flowers-on-top-of-a-checkered-floor-0px6i9sAAvA"}] },
      wine: { closed: "https://images.unsplash.com/photo-1789044069757-42c970cc0e67?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Mjd8fHJvc2UlMjBwZXRhbHMlMjBiYXRoJTIwd2F0ZXJ8ZW58MXwxfHx8MTc5MzIzMzY2MHww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1619245868952-2ec10b4d5c49?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MjZ8fHJvc2UlMjBwZXRhbHMlMjBiYXRoJTIwd2F0ZXJ8ZW58MXwxfHx8MTc5MzIzMzY2MHww&ixlib=rb-4.1.0", credits: [{"author": "Tahamie Farooqui", "page": "https://unsplash.com/photos/rose-petals-in-plastic-bucket-eq1HFm-gPv0"}, {"author": "Deepak Rautela", "page": "https://unsplash.com/photos/red-roses-in-brown-round-container-X6kR-VvkV6I"}] },
    },
  },
  {
    id: "anabi",
    name: "الورد العنابي",
    price: 40,
    for: null,
    style: "victorian",
    opening: "door",
    hint: "اضغطوا على الورد",
    tag: "ورد عنابي غامق، وورق جدران فكتوري",
    panel: "frame",
    variants: {
      wine: { closed: "https://images.unsplash.com/photo-1679390248483-12cc7d2d7fe1?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NHx8ZGFyayUyMG1vb2R5JTIwcm9zZXN8ZW58MXwxfHx8MTc5MzIzMzY3NHww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1729940351212-1765c00793b8?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Mnx8dmludGFnZSUyMGZsb3JhbCUyMHdhbGxwYXBlcnxlbnwxfDF8fHwxNzkzMjMzNjc1fDA&ixlib=rb-4.1.0", credits: [{"author": "Irina Iriser", "page": "https://unsplash.com/photos/a-bunch-of-red-flowers-with-green-leaves-hcLlGLX9Vdo"}, {"author": "The New York Public Library", "page": "https://unsplash.com/photos/a-detailed-floral-pattern-with-red-and-pink-roses-ny_9kXSxkdM"}] },
    },
  },
  {
    id: "fiktori",
    name: "الفكتوري",
    price: 40,
    for: null,
    style: "victorian",
    opening: "fade",
    hint: "اضغطوا باش تنفتح الدعوة",
    tag: "ورق جدران فكتوري قديم، بلونين",
    panel: "scallop",
    variants: {
      rose: { closed: "https://images.unsplash.com/photo-1603049135676-53f786625cce?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8M3x8dmludGFnZSUyMGZsb3JhbCUyMHdhbGxwYXBlcnxlbnwxfDF8fHwxNzkzMjMzNjc1fDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1603049135676-53f786625cce?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8M3x8dmludGFnZSUyMGZsb3JhbCUyMHdhbGxwYXBlcnxlbnwxfDF8fHwxNzkzMjMzNjc1fDA&ixlib=rb-4.1.0", credits: [{"author": "Laurenz Notter", "page": "https://unsplash.com/photos/white-and-red-floral-textile-V08jOnwGx3Y"}] },
      blue: { closed: "https://images.unsplash.com/photo-1701199993123-c56bc0f7270d?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8dmludGFnZSUyMGZsb3JhbCUyMHdhbGxwYXBlcnxlbnwxfDF8fHwxNzkzMjMzNjc1fDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1701199993123-c56bc0f7270d?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8dmludGFnZSUyMGZsb3JhbCUyMHdhbGxwYXBlcnxlbnwxfDF8fHwxNzkzMjMzNjc1fDA&ixlib=rb-4.1.0", credits: [{"author": "Thérèse Photo", "page": "https://unsplash.com/photos/a-floral-wallpaper-with-blue-and-pink-flowers-L8GAsl76EJ8"}] },
    },
  },
  {
    id: "yasmin",
    name: "الياسمين",
    price: 40,
    for: null,
    style: "raqi",
    opening: "bloom",
    hint: "اضغطوا على الياسمينة",
    tag: "فل وياسمين، ريحة البلاد",
    panel: "arch",
    variants: {
      white: { closed: "https://images.unsplash.com/photo-1649674635709-a08fae8d64fb?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NHx8amFzbWluZSUyMGZsb3dlcnN8ZW58MXwxfHx8MTc5MzIzMzcxMXww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1599253762493-89abe6de866c?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MjZ8fGphc21pbmUlMjBmbG93ZXJzfGVufDF8MXx8fDE3OTMyMzM3MTF8MA&ixlib=rb-4.1.0", credits: [{"author": "Chinmay Sethi", "page": "https://unsplash.com/photos/a-close-up-of-a-white-flower-with-green-leaves-1uoKFjw10uI"}, {"author": "David Foodphototasty", "page": "https://unsplash.com/photos/white-flowers-on-blue-body-of-water-lZIN4O2ag94"}] },
      emerald: { closed: "https://images.unsplash.com/photo-1638967174304-698e96f543f3?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8N3x8amFzbWluZSUyMGZsb3dlcnN8ZW58MXwxfHx8MTc5MzIzMzcxMXww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1599253762493-89abe6de866c?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MjZ8fGphc21pbmUlMjBmbG93ZXJzfGVufDF8MXx8fDE3OTMyMzM3MTF8MA&ixlib=rb-4.1.0", credits: [{"author": "Eddy Edwin", "page": "https://unsplash.com/photos/a-group-of-white-flowers-sitting-on-top-of-green-leaves-mshG6wM9Xic"}, {"author": "David Foodphototasty", "page": "https://unsplash.com/photos/white-flowers-on-blue-body-of-water-lZIN4O2ag94"}] },
    },
  },
  {
    id: "waraq-akhdar",
    name: "الورق الأخضر",
    price: 20,
    for: null,
    style: "simple",
    opening: "fade",
    hint: "اضغطوا باش تنفتح الدعوة",
    tag: "غصن أوكاليبتوس على أبيض، بسيط ونظيف",
    panel: "frame",
    variants: {
      sage: { closed: "https://images.unsplash.com/photo-1533038590840-1cde6e668a91?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8ZXVjYWx5cHR1cyUyMGxlYXZlc3xlbnwxfDF8fHwxNzkzMjMzNzEyfDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1533038590840-1cde6e668a91?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8ZXVjYWx5cHR1cyUyMGxlYXZlc3xlbnwxfDF8fHwxNzkzMjMzNzEyfDA&ixlib=rb-4.1.0", credits: [{"author": "Annie Spratt", "page": "https://unsplash.com/photos/green-leaf-hX_hf2lPpUU"}] },
    },
  },
  {
    id: "bahr",
    name: "البحر",
    price: 40,
    for: null,
    style: "simple",
    opening: "door",
    hint: "اضغطوا على القوس",
    tag: "قوس أبيض على البحر، يفتح على الفجر",
    focus: "55% 45%",
    variants: {
      sky: { closed: "https://images.unsplash.com/photo-1562955867-2dd0bbe7a35c?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTR8fG1lZGl0ZXJyYW5lYW4lMjBzZWF8ZW58MXwxfHx8MTc5MzIzMzcyM3ww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1566357081990-3ff4baceec39?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NHx8bWVkaXRlcnJhbmVhbiUyMHNlYXxlbnwxfDF8fHwxNzkzMjMzNzIzfDA&ixlib=rb-4.1.0", credits: [{"author": "Clement Souchet", "page": "https://unsplash.com/photos/white-and-brown-house-near-body-of-water-3JgTSfCuezU"}, {"author": "Dylan Alcock", "page": "https://unsplash.com/photos/boat-at-the-sea-during-day-dR78qUSdA3w"}] },
    },
  },
  {
    id: "qaws-ward",
    name: "قوس الورد",
    price: 50,
    for: ["zifaf", "henna", "sahriya", "mahdar", "jiyab", "hammam"],
    style: "raqi",
    opening: "door",
    hint: "اضغطوا على القوس",
    tag: "قوس ورد أبيض على البحيرة، ويفتح على ممر الورد",
    panel: "arch",
    focus: "50% 55%",
    variants: {
      sage: { closed: "https://images.unsplash.com/photo-1776267890135-e1488ad505f2?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8d2hpdGUlMjBhcmNoJTIwd2VkZGluZyUyMGZsb3dlcnN8ZW58MXwxfHx8MTc5MzIzMzc2M3ww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1769812344191-91994886e4a2?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NHx8d2hpdGUlMjBhcmNoJTIwd2VkZGluZyUyMGZsb3dlcnN8ZW58MXwxfHx8MTc5MzIzMzc2M3ww&ixlib=rb-4.1.0", credits: [{"author": "Alexander Mass", "page": "https://unsplash.com/photos/wedding-arch-with-white-flowers-by-a-lake-nM8IN_93_QQ"}, {"author": "Jonathan Borba", "page": "https://unsplash.com/photos/outdoor-wedding-ceremony-setup-with-floral-arch-and-floral-arch-j8mw7rUsXqk"}] },
    },
  },
  {
    id: "dhahab",
    name: "الذهب",
    price: 40,
    for: ["jiyab", "mahdar"],
    style: "fakhm",
    opening: "door",
    hint: "اضغطوا على الصندوق",
    tag: "ذهب الجياب، يتفتح على صينية مزيونة",
    panel: "oval",
    variants: {
      gold: { closed: "https://images.unsplash.com/photo-1599475211349-f4c81b3216bc?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MjV8fGdvbGQlMjBqZXdlbHJ5fGVufDF8MXx8fDE3OTMyMzM3NTN8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1650455221359-3aebf920bcc5?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NXx8Z29sZCUyMGpld2Vscnl8ZW58MXwxfHx8MTc5MzIzMzc1M3ww&ixlib=rb-4.1.0", credits: [{"author": "Saj Shafique", "page": "https://unsplash.com/photos/gold-and-white-beaded-necklace-on-brown-wooden-box-xsz5_UbDiP8"}, {"author": "Ruan Richard Rodrigues", "page": "https://unsplash.com/photos/a-silver-tray-topped-with-lots-of-gold-jewelry-moRYg6k5-Kg"}] },
    },
  },
  {
    id: "khawatim",
    name: "الخواتم",
    price: 40,
    for: ["mahdar", "zifaf", "jiyab"],
    style: "raqi",
    opening: "door",
    hint: "اضغطوا على الخواتم",
    tag: "خواتم بين الورد، للمحضر والملكة",
    panel: "frame",
    variants: {
      ivory: { closed: "https://images.unsplash.com/photo-1562249004-1f7289c19c49?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8d2VkZGluZyUyMHJpbmdzfGVufDF8MXx8fDE3OTMyMzM3NTR8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1637616919953-5943e10bd4bf?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8M3x8d2VkZGluZyUyMHJpbmdzfGVufDF8MXx8fDE3OTMyMzM3NTR8MA&ixlib=rb-4.1.0", credits: [{"author": "Luigi Pozzoli", "page": "https://unsplash.com/photos/silver-colored-wedding-bands-jZrfY30y6Kc"}, {"author": "Andres Molina", "page": "https://unsplash.com/photos/two-wedding-rings-sitting-on-top-of-a-piece-of-paper-V_GVvZFKSYE"}] },
    },
  },
  {
    id: "qubba",
    name: "قبعة التخرج",
    price: 40,
    for: ["takharruj"],
    style: "classic",
    opening: "door",
    hint: "اضغطوا على القبعة",
    tag: "قبعة التخرج، تفتح على لمعة ضو",
    panel: "frame",
    variants: {
      gold: { closed: "https://images.unsplash.com/photo-1636231945376-3d40fdcbc462?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8M3x8Z3JhZHVhdGlvbiUyMGNhcHxlbnwxfDF8fHwxNzkzMjMzNzM0fDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1602536643790-98b54146fea1?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NHx8Z29sZCUyMGNvbmZldHRpfGVufDF8MXx8fDE3OTMyMzM3MzR8MA&ixlib=rb-4.1.0", credits: [{"author": "Dragos Blaga", "page": "https://unsplash.com/photos/a-graduation-cap-and-a-green-tassel-on-a-piece-of-wood-yFpnkorlodo"}, {"author": "Superkitina", "page": "https://unsplash.com/photos/white-and-black-floral-textile-2WahuW8qdRo"}] },
      black: { closed: "https://images.unsplash.com/photo-1636231945376-3d40fdcbc462?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8M3x8Z3JhZHVhdGlvbiUyMGNhcHxlbnwxfDF8fHwxNzkzMjMzNzM0fDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1542438927-433fdaaec56a?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NXx8Z29sZCUyMGNvbmZldHRpfGVufDF8MXx8fDE3OTMyMzM3MzR8MA&ixlib=rb-4.1.0", credits: [{"author": "Dragos Blaga", "page": "https://unsplash.com/photos/a-graduation-cap-and-a-green-tassel-on-a-piece-of-wood-yFpnkorlodo"}, {"author": "Photoholgic", "page": "https://unsplash.com/photos/a-close-up-of-a-bunch-of-orange-flowers--aNEDY_t-VM"}] },
    },
  },
  {
    id: "kaka-takharruj",
    name: "كيكة التخرج",
    price: 30,
    for: ["takharruj"],
    style: "raqi",
    opening: "fade",
    hint: "اضغطوا باش تنفتح الدعوة",
    tag: "كيكة تخرج بوردة بيضا",
    panel: "arch",
    variants: {
      ivory: { closed: "https://images.unsplash.com/photo-1758682016284-78f5266d5743?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTZ8fGdyYWR1YXRpb24lMjBjYXB8ZW58MXwxfHx8MTc5MzIzMzczNHww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1758682016284-78f5266d5743?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTZ8fGdyYWR1YXRpb24lMjBjYXB8ZW58MXwxfHx8MTc5MzIzMzczNHww&ixlib=rb-4.1.0", credits: [{"author": "Camera Crew", "page": "https://unsplash.com/photos/graduation-cake-with-cap-diploma-and-flowers-Y7Gv_O-agc0"}] },
    },
  },
  {
    id: "alaab",
    name: "الألعاب النارية",
    price: 30,
    for: ["takharruj", "milad", "aadiya"],
    style: "modern",
    opening: "door",
    hint: "اضغطوا على السما",
    tag: "ألعاب نارية ذهبية، للفرحة الكبيرة",
    dark: true,
    variants: {
      gold: { closed: "https://images.unsplash.com/photo-1542438927-433fdaaec56a?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NXx8Z29sZCUyMGNvbmZldHRpfGVufDF8MXx8fDE3OTMyMzM3MzR8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1535379665706-aea78de84a41?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Nnx8Z29sZCUyMGNvbmZldHRpfGVufDF8MXx8fDE3OTMyMzM3MzR8MA&ixlib=rb-4.1.0", credits: [{"author": "Photoholgic", "page": "https://unsplash.com/photos/a-close-up-of-a-bunch-of-orange-flowers--aNEDY_t-VM"}, {"author": "Michael Fousert", "page": "https://unsplash.com/photos/people-watching-fireworks-at-nighttime-1XgbEO7siqg"}] },
    },
  },
  {
    id: "nujoom",
    name: "النجوم",
    price: 20,
    for: ["milad", "takharruj", "aadiya"],
    style: "simple",
    opening: "fade",
    hint: "اضغطوا باش تنفتح الدعوة",
    tag: "قصاصات نجوم فضية على أزرق",
    panel: "frame",
    variants: {
      blue: { closed: "https://images.unsplash.com/photo-1623638309606-e587fda3fb49?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8Z29sZCUyMGNvbmZldHRpfGVufDF8MXx8fDE3OTMyMzM3MzR8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1623638309606-e587fda3fb49?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8Z29sZCUyMGNvbmZldHRpfGVufDF8MXx8fDE3OTMyMzM3MzR8MA&ixlib=rb-4.1.0", credits: [{"author": "Kier in Sight Archives", "page": "https://unsplash.com/photos/gold-star-confetti-on-blue-QJoSKuBVQjU"}] },
    },
  },
  {
    id: "balalin",
    name: "البالونات",
    price: 30,
    for: ["milad"],
    style: "modern",
    opening: "door",
    hint: "اضغطوا على البالونات",
    tag: "بالونات ناعمة، بلونين",
    panel: "arch",
    variants: {
      sage: { closed: "https://images.unsplash.com/photo-1751860186520-96f61a6cc975?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTh8fHBhc3RlbCUyMGJhbGxvb25zfGVufDF8MXx8fDE3OTMyMzM3NDJ8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1744123101974-b43c01979548?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MjB8fHBhc3RlbCUyMGJhbGxvb25zfGVufDF8MXx8fDE3OTMyMzM3NDJ8MA&ixlib=rb-4.1.0", credits: [{"author": "Aedrian Salazar", "page": "https://unsplash.com/photos/balloons-in-soft-colors-create-a-festive-display-inXo3N90wgI"}, {"author": "Solen Feyissa", "page": "https://unsplash.com/photos/abstract-shapes-of-various-pastel-colors-yfEGHk6EpbI"}] },
      blush: { closed: "https://images.unsplash.com/photo-1554778414-74925d96d495?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8M3x8cGFzdGVsJTIwYmFsbG9vbnN8ZW58MXwxfHx8MTc5MzIzMzc0Mnww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1744123101974-b43c01979548?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MjB8fHBhc3RlbCUyMGJhbGxvb25zfGVufDF8MXx8fDE3OTMyMzM3NDJ8MA&ixlib=rb-4.1.0", credits: [{"author": "yang miao", "page": "https://unsplash.com/photos/a-bunch-of-balloons-that-are-in-the-air-PREyPNIT1OM"}, {"author": "Solen Feyissa", "page": "https://unsplash.com/photos/abstract-shapes-of-various-pastel-colors-yfEGHk6EpbI"}] },
    },
  },
  {
    id: "kaka",
    name: "كيكة الميلاد",
    price: 30,
    for: ["milad"],
    style: "classic",
    opening: "door",
    hint: "اضغطوا على الشمعة",
    tag: "شمعة على الكيكة، وتفتح على شموع ولّعت",
    dark: true,
    focus: "50% 40%",
    variants: {
      gold: { closed: "https://images.unsplash.com/photo-1551879403-6adb554966fd?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8M3x8YmlydGhkYXklMjBjYWtlJTIwY2FuZGxlc3xlbnwxfDF8fHwxNzkzMjMzNzQzfDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1610670444950-0b29430891b4?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8YmlydGhkYXklMjBjYWtlJTIwY2FuZGxlc3xlbnwxfDF8fHwxNzkzMjMzNzQzfDA&ixlib=rb-4.1.0", credits: [{"author": "Diliara Garifullina", "page": "https://unsplash.com/photos/white-and-pink-covered-cake-with-lightened-candle-gK297xpY6os"}, {"author": "Duncan Kidd", "page": "https://unsplash.com/photos/chocolate-birthday-cake-with-lit-candles-qSPxjNn7Uy8"}] },
    },
  },
  // ===== قوالب على صور حقيقية =====
  // opening: door = الصورة الأولى تقرب وتختفي على الثانية (focus: وين تقرب)، bloom = الوردة تكبر وتختفي على الجنينة،
  // split = الستارة تنقسم نصين، card = الأسماء تنكتب على البطاقة اللي في الصورة الثانية (card: مكانها بالنسبة المئوية).
  // tones: لون الأسماء والإطار. dark: الكتابة فاتحة على صورة غامقة.
  {
    id: "sitara",
    name: "الستارة",
    price: 50,
    tag: "ستارة مخمل حقيقية تنفتح على المسرح",
    for: WEDDING,
    style: "fakhm",
    opening: "split",
    hint: "اضغطوا باش تنفتح الستارة",
    images: { closed: "https://images.unsplash.com/photo-1633523225779-3638cd0c2009?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTd8fHJlZCUyMHZlbHZldCUyMGN1cnRhaW58ZW58MXwxfHx8MTc5MzE5NzA3M3ww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1615414015111-8d98cb65677e?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8dGhlYXRlciUyMHN0YWdlJTIwY3VydGFpbnxlbnwxfDF8fHwxNzkzMTk3MDc0fDA&ixlib=rb-4.1.0" },
    credits: [{ author: "Varad Murti", page: "https://unsplash.com/photos/a-close-up-of-a-red-curtain-with-a-black-background-I_kLpx26lq0" }, { author: "Liam McGarry", page: "https://unsplash.com/photos/brown-and-red-theater-interior-4txHVae2MJ0" }],
    effect: "gold",
    font: "naskh",
    dark: true, // المسرح غامق: الأسماء ذهبي على ضل غامق
  },
  {
    id: "maktoob",
    name: "الظرف المختوم",
    price: 40,
    tag: "ظرف بختم ذهبي، يتفتح على البطاقة",
    for: null,
    style: "raqi",
    opening: "card",
    hint: "اضغطوا على الختم",
    focus: "56% 74%",
    images: { closed: "https://images.unsplash.com/photo-1646568779441-bf37a5dcda0b?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTl8fHdheCUyMHNlYWwlMjBsZXR0ZXIlMjB3ZWRkaW5nfGVufDF8MXx8fDE3OTMxOTcwODJ8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1551894116-15e3812343f1?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8OXx8d2VkZGluZyUyMGludml0YXRpb24lMjBmbGF0JTIwbGF5JTIwZmxvd2Vyc3xlbnwxfDF8fHwxNzkzMTk3MTQyfDA&ixlib=rb-4.1.0" },
    card: { l: 29, r: 21, t: 25, b: 27, ratio: 0.667 },
    credits: [{ author: "Diana Light", page: "https://unsplash.com/photos/a-white-envelope-with-a-wax-stamp-on-it-DAb1L1duIvg" }, { author: "Angèle Kamp", page: "https://unsplash.com/photos/flower-on-empty-printer-paper-TXZLx4y8kEY" }],
    tones: ["wine", "rose", "sage", "gold", "navy", "black"],
    effect: "petals",
    font: "ruqaa",
  },
  {
    id: "risala",
    name: "الرسالة",
    price: 40,
    tag: "رسالة بختم شمع عنابي، تتفتح على بطاقة بالورد",
    for: null,
    style: "victorian",
    opening: "card",
    hint: "اضغطوا على الختم",
    focus: "48% 30%",
    images: { closed: "https://images.unsplash.com/photo-1642069526127-75907e007187?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8d2F4JTIwc2VhbCUyMGxldHRlciUyMHdlZGRpbmd8ZW58MXwxfHx8MTc5MzE5NzA4Mnww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1669975565415-6bc17e19b67e?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTR8fHdlZGRpbmclMjBpbnZpdGF0aW9uJTIwZmxhdCUyMGxheSUyMGZsb3dlcnN8ZW58MXwxfHx8MTc5MzE5NzE0Mnww&ixlib=rb-4.1.0" },
    card: { l: 26, r: 26, t: 26, b: 28, ratio: 0.667 },
    credits: [{ author: "Olha Vilkha 🇺🇦", page: "https://unsplash.com/photos/a-wax-stamp-sitting-on-top-of-a-piece-of-paper-94veBM1K1UI" }, { author: "Angèle Kamp", page: "https://unsplash.com/photos/a-white-rectangular-object-with-flowers-on-it-RrjgJZifaoM" }],
    tones: ["wine", "rose", "sage", "gold", "navy", "black"],
    effect: "petals",
    font: "naskh",
  },
  {
    id: "qaws",
    name: "الباب الأندلسي",
    price: 50,
    tag: "باب حقيقي بقوس وزخرفة، يتفتح على جنينة ورد",
    for: WEDDING,
    style: "taqlidi",
    opening: "door",
    hint: "اضغطوا على الباب",
    focus: "50% 58%",
    images: { closed: "https://images.unsplash.com/photo-1550697318-929498858774?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MXx8bW9yb2NjYW4lMjBkb29yfGVufDF8MXx8fDE3OTMxOTcxMjJ8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1551771562-5f6b587637cb?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NHx8d2hpdGUlMjByb3NlcyUyMGNsb3NlJTIwdXB8ZW58MXwxfHx8MTc5MzE5NzEwOXww&ixlib=rb-4.1.0" },
    credits: [{ author: "Raúl Cacho Oses", page: "https://unsplash.com/photos/gray-wooden-door-QZiDYEMUHO4" }, { author: "Angèle Kamp", page: "https://unsplash.com/photos/close-up-photography-of-white-rose-flower-485pamQnJvw" }],
    tones: ["sage", "wine", "gold", "navy", "black"],
    effect: "petals",
    font: "naskh",
  },
  {
    id: "bab-wardi",
    name: "الباب الوردي",
    price: 50,
    tag: "باب خشب بقوس وردي، يتفتح على ورد",
    for: WEDDING,
    style: "taqlidi",
    opening: "door",
    hint: "اضغطوا على الباب",
    focus: "50% 62%",
    images: { closed: "https://images.unsplash.com/photo-1672753566566-ee74b7d5bf8b?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTh8fG1vcm9jY2FuJTIwZG9vcnxlbnwxfDF8fHwxNzkzMTk3MTIyfDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1665862580432-03c6193d1e46?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MjV8fHdoaXRlJTIwcm9zZXMlMjBjbG9zZSUyMHVwfGVufDF8MXx8fDE3OTMxOTcxMDl8MA&ixlib=rb-4.1.0" },
    credits: [{ author: "Elodie Lvn", page: "https://unsplash.com/photos/a-large-wooden-door-with-a-decorative-arch-above-it-HZDIthChwM8" }, { author: "Maximilian Müller", page: "https://unsplash.com/photos/a-close-up-of-some-flowers-mXt4FR1s6CA" }],
    tones: ["rose", "wine", "sage", "gold", "black"],
    effect: "petals",
    font: "ruqaa",
  },
  {
    id: "layla",
    name: "ليلة",
    price: 40,
    tag: "هلال حقيقي، والضغطة تفتح سما مليانة نجوم. للسهرية والحنة",
    for: ["sahriya", "henna", "zifaf", "hammam", "aadiya"],
    style: "classic",
    opening: "door",
    hint: "اضغطوا على الهلال",
    focus: "52% 47%",
    images: { closed: "https://images.unsplash.com/photo-1715440184628-142f991907a7?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8Mjd8fGNyZXNjZW50JTIwbW9vbiUyMG5pZ2h0JTIwc2t5fGVufDF8MXx8fDE3OTMxOTcxMzJ8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1535418126925-0bfb3a0ee0d7?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NHx8c3RhcnJ5JTIwbmlnaHQlMjBza3l8ZW58MXwxfHx8MTc5MzE5NzEzMnww&ixlib=rb-4.1.0" },
    credits: [{ author: "insung yoon", page: "https://unsplash.com/photos/a-half-moon-is-seen-in-the-dark-sky-gL15zoJu21Y" }, { author: "neida zarate", page: "https://unsplash.com/photos/mountain-under-blue-sky-tKkcPKULeVQ" }],
    effect: "stars",
    font: "ruqaa",
    dark: true,
  },
  // الوردة: الضغطة تكبّر الوردة لين تختفي، وتبان من وراها الجنينة بنفس اللون
  {
    id: "warda-beida",
    name: "وردة بيضاء",
    price: 40,
    tag: "وردة بيضاء حقيقية تتفتح على جنينة ورد",
    for: null,
    style: "raqi",
    opening: "bloom",
    hint: "اضغطوا على الوردة",
    alt: "وردة بيضاء كبيرة",
    images: { closed: "https://images.unsplash.com/photo-1599363313564-5aca1699830a?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTJ8fHdoaXRlJTIwcm9zZXMlMjBjbG9zZSUyMHVwfGVufDF8MXx8fDE3OTMxOTcxMDl8MA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1549408098-4069c7456c9e?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MTh8fHdoaXRlJTIwcm9zZXMlMjBjbG9zZSUyMHVwfGVufDF8MXx8fDE3OTMxOTcxMDl8MA&ixlib=rb-4.1.0" },
    credits: [{ author: "Andy Makely", page: "https://unsplash.com/photos/white-rose-in-close-up-photography-_UtR9aTkq1A" }, { author: "James Coleman", page: "https://unsplash.com/photos/white-petaled-flower-bloom-close-up-photography-6k3Wyvd9Bds" }],
    tones: ["sage", "gold", "wine", "navy"],
    effect: "petals",
    font: "ruqaa",
  },
  {
    id: "warda-wardi",
    name: "وردة وردية",
    price: 40,
    tag: "وردة وردية حقيقية تتفتح على ورد",
    for: null,
    style: "raqi",
    opening: "bloom",
    hint: "اضغطوا على الوردة",
    alt: "وردة وردية كبيرة",
    images: { closed: "https://images.unsplash.com/photo-1614154026202-a44875c6c6dc?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8NXx8cGluayUyMHJvc2UlMjBwZXRhbHN8ZW58MXwxfHx8MTc5MzE5NzEwOXww&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1665862580400-130726d7281a?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8MjZ8fHdoaXRlJTIwcm9zZXMlMjBjbG9zZSUyMHVwfGVufDF8MXx8fDE3OTMxOTcxMDl8MA&ixlib=rb-4.1.0" },
    credits: [{ author: "Klara Kulikova", page: "https://unsplash.com/photos/pink-rose-with-water-droplets-0g5MSv3HK9w" }, { author: "Maximilian Müller", page: "https://unsplash.com/photos/a-close-up-of-some-flowers-Ry3_uGb607s" }],
    tones: ["rose", "wine", "sage", "gold"],
    effect: "petals",
    font: "ruqaa",
  },
  {
    id: "bitaqa",
    name: "البطاقة",
    price: 30,
    tag: "بطاقة بيضاء جنبها ورد، والأسماء مكتوبة عليها",
    for: null,
    style: "simple",
    opening: "card",
    hint: "اضغطوا على البطاقة",
    focus: "52% 48%",
    images: { closed: "https://images.unsplash.com/photo-1551894116-15e3812343f1?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8OXx8d2VkZGluZyUyMGludml0YXRpb24lMjBmbGF0JTIwbGF5JTIwZmxvd2Vyc3xlbnwxfDF8fHwxNzkzMTk3MTQyfDA&ixlib=rb-4.1.0", open: "https://images.unsplash.com/photo-1551894116-15e3812343f1?ixid=M3wxMTE2MjA3fDB8MXxzZWFyY2h8OXx8d2VkZGluZyUyMGludml0YXRpb24lMjBmbGF0JTIwbGF5JTIwZmxvd2Vyc3xlbnwxfDF8fHwxNzkzMTk3MTQyfDA&ixlib=rb-4.1.0" },
    card: { l: 29, r: 21, t: 25, b: 27, ratio: 0.667 },
    credits: [{ author: "Angèle Kamp", page: "https://unsplash.com/photos/flower-on-empty-printer-paper-TXZLx4y8kEY" }],
    tones: ["wine", "rose", "sage", "gold", "navy", "black"],
    effect: "none",
    font: "ruqaa",
  },
  // ===== قوالب قديمة: صورها مصنوعة بالذكاء الاصطناعي، فما عادش نعرضوها للزبائن الجدد =====
  // retired: ما تطلعش في المعرض ولا المحرر، بس الدعوات القديمة اللي عليها تقعد تخدم.
  {
    id: "bab",
    name: "باب المدينة",
    price: 50,
    tag: "صور وفتحة باب",
    opening: "door",
    hint: "اضغطوا على الباب",
    alt: "باب خشب محفور داير بيه ورد",
    images: { closed: "/img/bab/door-closed.webp", open: "/img/bab/door-open.webp", paper: "/img/shared/paper.webp" },
    retired: true,
  },
  {
    id: "waraqa",
    name: "ورقة الويستيريا",
    price: 30,
    tag: "بطاقة ورق بالورد",
    opening: "paper",
    images: { paper: "/img/shared/paper.webp" },
    retired: true,
  },
  {
    id: "hadi",
    name: "هادي",
    price: 20,
    tag: "خط وبس، بلا صور",
    for: null,
    style: "simple",
    opening: "plain", // ستارة عاجية بالاسم
    images: {},
  },
];
// القوالب اللي بألوان صور: الألوان هي أسماء الـvariants، والصور الأساسية من أول لون
for (const t of TEMPLATES) {
  if (t.variants) {
    t.tones = Object.keys(t.variants);
    const first = t.variants[t.tones[0]];
    t.images = { closed: first.closed, open: first.open };
    t.credits = first.credits;
  }
  // الغلاف في المعرض: الصورة الأولى من القالب
  t.cover = t.images.closed ? photo(t.images.closed, 540) : t.images.paper || "";
}
// القالب يناسب المناسبة؟ (اللي ما عندهاش for تناسب الكل)
export const fits = (t, occasion) => !t.for || t.for.includes(occasion);

// الستايلات (للفلتر في المعرض)
export const STYLES = [
  { id: "raqi", label: "راقي" },
  { id: "fakhm", label: "فخم" },
  { id: "classic", label: "كلاسيكي" },
  { id: "taqlidi", label: "تقليدي" },
  { id: "victorian", label: "فكتوري" },
  { id: "simple", label: "بسيط" },
  { id: "modern", label: "عصري" },
];

// القوالب اللي جاهزة (عندها صور). المعرض والمحرر والـWorker يشوفوا هذي بس
export const READY = TEMPLATES.filter((t) => !t.soon);
export const findTemplate = (id) => READY.find((t) => t.id === id);
// اللي يطلعوا في المعرض والمحرر (من غير القديمة)
export const GALLERY = READY.filter((t) => !t.retired);

// ===== أنواع الدعوات =====
// family: الدعوة من أهل العريس ولا أهل العروسة. marriage: يطلعلها الآية والدعاء. free: الزبون يكتب النص بروحه
export const OCCASIONS = [
  { id: "zifaf", label: "زفاف", phrase: "حفل زفاف", family: true, marriage: true },
  { id: "henna", label: "حنة", phrase: "حنة", family: true, marriage: true },
  { id: "sahriya", label: "سهرية", phrase: "سهرية", family: true, marriage: true },
  { id: "mahdar", label: "محضر", phrase: "محضر", family: true, marriage: true },
  { id: "jiyab", label: "جياب", phrase: "جياب", family: true, marriage: true },
  { id: "hammam", label: "حمّام", phrase: "حمّام", family: true, marriage: true },
  { id: "takharruj", label: "تخرج", phrase: "حفل تخرج" },
  { id: "milad", label: "عيد ميلاد", phrase: "حفل عيد ميلاد" },
  { id: "aadiya", label: "دعوة عادية", phrase: "", free: true },
];
export const findOccasion = (id) => OCCASIONS.find((o) => o.id === id) || OCCASIONS[0];

// صاحب الدعوة: «تتشرف عائلة ...» ولا «يتشرف السيد ...» ولا «تتشرف السيدة ...»
export const HOSTS = [
  { id: "family", label: "عائلة", verb: "تتشرف", suffix: "هم" },
  { id: "man", label: "السيد", verb: "يتشرف", suffix: "ه" },
  { id: "woman", label: "السيدة", verb: "تتشرف", suffix: "ها" },
];
export const findHost = (id) => HOSTS.find((h) => h.id === id) || HOSTS[0];

// صلة صاحب المناسبة بصاحب الدعوة. بنت (f) ولا ولد (m). الفاضي = بلا صلة
export const RELATIONS = { f: ["ابنة", "كريمة", "أميرة", "حفيدة"], m: ["ابن", "نجل", "حفيد"] };

// «ابنة» + «هم» = «ابنتهم»، «نجل» + «ها» = «نجلها»
export function withPronoun(rel, hostId) {
  if (!rel) return "";
  const base = rel.endsWith("ة") ? rel.slice(0, -1) + "ت" : rel;
  return base + findHost(hostId).suffix;
}

// بنت ولا ولد: في الأفراح من الجهة، في الباقي من الخانة
export const genderOf = (c) => (findOccasion(c.occasion).family ? (c.side === "groom" ? "m" : "f") : c.gender === "m" ? "m" : "f");

// الجملة الأساسية في الدعوة. ترجع ثلاث قطع: قبل الاسم، الاسم (بخط كبير)، وبعده
export function composeInvite(c) {
  const occ = findOccasion(c.occasion);
  if (occ.free) return { lead: c.body || "", name: c.name || "", tail: "" };
  const host = findHost(c.hostType);
  const who = [host.label, c.host].filter(Boolean).join(" ");
  const rel = withPronoun(c.relation, c.hostType);
  const lead = `${host.verb} ${who} بدعوتكم لحضور ${occ.phrase}${rel ? ` ${rel}` : ""}`;
  return { lead, name: c.name || "", tail: "وذلك بمشيئة الله تعالى" };
}

// سطر قصير للعناوين ورسالة واتساب: «حنة» + اسم صاحبة المناسبة
export function shortTitle(c) {
  const occ = findOccasion(c.occasion);
  return occ.free ? c.title || c.name || "دعوة خاصة" : `${occ.phrase} ${c.name}`.trim();
}

// ===== إطار العنوان («أفراح عائلة ...») =====
// الشكل: مسار SVG على مقاس 300×100 (فاضي = خطوط ذهبية بس، بلا إطار)
export const FRAME_SHAPES = [
  { id: "cartouche", label: "زخرفة", path: "M6 50 Q26 50 36 30 Q46 8 78 8 H222 Q254 8 264 30 Q274 50 294 50 Q274 50 264 70 Q254 92 222 92 H78 Q46 92 36 70 Q26 50 6 50 Z" },
  { id: "arch", label: "قوس", path: "M16 96 V60 C16 38 52 34 92 28 C122 23 140 16 150 3 C160 16 178 23 208 28 C248 34 284 38 284 60 V96 Z" },
  { id: "oval", label: "بيضاوي", path: "M150 6 C232 6 294 26 294 50 C294 74 232 94 150 94 C68 94 6 74 6 50 C6 26 68 6 150 6 Z" },
  { id: "ribbon", label: "شريطة", path: "M8 16 H292 L274 50 L292 84 H8 L26 50 Z" },
  { id: "lines", label: "خطوط بس", path: "" },
];
// اللون: تعبئة الإطار ولون الكتابة عليه (متقاربين في التباين باش العنوان يتقرا)
export const FRAME_COLORS = [
  { id: "sage", label: "زيتوني", fill: "#7F9174", ink: "#FFFFFF" },
  { id: "rose", label: "وردي عتيق", fill: "#A86B74", ink: "#FFFFFF" },
  { id: "wine", label: "عنابي", fill: "#6B2A38", ink: "#F3E2C0" },
  { id: "navy", label: "كحلي", fill: "#24324F", ink: "#F3E2C0" },
  { id: "ivory", label: "عاجي", fill: "#F7F1E6", ink: "#6E4A25" },
  { id: "blush", label: "وردي فاتح", fill: "#F3E1DF", ink: "#7A4A50" },
  { id: "emerald", label: "زمردي", fill: "#1F5A48", ink: "#F3E2C0" },
  { id: "black", label: "أسود", fill: "#1E1C1B", ink: "#E6CF9A" },
  { id: "white", label: "أبيض", fill: "#FFFFFF", ink: "#6E4A25" },
  { id: "champagne", label: "شمبانيا", fill: "#E9D9BC", ink: "#5E4422" },
  { id: "sky", label: "سماوي", fill: "#9DB4C8", ink: "#FFFFFF" },
  { id: "lilac", label: "ليلكي", fill: "#B9A6C9", ink: "#FFFFFF" },
];
// ألوان القوالب: كل قالب عنده tones (أسماء من هني)، وهي لون الأسماء والعناوين في الدعوة (ink).
// base وdeep وsoft: اللون نفسه وأغمق منه وخلفية فاتحة. dot الدائرة الصغيرة في المحرر.
const tone = (label, base, deep, soft, ink, on) => ({ label, dot: base, base, deep, soft, ink, on });
const CREAM = "#F6EBD6";
const DARK = "#3E2C22";
export const TONES = {
  wine: tone("عنابي", "#6B2A38", "#3E1620", "#F7EFEA", "#6B2A38", CREAM),
  rose: tone("وردي عتيق", "#A86B74", "#7A4550", "#FBF1F0", "#8A4F5A", "#FFFFFF"),
  blush: tone("وردي فاتح", "#EBCFCC", "#C99A97", "#FDF6F5", "#8A5560", DARK),
  sage: tone("زيتوني", "#7F9174", "#56664D", "#F5F6F0", "#4D6646", "#FFFFFF"),
  emerald: tone("زمردي", "#1F5A48", "#0F3328", "#F2F5F1", "#1F5A48", CREAM),
  navy: tone("كحلي", "#24324F", "#121A2C", "#F3F4F7", "#24324F", CREAM),
  blue: tone("أزرق", "#6E87A6", "#3E5674", "#F2F5F9", "#3E5674", "#FFFFFF"),
  sky: tone("سماوي", "#C4D4E2", "#8EA6BC", "#F5F8FB", "#4A6681", DARK),
  lilac: tone("ليلكي", "#D3C6DE", "#9C88B1", "#F8F5FA", "#6A5683", DARK),
  ivory: tone("عاجي", "#F2EADB", "#D9CBB0", "#FBF8F2", "#6E4A25", DARK),
  champagne: tone("شمبانيا", "#E3D2B2", "#BFA57A", "#FAF6EE", "#5E4422", DARK),
  gold: tone("ذهبي", "#B49660", "#8C7140", "#FAF6EE", "#6E5630", "#FFFFFF"),
  terracotta: tone("طوبي", "#A65A42", "#6E3626", "#FAF3EF", "#8A4532", CREAM),
  black: tone("أسود", "#24211F", "#0E0D0C", "#F6F3EE", "#24211F", "#E6CF9A"),
  silver: tone("فضي", "#C9CDD2", "#8E949B", "#F6F7F8", "#4A5058", DARK),
  peach: tone("خوخي", "#F2C4A8", "#D08F6B", "#FDF5F0", "#8A5236", DARK),
  white: tone("أبيض", "#FFFFFF", "#D9D6D0", "#FBFAF8", "#5E4A3A", DARK),
};
// اللون اللي يتطبق: لو اللون المختار مش من ألوان القالب، ناخذوا الأول
export const toneOf = (t, id) => (t?.tones ? TONES[t.tones.includes(id) ? id : t.tones[0]] : null);
// صور القالب بالمقاس المناسب
// لو القالب بألوان، ناخذوا صور اللون المختار
export function imagesFor(t, tone) {
  const v = t.variants?.[tone] || (t.variants && t.variants[t.tones[0]]);
  const imgs = v ? { closed: v.closed, open: v.open } : t.images || {};
  return Object.fromEntries(Object.entries(imgs).map(([k, x]) => [k, photo(x)]));
}
export const creditsFor = (t, tone) => (t.variants?.[tone] || {}).credits || t.credits || null;

// اللمسة (الحافة والختم والزخرفة): ذهبية ولا فضية. light وdark للمعة في الختم والخطوط
export const FRAME_EDGES = [
  { id: "gold", label: "ذهبية", color: "#A88A52", light: "#EAD7A4", dark: "#7A5C2A" },
  { id: "silver", label: "فضية", color: "#A3A9B1", light: "#EEF0F3", dark: "#6E747C" },
];
export const findEdge = (id) => FRAME_EDGES.find((f) => f.id === id) || FRAME_EDGES[0];
export const findShape = (id) => FRAME_SHAPES.find((f) => f.id === id) || FRAME_SHAPES[0];
export const findColor = (id) => FRAME_COLORS.find((f) => f.id === id) || FRAME_COLORS[0];

// خط الأسماء والعناوين. gf: اسمه في Google Fonts (نحملوه بس لو الزبون اختاره)
export const FONTS = [
  { id: "ruqaa", label: "رقعة", family: "Aref Ruqaa", gf: "Aref+Ruqaa:wght@700" },
  { id: "naskh", label: "نسخ", family: "Amiri", gf: "Amiri:wght@700" },
  { id: "kufi", label: "كوفي", family: "Reem Kufi", gf: "Reem+Kufi:wght@600" },
  { id: "modern", label: "عصري", family: "El Messiri", gf: "El+Messiri:wght@600" },
  { id: "fakhm", label: "فخم", family: "Rakkas", gf: "Rakkas" },
  { id: "marah", label: "مرح", family: "Marhey", gf: "Marhey:wght@600" },
];
export const findFont = (id, t) => FONTS.find((f) => f.id === id) || FONTS.find((f) => f.id === t?.font) || FONTS[0];

// الحركة اللي في الخلفية بعد ما تنفتح الدعوة
export const EFFECTS = [
  { id: "petals", label: "بتلات ورد" },
  { id: "gold", label: "لمعة ذهب" },
  { id: "stars", label: "نجوم" },
  { id: "confetti", label: "قصاصات ملونة" },
  { id: "none", label: "بلا" },
];
// القوالب القديمة بالصور كانت ديما بالورد اللي يطيح، و«هادي» بلاش
export const effectOf = (c, t) => (EFFECTS.some((e) => e.id === c.effect) ? c.effect : t?.effect || (t?.id === "hadi" ? "none" : "petals"));

// تنبيهات جاهزة (يختار منهم، ويقدر يكتب غيرهم)
export const NOTE_PRESETS = [
  "منعاً للإحراج، جنة الأطفال منازلهم",
  "التصوير ممنوع منعاً باتاً",
  "الأبيض بجميع درجاته لا يليق إلا بالعروسة",
  "الرجاء حضور المدعوين فقط",
  "نرجو الحضور قبل الموعد بنص ساعة",
];

// أسماء الليالي الجاهزة لو زاد أكثر من ليلة
export const EVENT_PRESETS = ["ليلة الحنة", "السهرية", "ليلة الزفة", "المحضر", "الجياب", "العشاء", "الصبحية"];

// الموسيقى: الزبون يختار وحدة من هني، ولا يرفع أغنيته (music = "upload"، والملف في KV عند الـWorker).
// نحطوا ملفات بلا حقوق في public/music/ ونزيدوها هني.
export const MUSIC = [
  // { id: "canon", name: "كانون (هادي)", file: "/music/canon.mp3" },
];
// حد الأغنية المرفوعة: 4 ميجا (دقيقتين لثلاث بجودة عادية)، وتبدا من الثانية اللي يختارها
export const MUSIC_MAX = 4 * 1024 * 1024;
export const MUSIC_START_MAX = 900;

// المحتوى اللي يبدا بيه المحرر: فاضي، بلا أسماء. المثال والمعاينة يحطوا [ ... ] مكان الفاضي (placeholders تحت)
export function sampleContent(templateId) {
  const t = TEMPLATES.find((x) => x.id === templateId);
  return {
    template: templateId,
    occasion: "zifaf",
    title: "", // عنوان صغير فوق (اختياري)
    frameShape: "cartouche",
    // لون الإطار يبدا بنفس لون القالب لو موجود في الإطارات
    frameColor: t?.dark ? "navy" : FRAME_COLORS.some((f) => f.id === t?.tones?.[0]) ? t.tones[0] : "sage",
    frameEdge: "gold",
    tone: t?.tones?.[0] || "", // لون القالب
    effect: t?.effect || "", // الحركة في الخلفية
    font: t?.font || "", // خط الأسماء
    hostType: "family",
    host: "",
    side: "bride", // bride = من أهل العروسة، groom = من أهل العريس
    gender: "f", // للتخرج وعيد الميلاد
    relation: "ابنة",
    name: "",
    intro: "", // سطر شعري اختياري قبل الجملة
    body: "", // نص الدعوة العادية
    events: [{ name: "", date: "", time: "20:00", venue: "", address: "", map: "" }],
    countdown: 0,
    notes: [NOTE_PRESETS[0], NOTE_PRESETS[1]],
    verse: true,
    dua: false,
    closing: "حضوركم يتم لنا الفرح والسرور",
    music: "",
    musicStart: 0,
    wishes: true, // سجل التهاني (في القوالب الكاملة)
    // كل معزوم برابط فيه اسمه: يتحدد قبل الدفع بس، وبعد التأكيد ما يتبدلش
    guestsOn: false,
    guests: [],
  };
}

// مكان الأسماء الفاضية في المثال والمعاينة: [اسم العروسة]، [اسم العائلة]... الدعوة الحقيقية ما فيهاش هذا.
// demo: «معاينة» القالب من المعرض، نعبوا حتى العنوان والقاعة باش يبان القالب كامل
export function placeholders(c, { demo = false } = {}) {
  const occ = findOccasion(c.occasion);
  const blank = (v) => typeof v !== "string" || v.trim() === "";
  const out = { ...c, events: (c.events || []).map((e) => ({ ...e })) };
  const nameLabel = occ.family ? (c.side === "groom" ? "اسم العريس" : "اسم العروسة") : "الاسم";
  if (occ.free) {
    if (blank(out.body)) out.body = "[نص الدعوة]";
  } else {
    if (blank(out.name)) out.name = `[${nameLabel}]`;
    if (blank(out.host)) out.host = c.hostType === "family" || !c.hostType ? "[اسم العائلة]" : "[الاسم]";
  }
  if (demo) {
    if (blank(out.title)) out.title = occ.family ? "أفراح [اسم العائلة]" : occ.phrase || "[عنوان صغير]";
    for (const e of out.events) {
      if (blank(e.venue)) e.venue = "[اسم القاعة]";
      if (blank(e.address)) e.address = "[المدينة]";
    }
  }
  return out;
}
export const isPlaceholder = (v) => /^\[.*\]$/.test(String(v || "").trim());

// الحدود: نفسها في المحرر وفي الـWorker
export const LIMITS = { text: 80, long: 400, events: 6, notes: 8, guests: 300, guest: 60 };
