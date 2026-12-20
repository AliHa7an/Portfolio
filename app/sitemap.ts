import type { MetadataRoute } from "next";

import { blogPosts } from "./story/blog";

const baseUrl = "https://alihexan.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: baseUrl,

      changeFrequency: "monthly",
      priority: 1,
    },
    ...["about","contact","privacy","disclaimer","site-map"].map(path=>({url:baseUrl+"/"+path})),
    { url: `${baseUrl}/blog`, changeFrequency: "weekly", priority: 0.8 },
    ...blogPosts.map(post => ({ url: `${baseUrl}/blog/${post.slug}`, lastModified:post.published, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${baseUrl}/world`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/fbprivacypolicy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${baseUrl}/fbdatadeletion`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
