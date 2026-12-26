import { projects, updated } from "../lib/projects"
import { NOTE, SITE, text } from "../lib/markdown"
export const GET = () => text(JSON.stringify({
  updated, count: projects.length, note: NOTE,
  projects: projects.map(({ cover, share, home, lines, ...p }) => ({
    id: p.id, owner: p.owner, name: p.name, description: p.description, category: p.category, stars: p.stars,
    linesOfBlood: lines, bloodShare: share, created: p.created, pushed: p.pushed, license: p.license, release: p.release,
    repository: p.url, website: home, page: `${SITE}/p/${p.id}/`, image: cover && `${SITE}/covers/${cover.file}`,
  })),
}), "application/json")
