// Run after npm run build. Verify the static HTML without depending on JS hydration.
const fs = require("node:fs"), assert = require("node:assert/strict");
const dir = ".next/server/app/";
const read = path => fs.readFileSync(dir+path,"utf8");
const files = fs.readdirSync(dir+"blog").filter(file=>file.endsWith(".html"));
const index = read("blog.html"), sitemap = read("sitemap.xml.body");
const titles=new Set(), descriptions=new Set(), base="https://alihexan.com";
const links = html=>Array.from(html.matchAll(/href="(\/blog\/[a-z0-9-]+)"/g),m=>m[1]);
const schema = html=>JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1]);
assert(files.length>=20);
assert.equal(new Set(links(index)).size,files.length);
assert.equal(schema(index).mainEntity.itemListElement.length,files.length);
const home=read("index.html");
assert.equal((home.match(/class="blog-card-link /g)||[]).length,4);
for(const slug of ["ai-chatbot-for-website","n8n-workflow-automation","agentic-ai-vs-workflows","ai-agents-evaluation","rest-api-retries","full-stack-developer","ai-automation-roi"])assert(links(home).includes("/blog/"+slug));
for(const path of ["about","contact","privacy","disclaimer","site-map"]){
 const html=read(path+".html");
 assert(sitemap.includes("<loc>"+base+"/"+path+"</loc>"));
 assert(html.includes('<link rel="canonical" href="'+base+'/'+path+'"'));
 assert.equal((html.match(/<h1\b/g)||[]).length,1);
 assert.equal(schema(html).url,base+"/"+path);
}
assert.equal(new Set(links(read("site-map.html"))).size,files.length);
assert(read("robots.txt.body").includes(base+"/sitemap.xml"));
assert.equal((sitemap.match(/<loc>https:\/\/alihexan.com\/blog\//g)||[]).length,files.length);
for (const file of files){
 const s=read("blog/"+file), path="/blog/"+file.slice(0,-5);
 assert(index.includes('href="'+path+'"'));
 assert(sitemap.includes("<loc>"+base+path+"</loc>"));
 assert(s.includes('<link rel="canonical" href="'+base+path+'"'));
 assert(s.includes('<meta property="og:url" content="'+base+path+'"'));
 assert(!s.includes("noindex"));
 assert.equal((s.match(/<h1\b/g)||[]).length,1);
 titles.add(s.match(/<title>(.+?)<\/title>/)[1]);
 descriptions.add(s.match(/<meta name="description" content="(.+?)"/)[1]);
 const [post,crumbs] = schema(s)["@graph"];
 assert.equal(post.url,base+path);
 assert.equal(crumbs.itemListElement.at(-1).item,post.url);
 assert(fs.existsSync("public"+new URL(post.image[0]).pathname));
 assert.equal(new Set(links(s)).size,2);
 for(const href of links(s))assert(href!==path && files.includes(href.split("/").at(-1)+".html"));
 for(const m of s.matchAll(/href="#(topic-\d+)"/g))assert(s.includes('id="'+m[1]+'"'));
}
assert.equal(titles.size,files.length);
assert.equal(descriptions.size,files.length);
console.log(files.length,"articles passed canonical, Open Graph, structured data, internal link, title, description, cover and sitemap checks.");
