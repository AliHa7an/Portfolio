type Job = {
  company: string;
  role: string;
  period: string;
  location: string;
  bullets: string[];
  stack: string[];
};

export const jobs: Job[] = [
  {
    company: "MateFi",
    role: "Applied AI Engineering Lead (Software Developer)",
    period: "Oct 2025 – Present",
    location: "Remote",
    bullets: [
      "Lead applied AI and full-stack development for a private legal-services operations platform spanning web and mobile.",
      "Built retrieval-augmented generation (RAG) chatbots with human handoff, Model Context Protocol (MCP) integrations, and AI agents for digital-product sales.",
      "Built WhatsApp bots and Vapi voice agents that can take actions in web apps.",
      "Built sales tracking, operational monitoring, and dynamic dashboards backed by Google BigQuery.",
      "Integrated mobile payments for Lisa Law and built Python features for the MateFi personal finance app.",
    ],
    stack: ["AI agents", "RAG", "MCP", "BigQuery", "Vapi", "WhatsApp", "Python", "Mobile payments"],
  },
  {
    company: "FourthD Inc.",
    role: "AI & Full-Stack Engineering Lead (Full Stack Developer)",
    period: "Jul 2023 – Oct 2025",
    location: "Lahore, Pakistan · On-site",
    bullets: [
      "Led AI and full-stack delivery for web and mobile client products.",
      "Built AI agents and agentic workflows on OpenAI APIs that carry out multi-step tasks inside client products.",
      "Shipped AI chatbots and Vapi voice bots, including custom AI sales assistants that improved lead qualification and engagement by over 25%.",
      "Architected microservices in NestJS, Node, TypeScript & Express for modular, independently deployable services.",
      "Cut deployment time from hours to under 15 minutes via Azure DevOps and GitHub Actions pipelines.",
      "Shipped React Native apps to iOS & Android with in-app subscriptions through TestFlight and Play Console.",
    ],
    stack: ["AI agents", "Agentic workflows", "Chatbots", "Vapi voice bots", "OpenAI", "Next.js", "NestJS", "React Native", "Azure", "AWS"],
  },
  {
    company: "HCR International / EdgeLabs",
    role: "Full Stack Developer",
    period: "Aug 2022 – Oct 2023",
    location: "Remote",
    bullets: [
      "Delivered full-stack web and mobile apps in React, Next.js, React Native (Expo), NestJS, and Node.",
      "Cut API response times 35% with Redis caching and standardized environments via Docker.",
      "Operated services on AWS (EC2, S3, RDS, Lambda) and DigitalOcean; frontends on Vercel and Cloudflare Pages.",
      "Led development of Miindset and Influence Network, built REST and GraphQL APIs, and integrated Stripe and Twilio.",
    ],
    stack: ["React", "NestJS", "AWS", "Redis", "Docker", "Cloudflare"],
  },
  {
    company: "Creative Heads",
    role: "Full Stack Developer · Part-Time",
    period: "May 2021 — Apr 2023",
    location: "Remote",
    bullets: [
      "Lead Developer on MERN stack apps, owning frontend and backend with strong test coverage via SonarCloud.",
      "Configured AWS infrastructure and integrated Zoho tools for CRM and business workflows.",
    ],
    stack: ["MongoDB", "Express", "React", "Node.js", "AWS", "Zoho"],
  },
  {
    company: "BitSol Technologies",
    role: "Web Engineer (Full-Stack Development)",
    period: "Dec 2020 – Aug 2022",
    location: "Islamabad, PK",
    bullets: [
      "Built production apps in Node, NestJS, and React; designed GraphQL APIs for improved data fetching.",
      "Tuned MongoDB and PostgreSQL schemas for read-heavy workloads; configured AWS autoscaling.",
      "Shipped client products: ipgen.io, ahoyoncall.com, and bosss.com.",
    ],
    stack: ["NestJS", "GraphQL", "PostgreSQL", "MongoDB", "AWS"],
  },
  {
    company: "ATechSight",
    role: "Full Stack Developer · Part-Time",
    period: "Jul 2018 — Jun 2020",
    location: "Remote",
    bullets: [
      "Integrated Facebook, Instagram, and Stripe APIs for social auth, media ingestion, and secure payments.",
      "Delivered robust API layers with retry logic supporting app.getspectacle.com.",
    ],
    stack: ["Node.js", "Stripe", "Facebook API", "Instagram API"],
  },
];

type Project = {
  title: string;
  blurb: string;
  url: string;
  domain: string;
  tags: string[];
  accent: string;
  category: string;
  hideLink?: boolean;
};

export const projects: Project[] = [
  {
    title: "Miindset",
    blurb:
      "Mental well-being product with 24/7 AI-powered support — a comprehensive companion for everyday mental health.",
    url: "",
    domain: "app.miindset.com",
    tags: ["Next.js", "NestJS", "PostgreSQL", "AWS", "AI"],
    accent: "from-rose-500/30 to-orange-400/20",
    category: "AI · Health",
    hideLink: true,
  },
  {
    title: "Lisa Law",
    blurb:
      "AI-powered legal assistant — 24/7 guidance, resources, and ready-to-send notices for everyday users on iOS & Android.",
    url: "https://play.google.com/store/apps/details?id=com.legalresource.lisalaw",
    domain: "Google Play Store",
    tags: ["React Native", "Node.js", "AI"],
    accent: "from-violet-500/30 to-indigo-400/20",
    category: "AI · Mobile",
  },
  {
    title: "Stadium People Jobs",
    blurb:
      "Event-staffing platform for U.S. stadiums — AI recruitment, mobile shift scheduling, integrated payroll.",
    url: "https://jobs.stadiumpeople.com",
    domain: "jobs.stadiumpeople.com",
    tags: ["React", "Node.js", "AI"],
    accent: "from-emerald-500/30 to-teal-400/20",
    category: "Marketplace",
  },
  {
    title: "Log.Fish",
    blurb:
      "Cross-platform fishing log with one-tap catch logging tied to NOAA conditions and AI-powered insights.",
    url: "https://log.fish",
    domain: "log.fish",
    tags: ["React Native", "Node.js", "NOAA APIs", "AI"],
    accent: "from-sky-500/30 to-cyan-400/20",
    category: "Mobile · AI",
  },
  {
    title: "PNP Community (Careflair)",
    blurb:
      "Australian NDIS directory connecting participants with registered service providers and a community forum.",
    url: "https://careflair.com.au/",
    domain: "careflair.com.au",
    tags: ["Next.js", "NestJS", "PostgreSQL"],
    accent: "from-amber-500/30 to-yellow-400/20",
    category: "Healthcare",
  },
  {
    title: "Seek My Service Admin",
    blurb:
      "Admin interface on the U.S. DoD Defense Travel System (DTA / ROA modules) — managing permissions, profiles, trips, and invoices.",
    url: "",
    domain: "admin-dta.seekmyservice.com",
    tags: ["React", "Node.js", "Enterprise"],
    accent: "from-slate-500/30 to-zinc-400/20",
    category: "Government · Admin",
    hideLink: true,
  },
  {
    title: "Influence Network",
    blurb:
      "Influencer management suite with Chrome extension, React, NestJS, Next.js, PostgreSQL — deployed on AWS Elastic Beanstalk / EC2 / serverless.",
    url: "https://influencenetwork.com/",
    domain: "influencenetwork.com",
    tags: ["React", "NestJS", "Next.js", "AWS"],
    accent: "from-pink-500/30 to-rose-400/20",
    category: "SaaS",
  },
  {
    title: "Vonza",
    blurb:
      "All-in-one platform for creators — courses, digital products, community, funnels, e-commerce, email/SMS, CRM, website builder, AI-powered.",
    url: "https://vonza.com",
    domain: "vonza.com",
    tags: ["Next.js", "Node.js", "AI"],
    accent: "from-fuchsia-500/30 to-purple-400/20",
    category: "Creator SaaS",
  },
  {
    title: "AhoyOnCall",
    blurb:
      "Healthcare communication & telehealth platform for on-demand shifts and provider calls.",
    url: "",
    domain: "ahoyoncall.com",
    tags: ["NestJS", "React", "Twilio"],
    accent: "from-blue-500/30 to-indigo-400/20",
    category: "Healthcare",
    hideLink: true,
  },
  {
    title: "IPGen",
    blurb:
      "Patent lifecycle management platform with social and collaboration features for IP teams.",
    url: "https://ipgen.io/",
    domain: "ipgen.io",
    tags: ["NestJS", "GraphQL", "PostgreSQL"],
    accent: "from-cyan-500/30 to-blue-400/20",
    category: "Legal · SaaS",
  },
  {
    title: "Bosss",
    blurb:
      "Business management and operations solution — workflows, teams, and day-to-day ops in one product.",
    url: "",
    domain: "bosss.com",
    tags: ["Node.js", "MongoDB", "React"],
    accent: "from-orange-500/30 to-amber-400/20",
    category: "Business · SaaS",
    hideLink: true,
  },
];