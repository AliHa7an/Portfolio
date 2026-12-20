import Exhibit from "./Exhibit";
import Link from "next/link";
import { Clock3 } from "lucide-react";
import type { BlogCategory, BlogPost } from "../story/blog";

export type PostSummary = Pick<BlogPost,"slug"|"category"|"title"|"excerpt"> & { minutes: number };
const categoryScene = {
  "Chatbots": "mobile", "Automation": "deploy", "Full stack": "web",
  "AI engineering": "ai",
  "Mobile development": "mobile",
  "E-commerce": "commerce",
  "Web performance": "web",
} as const satisfies Record<BlogCategory, string>;

/** Compact, server-rendered cover and card; each product image is lazy loaded. */
export function coverIndex(category: BlogCategory,slug: string) {
  if(slug==="aws-deployment-rollback"||slug==="telegram-bot-deployment-alerts") return 4;
  return {ai:2,mobile:1,commerce:3,web:0,deploy:4}[categoryScene[category]];
}
export function BlogCover({ category,slug }: { category: BlogCategory;slug:string }) {
  const slot = coverIndex(category,slug);
  return (
    <div className="blog-cover relative flex aspect-[2.65/1] items-center justify-center overflow-hidden border-b border-line bg-bg-soft" data-scene={categoryScene[category]} aria-hidden="true">
      <Exhibit cell={slot}/>
    </div>
  );
}

export function BlogCard({ post, titleLevel = 3 }: { post: PostSummary; titleLevel?: 2 | 3 }) {
  const Heading = titleLevel === 2 ? "h2" : "h3";
  return (
    <article className="blog-card h-full overflow-hidden rounded-xl border border-line bg-surface">
      <Link prefetch={false} href={`/blog/${post.slug}`} className="blog-card-link flex h-full flex-col">
        <BlogCover category={post.category} slug={post.slug} />
        <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
          <p className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
            <span className="font-medium text-accent">{post.category}</span>
            <span className="inline-flex items-center gap-1.5"><Clock3 size={14} aria-hidden />{post.minutes} min read</span>
          </p>
          <Heading className="font-display text-[clamp(1.5rem,2.3vw,2rem)] font-semibold leading-tight tracking-tight text-fg">{post.title}</Heading>
          <p className="max-w-[56ch] flex-1 leading-relaxed text-fg-soft">{post.excerpt}</p>
          <span className="blog-card-cta mt-1 text-sm font-semibold text-accent">Read article</span>
        </div>
      </Link>
    </article>
  );
}

