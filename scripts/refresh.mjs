// Rebuilds data/projects.json and public/covers from public GitHub data.
// Needs a signed-in `gh`, or GITHUB_TOKEN. Run: pnpm refresh
import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises"
import sharp from "sharp"
import { categorize } from "./categorize.mjs"

// Blood Watch refreshes its site through the day. The copy in its repository can be days old.
const SOURCE = "https://blood-watch.kit-langton.workers.dev/data/latest.json"
const token = process.env.GITHUB_TOKEN || execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim()
const headers = { authorization: `Bearer ${token}`, "user-agent": "blood-project-directory" }
const COVERS = new URL("../public/covers/", import.meta.url)
const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"))
const overrides = await readJson("../data/overrides.json")
const include = await readJson("../data/include.json")
const before = new Map((await readJson("../data/projects.json").catch(() => ({ projects: [] }))).projects.map(p => [p.id, p]))

async function pooled(items, size, work) {
  const out = new Array(items.length)
  let next = 0
  await Promise.all(Array.from({ length: size }, async () => {
    while (next < items.length) { const i = next++; out[i] = await work(items[i], i) }
  }))
  return out
}
const get = (url, init = {}) => fetch(url, { ...init, signal: AbortSignal.timeout(20_000) })

// A project belongs here when Blood is a real part of it, not one folder in a big repository.
const isBloodProject = r =>
  !r.archived && r.stars >= 1 && r.codeLines >= 100 && r.name !== "anomalyco/blood" &&
  (r.bloodShare >= 0.3 || (r.bloodShare >= 0.05 && /\bblood\b/i.test(`${r.name} ${r.description ?? ""}`)))

async function metadata(names) {
  const fields = `nameWithOwner url description homepageUrl stargazerCount pushedAt createdAt isArchived isPrivate
    usesCustomOpenGraphImage openGraphImageUrl licenseInfo{spdxId} latestRelease{tagName}
    owner{login} repositoryTopics(first:12){nodes{topic{name}}}`
  const query = names.map((full, i) => {
    const [owner, name] = full.split("/")
    return `r${i}: repository(owner:${JSON.stringify(owner)}, name:${JSON.stringify(name)}){${fields}}`
  }).join("\n")
  const res = await get("https://api.github.com/graphql", { method: "POST", headers, body: JSON.stringify({ query: `{${query}}` }) })
  const body = await res.json()
  if (!body.data) throw new Error(`GitHub GraphQL: ${res.status} ${JSON.stringify(body).slice(0, 300)}`)
  return names.map((_, i) => body.data[`r${i}`])
}

const IMAGE_HOSTS = /^(raw\.githubusercontent\.com|user-images\.githubusercontent\.com|private-user-images\.githubusercontent\.com|repository-images\.githubusercontent\.com|opengraph\.githubassets\.com|github\.com|[\w-]+\.github\.io)$/
const NOT_A_COVER = /badge|shields|star-history|contrib\.rocks|sponsor|buymeacoffee|\/workflows\/|avatars/i

function imageUrls(markdown, repo, path) {
  const found = []
  const re = /!\[[^\]]*\]\(\s*<?([^)\s>]+)|<img[^>]*?\ssrc\s*=\s*["']([^"']+)["']/gi
  for (const m of markdown.matchAll(re)) {
    const raw = m[1] ?? m[2]
    if (NOT_A_COVER.test(raw)) continue
    try {
      const root = `https://raw.githubusercontent.com/${repo}/HEAD/`
      const url = raw.startsWith("/") && !raw.startsWith("//") ? new URL(raw.slice(1), root) : new URL(raw, root + path)
      if (url.hostname === "github.com") url.pathname = url.pathname.replace(/^\/([^/]+\/[^/]+)\/blob\//, "/$1/raw/")
      if (url.protocol === "https:" && IMAGE_HOSTS.test(url.hostname)) found.push(url.href)
    } catch {}
  }
  return [...new Set(found)].slice(0, 6)
}

// Dark lettering on a transparent picture disappears on our black page.
async function inkIsDark(input) {
  const { data } = await sharp(input, { pages: 1 }).resize(120).ensureAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true })
  let solid = 0, dark = 0
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 128) { solid++; if (Math.max(data[i], data[i + 1], data[i + 2]) < 60) dark++ }
  return solid < data.length / 4 * 0.45 && dark > solid * 0.3
}

// Returns null when there is no usable picture, undefined when a download failed and we can't tell.
async function makeCover(urls, file) {
  let failed = false
  for (const url of urls) {
    try {
      const res = await get(url).catch(() => null)
      if (!res || res.status === 429 || res.status >= 500) { failed = true; continue }
      if (!res.ok || Number(res.headers.get("content-length")) > 15e6) continue
      const input = Buffer.from(await res.arrayBuffer())
      if (input.length > 15e6) continue
      const image = sharp(input, { pages: 1, limitInputPixels: 60e6 })
      const { width = 0, height = 0, format } = await image.metadata()
      const ratio = width / height
      // Small, very wide or very tall pictures are logos and dividers.
      if ((format !== "svg" && width < 480) || ratio < 0.55 || ratio > 3.4) continue
      const background = await inkIsDark(input) ? "#f2f2f2" : "#0a0a0a"
      const out = await image.resize({ width: 1000, withoutEnlargement: format !== "svg" })
        .flatten({ background }).webp({ quality: 74 }).toBuffer({ resolveWithObject: true })
      if ((await sharp(out.data).stats()).entropy < 0.6) continue
      await writeFile(new URL(file, COVERS), out.data)
      return { file, width: out.info.width, height: out.info.height }
    } catch {}
  }
  return failed ? undefined : null
}

const res = await get(SOURCE)
if (!res.ok) throw new Error(`Blood Watch answered ${res.status}; keeping the old data`)
const source = await res.json()
if (!(source.repos?.length > 1000)) throw new Error("Blood Watch sent an unexpected list; keeping the old data")
const picked = source.repos.filter(r => isBloodProject(r) || include[r.name])
const known = new Set(picked.map(r => r.name.toLowerCase()))
for (const name of Object.keys(include)) if (!known.has(name.toLowerCase())) picked.push({ name, codeLines: null, bloodShare: null })
console.log(`${source.repos.length} repositories known on ${source.capturedAt}, ${picked.length} are Blood projects`)

const chunks = []
for (let i = 0; i < picked.length; i += 40) chunks.push(picked.slice(i, i + 40))
const live = (await pooled(chunks, 3, c => metadata(c.map(r => r.name)))).flat()

await mkdir(COVERS, { recursive: true })
const seen = new Set()
const projects = (await pooled(picked, 12, async (r, i) => {
  const g = live[i]
  const mostlyBlood = include[r.name] || r.bloodShare >= 0.3
  if (g && !mostlyBlood && !/\bblood\b/i.test(`${g.nameWithOwner} ${g.description ?? ""}`)) return null
  if (!g || g.isPrivate || g.isArchived || overrides.hide.includes(g.nameWithOwner) || seen.has(g.nameWithOwner)) return null
  seen.add(g.nameWithOwner)
  const id = g.nameWithOwner
  // Nothing was pushed since the last refresh, so the README and its picture are the same.
  const old = before.get(id)
  const same = !process.env.FULL && old?.pushed === g.pushedAt && !old.retry && (!old.cover || existsSync(new URL(old.cover.file, COVERS)))
  let readme = "", path = "README.md", unread = false
  if (!same) try {
    const res = await get(`https://api.github.com/repos/${id}/readme`, { headers })
    if (res.ok) { const j = await res.json(); path = j.path; readme = Buffer.from(j.content, "base64").toString("utf8") }
    else unread = res.status !== 404
  } catch { unread = true }
  const urls = imageUrls(readme, id, path)
  if (g.usesCustomOpenGraphImage) urls.unshift(g.openGraphImageUrl)
  let cover = overrides.noCover.includes(id) ? null : same ? old.cover : await makeCover(urls, `${id.replace("/", "--").toLowerCase()}.webp`)
  // A failed download shouldn't cost a project the picture it already has.
  const retry = cover === undefined || (cover === null && unread)
  if (retry) cover = old?.cover && existsSync(new URL(old.cover.file, COVERS)) ? old.cover : null
  const topics = g.repositoryTopics.nodes.map(n => n.topic.name)
  const home = /^https?:\/\//.test(g.homepageUrl ?? "") && !/^https?:\/\/(www\.)?(github\.com|blood-lang\.org\/?$)/.test(g.homepageUrl) ? g.homepageUrl : null
  return {
    id, owner: g.owner.login, name: id.split("/")[1], description: g.description?.trim() || null,
    category: overrides.category[id] ?? include[id] ?? categorize({ name: id.split("/")[1], description: g.description ?? "", topics }),
    stars: g.stargazerCount, lines: r.codeLines, share: r.bloodShare, created: g.createdAt, pushed: g.pushedAt,
    license: g.licenseInfo?.spdxId && g.licenseInfo.spdxId !== "NOASSERTION" ? g.licenseInfo.spdxId : null,
    release: g.latestRelease?.tagName ?? null, url: g.url, home, cover, ...(retry && { retry }),
  }
})).filter(Boolean).sort((a, b) => b.stars - a.stars || a.id.localeCompare(b.id))

if (projects.length < picked.length * 0.7) throw new Error(`Only ${projects.length} of ${picked.length} projects loaded; keeping the old data`)
const keep = new Set(projects.flatMap(p => p.cover?.file ?? []))
for (const f of await readdir(COVERS)) if (f.endsWith(".webp") && !keep.has(f)) await rm(new URL(f, COVERS))
await writeFile(new URL("../data/projects.json", import.meta.url), JSON.stringify({ updated: new Date().toISOString(), projects }, null, 1) + "\n")
console.log(`${projects.length} projects, ${keep.size} covers`)
