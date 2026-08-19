export const profile = {
  name: "Smarth Jaswal",
  role: "Software engineer",
  location: "Gurugram, open to remote",

  hero: {
    h1: "I build the interfaces AI products need but rarely have.",
    sub: "Screens to launch an agent run, watch it stream, and review what it produced before it ships.",
    meta: ["Software engineer", "3 years in production", "Gurugram, open to remote"],
  },

  about: [
    "Three years in production front-end, with enough back-end depth to own a feature end to end rather than hand it over at the API boundary. What I spend most of my time on now is the human side of autonomous systems: the surface that launches a run, the state that survives a long one, and the point where a person signs off.",
    "I'm a founding engineer at Xneeti, where I own front-end delivery on Helix — a multi-agent platform running against live Amazon seller accounts. Jobs take minutes, fail halfway, and produce copy and images that somebody has to approve before a customer ever sees them. That constraint shapes every interface decision I make.",
    "Before that, two years at Advantage Club building reusable React and TypeScript component libraries. That's where the unglamorous parts got learned — WCAG accessibility, test coverage with React Testing Library under TDD, and leading front-end code review.",
  ],

  education: [
    {
      credential: "Post Graduate Diploma in Artificial Intelligence",
      institution: "IIT Ropar",
      period: "Aug 2024 – Aug 2025",
    },
    {
      credential: "B.Tech, Computer Science",
      institution: "Rayat and Bahra University",
      period: "2015 – 2019",
    },
  ],

  contact: {
    email: "smarthjaswal3@gmail.com",
    phone: "+91 98168 36256",
    phoneHref: "+919816836256",
    linkedin: { label: "linkedin.com/in/smarth-jaswal", href: "https://www.linkedin.com/in/smarth-jaswal" },
    github: { label: "github.com/smarthjaswal88", href: "https://github.com/smarthjaswal88" },
    resume: "/resume.pdf",
  },
} as const;
