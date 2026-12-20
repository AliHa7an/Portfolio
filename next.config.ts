import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  outputFileTracingIncludes: {"/api/chat":["./semantic/**"],"/api/whatsapp":["./semantic/**"]},
  async headers(){return ["studio","voice"].map(dir=>({source:"/"+dir+"/:file*",headers:[{key:"Cache-Control",value:"public, max-age=86400, stale-while-revalidate=604800"}]}))},
};

export default nextConfig;
