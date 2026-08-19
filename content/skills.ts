export type SkillGroup = { label: string; items: readonly string[] };

export const skillGroups: readonly SkillGroup[] = [
  {
    label: "Languages",
    items: ["TypeScript", "JavaScript (ES6+)", "SQL", "HTML5", "CSS3"],
  },
  {
    label: "Frontend",
    items: [
      "React",
      "Next.js (App Router)",
      "Zustand",
      "TanStack Query",
      "Redux Toolkit",
      "Tailwind",
      "shadcn/ui",
    ],
  },
  {
    label: "Backend",
    items: ["Node", "NestJS", "Express", "REST", "SSE", "WebSockets"],
  },
  {
    label: "Data",
    items: ["PostgreSQL", "MongoDB", "Redis", "BullMQ"],
  },
  {
    label: "Cloud",
    items: ["AWS (S3, EC2)", "Azure", "Docker", "CI/CD", "Terraform"],
  },
  {
    label: "AI",
    items: ["OpenAI and Claude APIs", "prompt engineering", "LangFuse"],
  },
] as const;
