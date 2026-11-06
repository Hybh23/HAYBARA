// أيقونات المشاريع اللي درناها، تطلع في مربعات «أول أعمالنا قريب» (WorkComingSoon.tsx).
// الصور في public/work-icons/. لو زدنا مشروع، نحطوا أيقونته هني وفي الفولدر (160×160 تكفي).
// الاسم ما يتترجمش، فنحطوه هني مرة وحدة للغتين.

export type WorkIcon = { name: string; src: string };

// تطبيقات HYBARA نفسها بس. تاج وكرستال وهيبوز مش مكانهم هني.
// الترتيب هو اللي يطلع في المربعات، من اليمين
export const workIcons: WorkIcon[] = [
  { name: "بابلاين", src: "/work-icons/babline.svg" },
  { name: "تزداني", src: "/work-icons/tazdani.svg" },
  { name: "كروتلاين", src: "/work-icons/kroutline.svg" },
  { name: "دقّة", src: "/work-icons/daqqa.svg" },
];
