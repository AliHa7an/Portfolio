import type { Metadata } from "next";
import Link from "next/link";
import { blogCategories, blogPosts, summary } from "../story/blog";
import BlogExplorer from "./BlogExplorer";

export const metadata: Metadata = {
  title: "AI Agents, Chatbots & Full Stack Development | Ali Hassan",
  description: "Guides on AI agents, chatbots, workflow automation and full stack development, with examples for business owners and software teams.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "AI Agents, Chatbots & Full Stack Development | Ali Hassan",
    description: "Field notes on developing practical, production-ready digital products.",
    type: "website", url: "/blog", images: ["/studio/display-2.webp"],
  },
};

export default function BlogIndex() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
      <Link href="/" className="link text-sm font-medium text-muted">Portfolio</Link>
      <header className="mb-10 max-w-3xl">
        <h1 className="display mt-6 text-[clamp(3rem,7vw,6rem)]">Engineering journal</h1>
        <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-fg-soft sm:text-xl">Find a guide for your next build, from a first web app to AI agents, customer support bots and automated workflows.</p>
      </header>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
        "@context":"https://schema.org","@type":"CollectionPage",name:"Engineering journal",url:"https://alihexan.com/blog",
        mainEntity:{"@type":"ItemList",itemListElement:blogPosts.map((post,i)=>({"@type":"ListItem",position:i+1,url:"https://alihexan.com/blog/"+post.slug,name:post.title}))}
      }).replace(/</g,"\\u003c")}} />
      <BlogExplorer categories={blogCategories} posts={blogPosts.map(summary)} />
    </section>
  );
}
