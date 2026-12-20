/** Public service catalogue. Keep rates in one place for both the written site and 3D tour. */
export const CATEGORIES = ["All", "Development", "AI & automation", "E-commerce", "App publishing", "Consulting"] as const;
export type Category = Exclude<(typeof CATEGORIES)[number], "All">;
export type Billing = "project" | "hour" | "listing" | "task" | "10 minutes";
export type Service = {
  id: string;
  category: Category;
  title: string;
  summary: string;
  rate: number | null;
  billing: Billing;
  included: string[];
  fixed?: boolean;
};
export const SERVICES: Service[] = [
  { id: "consultation", category: "Consulting", title: "1:1 technical consultation", summary: "Get practical answers on architecture, a product idea, a launch, or a blocker.", rate: 5, billing: "10 minutes", fixed: true, included: ["Direct 1:1 call", "Technical recommendations", "Clear next steps"] },
  { id: "website", category: "Development", title: "Portfolio & business websites", summary: "Responsive, polished websites that turn visitors into customers.", rate: 120, billing: "project", fixed: true, included: ["Responsive design & development", "SEO foundations", "Unlimited revisions on agreed scope"] },
  { id: "webapp", category: "Development", title: "Full-stack web applications", summary: "Production-ready dashboards, SaaS, marketplaces, and custom business systems.", rate: 25, billing: "hour", included: ["React, Next.js & NestJS", "APIs, data & authentication", "Testing and deployment"] },
  { id: "mobile", category: "Development", title: "iOS & Android app development", summary: "Cross-platform mobile apps with a thoughtful user experience and scalable backend.", rate: 300, billing: "project", included: ["React Native development", "API and backend integration", "Test builds and release planning"] },
  { id: "3d", category: "Development", title: "Interactive 3D websites", summary: "Immersive, motion-led experiences with useful interactive scenes and mobile fallbacks.", rate: 350, billing: "project", included: ["Creative direction", "Three.js interactive scenes", "Responsive and reduced-motion layouts"] },
  { id: "fix", category: "Development", title: "Bug fixes & API integrations", summary: "Resolve a specific technical problem or connect an existing product to a new API.", rate: 20, billing: "task", included: ["Issue diagnosis", "Targeted implementation", "Verification and handover"] },
  { id: "ai", category: "AI & automation", title: "AI agents & voice assistants", summary: "Qualify enquiries, check availability and book appointments with an AI agent connected to your business tools.", rate: null, billing: "project", included: ["Use-case discovery", "Tool and API integration", "Testing and deployment"] },
  { id: "chatbot", category: "AI & automation", title: "Chatbots & WhatsApp bots", summary: "Answer product questions from your catalogue, capture contact details and hand off complex requests to your team.", rate: null, billing: "project", included: ["Website or WhatsApp setup", "Knowledge base integration", "Human handoff and conversation testing"] },
  { id: "automation", category: "AI & automation", title: "AI workflow automation", summary: "Turn form entries into CRM records, route leads to the right team and schedule follow-ups.", rate: 25, billing: "hour", included: ["Workflow mapping", "Automation implementation", "Monitoring and documentation"] },
  { id: "shopify", category: "E-commerce", title: "Shopify & WooCommerce stores", summary: "Design and launch a professional storefront that makes shopping easy.", rate: 120, billing: "project", fixed: true, included: ["Storefront design", "Product and checkout setup", "Unlimited revisions on agreed scope"] },
  { id: "etsy-listing", category: "E-commerce", title: "Etsy product listings", summary: "Prepare clear, searchable listings for products you are authorized to sell.", rate: 5, billing: "listing", included: ["Listing title and description", "Tags and attributes", "Image and listing review"] },
  { id: "etsy-shop", category: "E-commerce", title: "Etsy shop setup", summary: "Get guidance on creating and configuring your shop and launch checklist.", rate: 50, billing: "task", included: ["Shop configuration guidance", "Policy checklist", "Listing template"] },
  { id: "daraz", category: "E-commerce", title: "Daraz seller onboarding", summary: "Help prepare a compliant application, set up the seller account and address review feedback.", rate: 30, billing: "task", included: ["Registration checklist", "Account setup assistance", "Review response guidance"] },
  { id: "daraz-listing", category: "E-commerce", title: "Daraz product listings", summary: "Create accurate, well-structured product listings in your seller account.", rate: 5, billing: "listing", included: ["Product details", "Categories and attributes", "Listing quality review"] },
  { id: "aws", category: "Development", title: "AWS deployment & CI/CD", summary: "Automate build, test and release steps for your application on AWS.", rate: null, billing: "project", included: ["Build pipeline", "Health checks", "Rollback plan"] },
  { id: "play", category: "App publishing", title: "Google Play Console submission", summary: "Prepare your Android release, store listing, policy declarations and review responses.", rate: 50, billing: "task", included: ["Release and listing checklist", "Submission guidance", "Review feedback assistance"] },
  { id: "apple", category: "App publishing", title: "Apple App Store submission", summary: "Prepare your iOS app for TestFlight, App Store Connect submission and app review.", rate: 100, billing: "task", included: ["TestFlight and listing setup", "Submission guidance", "Review feedback assistance"] },
  { id: "architecture", category: "Consulting", title: "Architecture & cloud consulting", summary: "Plan the right infrastructure, APIs, databases and release workflow for your product.", rate: 30, billing: "hour", included: ["Architecture assessment", "Practical recommendations", "Delivery roadmap"] },
];
export function rateLabel(service: Service) {
  if (service.rate === null) return "Custom quote";
  return `${service.fixed ? "" : "From "}$${service.rate}`;
}
export const MILESTONES = [
  { name: "Discovery & plan", percent: 20 },
  { name: "Design & implementation", percent: 40 },
  { name: "Testing & revisions", percent: 30 },
  { name: "Launch & handover", percent: 10 },
];
export const APPROVAL_NOTE = "Platform approval is not guaranteed. Etsy, Daraz, Google and Apple make their own review and eligibility decisions. Platform fees, subscriptions and third-party costs are separate.";
