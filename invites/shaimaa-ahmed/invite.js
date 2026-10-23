// بيانات الدعوة كلها هني. نبدلوا القيم هني بس، والصفحة تتبدل وحدها.
// أي قيمة "TODO" ما تظهرش في الصفحة (لين نعبيوها).
// التاريخ بالشكل 2026-12-24 والوقت بالشكل 20:00 (بتوقيت ليبيا).
// باش نشوفوا الشكل بتواريخ مثال قبل ما نعبيوها: نزيدوا ?preview في آخر الرابط.

window.INVITE = {
  bride: "شيماء",
  groom: "أحمد",
  // يطلعوا تحت الأسماء في البطاقة
  brideFamily: "ابنة السيد فرج مازوز",
  groomFamily: "TODO",

  // العد التنازلي يحسب لين هذي المناسبة
  countdownTo: "zaffa",

  events: [
    { id: "henna", name: "ليلة الحنة", date: "TODO", time: "TODO", venue: "TODO", address: "TODO", map: "TODO" },
    { id: "sahriya", name: "السهرية", date: "TODO", time: "TODO", venue: "TODO", address: "TODO", map: "TODO" },
    { id: "zaffa", name: "ليلة الزفة", date: "TODO", time: "TODO", venue: "TODO", address: "TODO", map: "TODO" },
  ],

  // نحطوا الملف الصوتي في نفس الفولدر بالاسم هذا (mp3). لو مش موجود، زر الموسيقى يختفي وحده.
  music: "music.mp3",

  // تنبيهات صغيرة تحت (اختيارية). مثلاً: "نرجو الحضور قبل الموعد بنص ساعة"
  notes: [],
};
