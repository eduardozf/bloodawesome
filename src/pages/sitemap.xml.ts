import { projects, updated } from "../lib/projects"
import { SITE, text } from "../lib/markdown"
const url = (path: string, date: string) => `<url><loc>${SITE}${path}</loc><lastmod>${date.slice(0, 10)}</lastmod></url>`
export const GET = () => text(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[url("/", updated), ...projects.map(p => url(`/p/${p.id}/`, p.pushed))].join("\n")}
</urlset>`, "application/xml")
