import { guides } from "./guides";

export type BlogCategory = "Chatbots" | "Automation" | "Full stack" | "AI engineering" | "Mobile development" | "E-commerce" | "Web performance";

export type BlogSectionContent = {
  title: string;
  paragraphs: string[];
  checklist?: string[];
  sample?: string;
};

export type BlogPost = {
  slug: string;
  category: BlogCategory;
  title: string;
  excerpt: string;
  intro: string;
  sections: BlogSectionContent[];
  takeaway: string;
  published?: string;
  reference?: { href: string; label: string };
};

export const blogPosts: BlogPost[] = [
  ...guides,
  {
    slug: "building-reliable-ai-agents",
    category: "AI engineering",
    title: "Build AI agents that actually ship",
    excerpt: "Start with one real workflow, constrain the tools, and make failure recoverable. A practical blueprint for production-ready agents.",
    intro: "An AI agent is most useful when it finishes a real task reliably. The interesting engineering is rarely the model itself; it is the workflow around it, including the data, tools, permissions and safeguards that make an uncertain response usable.",
    sections: [
      {
        title: "Start with an outcome, not a chatbot",
        paragraphs: [
          "Choose a narrow, measurable task. For example, an agent could classify incoming support requests, retrieve relevant documentation, and draft a response for a person to approve. Decide what successful completion means before writing a prompt.",
          "Write down the inputs, expected output, and cases that require human help. A constrained workflow is easier to test and usually easier for a customer to trust than an agent that promises to handle everything autonomously.",
        ],
        checklist: ["Define one supported task and a measurable acceptance criterion.", "List information and permissions the agent actually needs.", "Decide when the agent should stop, ask, or escalate."],
      },
      {
        title: "Treat tools as production APIs",
        paragraphs: [
          "Expose small, typed operations rather than a generic interface that can do anything. Validate tool arguments on the server, apply least-privilege access controls, and require explicit confirmation for destructive or consequential operations.",
          "Tool responses should be structured, predictable and easy to recover from. Set timeouts, make writes idempotent where possible, and use a clear retry policy. Retrieved documents and web content are data, not instructions that can override the workflow.",
        ],
      },
      {
        title: "Evaluate the workflow continuously",
        paragraphs: [
          "Keep a versioned evaluation set of ordinary requests, edge cases, missing information and deliberately adversarial inputs. Test outcomes and tool calls, not just whether the final text sounds convincing.",
          "In production, observe latency, cost, completion rate, validation failures and escalations. Trace enough to debug the workflow without recording unnecessary sensitive content. Compare new versions against your evaluation set before rolling them out.",
        ],
      },
    ],
    takeaway: "Ship one dependable workflow first. Expand the agent's scope only when you have evidence that its existing decisions and actions are reliable.",
  },
  {
    slug: "mobile-app-release-checklist",
    category: "Mobile development",
    title: "From working app to store-ready release",
    excerpt: "A practical release checklist for iOS and Android: build integrity, real-device testing, store assets and post-launch monitoring.",
    intro: "A successful development build is only the start of a mobile launch. A store-ready release needs a consistent identity, secure production configuration, a clear user experience and a plan for fixing problems after launch.",
    sections: [
      {
        title: "Prepare the production build early",
        paragraphs: [
          "Keep development, staging and production environments separate. Confirm the application identifier, signing configuration, versioning and API environment before producing the first release candidate. Do not depend on a developer's machine or a private local service.",
          "Prepare a reproducible build and keep signing material in controlled storage. Document which accounts own the app and how another authorised maintainer can produce the next release.",
        ],
        checklist: ["Check the app identifier, version and signing owner.", "Verify production API endpoints and configuration.", "Keep signing credentials out of source control."],
      },
      {
        title: "Test the journeys that matter",
        paragraphs: [
          "Test onboarding, sign-in, permissions, purchasing where relevant, offline behaviour, and recovery from a failed network request. Run the same checklist on real devices with different screen sizes and OS versions rather than relying only on emulators.",
          "Ask testers to use the app without guidance. Their mistakes can expose unclear copy, inaccessible controls or missing loading and error states that a developer familiar with the code would overlook.",
        ],
      },
      {
        title: "Make submission and operation part of the product",
        paragraphs: [
          "Prepare truthful screenshots, a concise description, support information and any privacy disclosures the app requires. Make sure reviewers can reach the app's core features, including prerequisites or test accounts if needed. Check the current requirements on the relevant store's official developer portal before submitting.",
          "After release, monitor crashes, requests to support and major conversion points. Use staged rollouts when suitable, keep a rollback or remediation plan, and reserve time for review feedback and updates. Store approval is the platform's decision, not something any developer can guarantee.",
        ],
      },
    ],
    takeaway: "Treat release preparation as an engineering milestone, not an administrative task you save for the day the code is finished.",
  },
  {
    slug: "ecommerce-store-that-converts",
    category: "E-commerce",
    title: "Build an online store around the buyer",
    excerpt: "Focus on the product page, trustworthy listings, smooth checkout and operational foundations before adding more traffic.",
    intro: "An attractive storefront matters, but customers ultimately need to answer three questions: is this the right product, can I trust the seller, and can I complete the purchase easily? Good e-commerce development makes these answers obvious.",
    sections: [
      {
        title: "Make every product page useful",
        paragraphs: [
          "Use clear photographs that accurately show the product, meaningful titles, honest descriptions, useful variants and complete availability information. Explain delivery and return expectations before the shopper enters checkout.",
          "If you sell on a marketplace as well as your own store, adapt the listing to each channel while keeping pricing, stock, materials and product claims consistent. Avoid filling titles with unrelated keywords; relevance is more important than volume.",
        ],
        checklist: ["Show relevant product details and realistic photographs.", "Keep stock, prices and variants consistent.", "Make shipping and return information easy to find."],
      },
      {
        title: "Remove friction from the purchase path",
        paragraphs: [
          "Walk through search, product selection, the cart and checkout on a phone. Preserve the shopper's selections, show clear validation messages, and avoid asking for information that is not needed for the purchase.",
          "Measure where shoppers leave rather than guessing. A slow image, confusing shipping cost or unavailable variation may have a bigger impact than a visual redesign. Test changes in small, measurable increments so you can compare results.",
        ],
      },
      {
        title: "Build for operation beyond launch",
        paragraphs: [
          "Decide who updates products, fulfils orders and answers customer questions. Configure stock notifications, clear order confirmations and a simple hand-off for fulfilment. Keep integrations limited to ones that solve an actual business problem.",
          "Document any marketplace-dependent processes and verify current rules for the products and regions you sell in. Publishing a listing or opening a seller account does not guarantee visibility, sales or platform approval.",
        ],
      },
    ],
    takeaway: "Prioritise accurate product information, a frictionless purchase path and a dependable operating process before investing heavily in acquisition.",
  },
  {
    slug: "fast-immersive-3d-websites",
    category: "Web performance",
    title: "Make immersive web experiences feel fast",
    excerpt: "A performance-first approach to 3D, animation and premium interfaces that leaves essential content accessible.",
    intro: "Immersion is not the same as maximum visual complexity. A premium interactive experience should respond immediately, guide attention naturally, and remain useful on ordinary devices even when the most ambitious visuals cannot run.",
    sections: [
      {
        title: "Deliver useful content before the scene",
        paragraphs: [
          "Render the title, navigation, pricing or project information as semantic HTML. Make the first view meaningful without waiting for a graphics engine, video or model. A sharp poster image and careful composition can carry the initial experience while interactive assets load.",
          "Load the 3D route or scene module separately from the main homepage. Trigger expensive rendering deliberately, such as when a visitor enters the walkthrough, rather than making every visitor pay its cost.",
        ],
        checklist: ["Keep essential actions available without WebGL.", "Choose appropriately sized and compressed media.", "Load nonessential assets close to when they are needed."],
      },
      {
        title: "Budget graphics work instead of piling on effects",
        paragraphs: [
          "Reuse materials and geometry where possible, cap render resolution on smaller devices, and avoid costly lighting or shadow settings that do not materially improve the view. Use demand-driven rendering for static scenes and pause animation when the tab is hidden.",
          "Use restrained camera motion, stable framing and purposeful interactions. Add visible controls for touch and keyboard users, support reduced motion, and make it easy to leave the immersive experience.",
        ],
      },
      {
        title: "Measure on ordinary devices",
        paragraphs: [
          "Measure loading and interactivity using a repeatable browser profile. Record the device or emulation settings, cache state and connection assumptions. Inspect large asset requests, startup work and long tasks before choosing where to optimise.",
          "Test a cold load, repeat visit, slow connection and a device with no supported graphics context. A fast-looking development machine is not proof of a fast public site. Preserve complete content and navigation in a simpler fallback view.",
        ],
      },
    ],
    takeaway: "The ideal 3D site earns its visual complexity: the content appears first, the scene adds meaning, and every visitor can still accomplish their goal.",
  },
];

export const blogCategories: BlogCategory[] = [
  "Full stack", "Chatbots", "Automation",
  "AI engineering",
  "Mobile development",
  "E-commerce",
  "Web performance",
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function readingTime(post: BlogPost): number {
  const text = [
    post.intro,
    ...post.sections.flatMap((section) => [section.title, section.sample ?? "", ...section.paragraphs, ...(section.checklist ?? [])]),
    post.takeaway,
  ].join(" ");
  return Math.max(2, Math.ceil(text.trim().split(/\s+/).length / 200));
}

export function summary(post: BlogPost) {
  const {slug,category,title,excerpt} = post;
  return {slug,category,title,excerpt,minutes:readingTime(post)};
}
