import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/login", "/signup", "/dashboard", "/assistants", "/contact-list", "/campaigns", "/incoming-calls", "/knowledge-bases", "/phone-number", "/call-history", "/pricing", "/test"] } };
}
