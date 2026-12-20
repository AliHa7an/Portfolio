import {topics} from "../story/topics";
import Link from "next/link";
import { blogPosts, summary } from "../story/blog";
import { BlogCard } from "./BlogCards";

export default function BlogSection() {
  return (
    <section id="blog" className="section border-y border-line bg-bg">
      <div className="container-x">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5 md:mb-14">
          <header className="max-w-[45rem]">
            <h2 className="display text-[clamp(2.25rem,5.2vw,4rem)]">Engineering journal</h2>
            <p className="mt-5 max-w-[58ch] text-lg text-fg-soft">Explore AI agents, full stack development, chatbots and automation through practical examples.</p>
          </header>
          <Link href="/blog" className="btn btn-quiet">Browse all {blogPosts.length} articles</Link>
        </div>
        <nav aria-label="Popular engineering topics" className="mb-6 flex flex-wrap gap-2">
          {topics.map(topic=><Link key={topic.slug} prefetch={false} href={"/blog/"+topic.slug} className="rounded-full border border-line-strong px-4 py-2 text-sm font-semibold hover:border-accent hover:text-accent">{topic.name}</Link>)}
        </nav>
        <div className="blog-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {blogPosts.slice(0,4).map((post) => <BlogCard key={post.slug} post={summary(post)} />)}
        </div>
      </div>
    </section>
  );
}
