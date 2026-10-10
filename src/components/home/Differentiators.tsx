import { LayoutDashboard, Settings2, Tag } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";

const items = [
  {
    icon: Settings2,
    title: "نرتبوا ونشغّلوا، مش بس نصمموا",
    text: "أغلب الناس يسلموك لوجو ويمشوا. احنا نرتبولك كمان كيف توصلك الطلبات، كيف تردّ، كيف تاخذ الحجز، وكيف يدفعلك الزبون.",
  },
  {
    icon: LayoutDashboard,
    title: "تتابع مشروعك مرحلة بمرحلة",
    text: "عندك مساحة خاصة تشوف فيها وين وصلنا، شن نحتاجوا منك، والملفات. وما نكملوا مرحلة لين تعتمدها.",
  },
  {
    icon: Tag,
    title: "أسعار معلنة من البداية",
    text: "الباقات وأسعارها منشورة هنا في الموقع. تعرف شن تاخذ وبقداش قبل ما تحكي معانا.",
  },
];

export function Differentiators() {
  return (
    <Section
      id="why"
      eyebrow="ليش HYBARA"
      title="الشكل الحلو بروحه ما يجيبش زبائن"
      lead="نبنيلك شكل يليق بمشروعك، ونظام يخلي الزبون يوصلك ويطلب ويدفع بسهولة."
    >
      <ul className="grid gap-4 md:grid-cols-3">
        {items.map((it, i) => (
          <Card as="li" key={it.title} className="relative">
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-md border border-line">
                <Icon icon={it.icon} className="size-5" />
              </span>
              <span aria-hidden="true" className="en text-sm text-sub">
                0{i + 1}
              </span>
            </div>
            <h3 className="mt-5 text-xl font-bold text-ink">{it.title}</h3>
            <p className="mt-2 text-[15px] text-sub">{it.text}</p>
          </Card>
        ))}
      </ul>
    </Section>
  );
}
