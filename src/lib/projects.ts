import data from "../../data/projects.json"

export type Project = {
  id: string; owner: string; name: string; description: string | null; category: string
  stars: number; lines: number | null; share: number | null; created: string; pushed: string
  license: string | null; release: string | null; url: string; home: string | null
  cover: { file: string; width: number; height: number } | null
}
export const projects = data.projects as Project[]
export const updated = data.updated

export const categories: [string, string][] = [
  ["apps", "Apps"], ["games", "Games"], ["media", "Media"], ["graphics", "Graphics"], ["ai", "AI"],
  ["cli", "Terminal"], ["devtools", "Dev tools"], ["systems", "Systems"], ["web", "Web"],
  ["data", "Data"], ["libraries", "Libraries"], ["learn", "Learn"], ["experiments", "Other"],
]
export const categoryName = (id: string) => categories.find(c => c[0] === id)?.[1] ?? "Other"
export const href = (p: Project) => `/p/${p.id}/`
export const count = (n: number) => n.toLocaleString("en-US")
export const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
/** Covers share a row height, so their shape decides their width. */
export const shape = (p: Project) =>
  p.cover ? Math.min(3, Math.max(1.15, p.cover.width / p.cover.height)) : Math.min(2, Math.max(1.25, 0.75 + p.name.length * 0.08))
/** Which of the printed covers a project without a picture gets. Stable between builds. */
export const plate = (p: Project) => [...p.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 4
