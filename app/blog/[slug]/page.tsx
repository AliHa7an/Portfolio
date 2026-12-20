import AutomationCalculator from "../../components/AutomationCalculator";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock3 } from "lucide-react";
import { BlogCover, BlogCard, coverIndex } from "../../components/BlogCards";
import { blogPosts, getBlogPost, summary, readingTime, type BlogPost } from "../../story/blog";

const root = "https://alihexan.com";
const urlFor = (post:BlogPost)=>root+"/blog/"+post.slug;
const imageFor = (post:BlogPost)=>root+"/studio/display-"+coverIndex(post.category,post.slug)+".webp";
const author = {"@type":"Person",name:"Ali Hassan",url:root+"/about","@id":root+"/#ali"};
function schema(post:BlogPost) {
  return JSON.stringify({"@context":"https://schema.org","@graph":[
    {"@type":"BlogPosting",headline:post.title,description:post.excerpt,articleSection:post.category,
      inLanguage:"en",url:urlFor(post),mainEntityOfPage:urlFor(post),author,image:[imageFor(post)],
      datePublished:post.published,citation:post.reference?.href},
    {"@type":"BreadcrumbList",itemListElement:[
      {"@type":"ListItem",position:1,name:"Portfolio",item:root+"/"},
      {"@type":"ListItem",position:2,name:"Engineering journal",item:root+"/blog"},
      {"@type":"ListItem",position:3,name:post.title,item:urlFor(post)}
    ]}
  ]}).replace(/</g,"\\u003c");
}
type RouteProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const post = getBlogPost((await params).slug);
  if (!post) return { title: "Article not found — Ali Hassan" };

  return {
    title: `${post.title} — Ali Hassan`,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.excerpt,
      url:urlFor(post),section:post.category,images:[imageFor(post)],authors:[author.name],publishedTime:post.published },
    twitter: {card:"summary_large_image",title:post.title,description:post.excerpt,images:[imageFor(post)]},
  };
}

export default async function BlogArticle({ params }: RouteProps) {
  const post = getBlogPost((await params).slug);
  if (!post) notFound();
  const i=blogPosts.indexOf(post);
  const related = blogPosts.slice(i+1).concat(blogPosts.slice(0,i))
    .sort((a,b)=>Number(b.category===post.category)-Number(a.category===post.category)).slice(0,2);
  const service = post.slug==="aws-deployment-rollback" ? "AWS deployment" :
    ({"AI engineering":"AI agent","Chatbots":"chatbot","Automation":"automation","Full stack":"web app",
      "Mobile development":"mobile app","Web performance":"website","E-commerce":"online store"})[post.category];

  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:schema(post)}}/>
      <Link href="/blog" className="link text-sm font-medium text-muted">All articles</Link>
      <article className="blog-article mx-auto mt-7 max-w-3xl">
        <header>
          <p className="flex flex-wrap items-center gap-3 text-sm text-muted">
            <span className="font-semibold text-accent">{post.category}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5"><Clock3 size={15} aria-hidden />{readingTime(post)} min read</span>
          </p>
          <p className="mt-3 text-sm text-muted">By <Link href="/about" className="link">Ali Hassan</Link>{post.published && <> · <time dateTime={post.published}>{new Date(post.published).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})}</time></>}</p>
          <h1 className="display mt-5 text-[clamp(2.5rem,6.5vw,4.8rem)]">{post.title}</h1>
          <p className="mt-6 text-lg leading-relaxed text-fg-soft sm:text-xl">{post.intro}</p>
        </header>
        <div className="my-9 overflow-hidden rounded-xl border border-line">
          <BlogCover category={post.category} slug={post.slug}/>
        </div>
        {post.slug==="ai-automation-roi" && <AutomationCalculator/>}
        {post.slug==="ai-chatbot-for-website" && <aside className="mb-8 rounded-xl border border-line bg-surface p-6">
          <h2 className="text-xl font-semibold">Try a service enquiry</h2>
          <p className="my-3 text-fg-soft">Try typing “I need a chatbot” and see which details the studio assistant collects. This example uses catalogue rules and prepares a WhatsApp draft for review.</p>
          <Link className="link underline" href="/contact">Try the assistant</Link>
        </aside>}
        <nav aria-label="Article contents" className="blog-toc mb-12 rounded-xl border border-line bg-surface p-5">
          <h2 className="font-semibold text-fg">In this article</h2>
          <ol className="mt-3 grid gap-2 text-fg-soft">
            {post.sections.map((section, index) => (
              <li key={section.title}><a className="link" href={`#topic-${index + 1}`}>{section.title}</a></li>
            ))}
          </ol>
        </nav>
        <div className="blog-article-body blog-article-copy space-y-12 text-lg leading-[1.85] text-fg-soft">
          {post.sections.map((section, index) => (
            <section id={`topic-${index + 1}`} key={section.title} className="blog-article-section scroll-mt-28">
              <h2 className="font-display mb-4 text-2xl font-semibold leading-tight text-fg sm:text-3xl">{section.title}</h2>
              {section.paragraphs.map((paragraph) => <p className="mb-4" key={paragraph}>{paragraph}</p>)}
              {section.sample && <pre className="my-6 max-w-full overflow-x-auto whitespace-pre-wrap wrap-anywhere rounded-xl border border-line bg-surface p-5 font-mono text-sm leading-7 text-fg">{section.sample}</pre>}
              {section.checklist && (
                <ul className="blog-checklist mt-5 list-disc space-y-2 rounded-xl border border-line bg-surface py-5 pl-10 pr-5 text-base marker:text-accent">
                  {section.checklist.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </section>
          ))}
          <aside className="blog-takeaway rounded-xl border border-line-strong bg-surface p-6">
            <h2 className="mb-2 text-sm font-semibold tracking-wide text-accent">Key takeaway</h2>
            <p className="text-lg text-fg">{post.takeaway}</p>
            {post.reference && <p className="mt-5 text-base">Further reading · <a className="link underline" href={post.reference.href} target="_blank" rel="noopener noreferrer">{post.reference.label}</a></p>}
          </aside>
        </div>
      </article>
      <section className="mt-16 border-t border-line pt-10">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-3xl font-semibold">Keep reading</h2>
          <Link className="btn btn-quiet" href="/blog">All articles</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {related.map((item) => <BlogCard key={item.slug} post={summary(item)}/>)}
        </div>
      </section>
      <section className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface p-6">
        <div>
          <h2 className="font-display text-2xl font-semibold">Discuss your {service} project</h2>
          <p className="mt-2 text-fg-soft">Tell me what you want to build and where you need help.</p>
        </div>
        <Link href="/contact" className="btn btn-primary">Start a conversation</Link>
      </section>
    </div>
  );
}
