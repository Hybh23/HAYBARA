// خطوات طريقة الشغل وقواعد العمل بالإنجليزي. نفس شكل content/ar/process.ts
import type { processSteps as processStepsAr, workRules as workRulesAr } from "../ar/process";

export const processSteps: typeof processStepsAr = [
  { title: "Get to know your business", text: "A meeting or a call where we listen to what you do and for whom." },
  { title: "Understand the need and the goal", text: "What's missing today, and the result you want." },
  { title: "Propose the right solution", text: "A clear package with the price and timeline in writing. No surprises." },
  { title: "Plan and start building", text: "A phase schedule, with a date for every phase." },
  { title: "Review with you phase by phase", text: "You see and approve every step before we continue." },
  { title: "Deliver and launch", text: "We hand everything over and show you how to use it." },
  { title: "Follow up after launch", text: "A monthly subscription that keeps everything running and growing." },
];

export const workRules: typeof workRulesAr = [
  "Two rounds of revisions per phase",
  "3 business days to reply",
  "A major change after approval counts as a new request",
];
