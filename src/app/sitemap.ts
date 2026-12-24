import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/services", "/book"].map((path) => ({
    url: (process.env.BETTER_AUTH_URL ?? "http://127.0.0.1:4320") + path,
  }));
}
