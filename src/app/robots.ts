import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/staff", "/visit/", "/api/"],
    },
    sitemap:
      (process.env.BETTER_AUTH_URL ?? "http://127.0.0.1:4320") + "/sitemap.xml",
  };
}
