"use client";

import { useState } from "react";
import { BlogCard, type PostSummary } from "../components/BlogCards";
import type { BlogCategory } from "../story/blog";

type Filter = "All articles" | BlogCategory;

export default function BlogExplorer({posts,categories}:{posts:PostSummary[];categories:BlogCategory[]}) {
  const [query,search]=useState("");
  const filters=["All articles",...categories] as const;
  const [category, setCategory] = useState<Filter>("All articles");
  const terms=query.trim().toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const visible=posts.filter(post=>{
    const haystack=[post.title,post.slug,post.excerpt,post.category].join(" ").toLowerCase();
    return (category==="All articles" || post.category===category) && terms.every(term=>haystack.includes(term));
  });
  return (
    <>
      <input className="journal-search mb-5 w-full rounded-xl border border-line-strong bg-surface px-5 py-4" aria-label="Search articles" placeholder="Search articles, e.g. AWS, chatbots or CRM" type="search" value={query} onChange={e=>search(e.target.value)} />
      <div className="blog-filters mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter articles by topic">
        {filters.map((filter) => (
          <button
            type="button"
            key={filter}
            aria-pressed={category === filter}
            className={`blog-filter rounded-full border px-4 py-2 text-sm font-medium transition-colors ${category === filter ? "blog-filter-active border-accent bg-accent text-on-accent" : "border-line-strong bg-surface text-fg-soft hover:border-accent hover:text-fg"}`}
            onClick={() => setCategory(filter)}
          >
            {filter}
          </button>
        ))}
      </div>
      <p className="mb-5 text-sm text-muted" role="status">{visible.length} {visible.length === 1 ? "article" : "articles"}</p>
      {!visible.length && <button className="btn btn-quiet" onClick={()=>{search(""); setCategory("All articles")}}>Clear filters</button>}
      <div className="blog-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((post) => <BlogCard key={post.slug} post={post} titleLevel={2} />)}
      </div>
    </>
  );
}
