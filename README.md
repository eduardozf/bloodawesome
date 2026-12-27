<p align="center">
  <a href="https://bloodawesome.pages.dev">
    <img src="docs/hero.gif" width="960" alt="The Bloodawesome home page. Red drops, each named after a project, fall and merge into a pool above the search bar." />
  </a>
</p>

<h3 align="center">Everything people are building with the <a href="https://blood-lang.org">Blood</a> programming language.</h3>

<p align="center">
  <a href="https://bloodawesome.pages.dev"><b>Browse the projects</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/eduardozf/bloodawesome/issues/new?template=project.yml">Add yours</a>
  &nbsp;·&nbsp;
  <a href="https://bloodawesome.pages.dev/llms.txt">For agents</a>
</p>

<p align="center">
  <a href="https://github.com/eduardozf/bloodawesome/actions/workflows/publish.yml"><img src="https://github.com/eduardozf/bloodawesome/actions/workflows/publish.yml/badge.svg" alt="Publish status" /></a>
  <img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fbloodawesome.pages.dev%2Fprojects.json&query=%24.count&label=projects&color=dc1e3a" alt="Number of projects" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-dc1e3a" alt="MIT license" /></a>
</p>

Apps, games, libraries, terminal tools and a few operating systems, found on GitHub and refreshed every hour. Each drop in the pool is a project: more stars, bigger drop.

<table>
  <tr>
    <td width="50%"><img src="docs/browse.webp" alt="The project grid, with search, category filters and sorting" /></td>
    <td width="50%"><img src="docs/project.webp" alt="A project page with its picture, clone command, stars, lines of Blood and license" /></td>
  </tr>
  <tr>
    <td>Search, filter by category and sort. The address keeps your search, so you can share it.</td>
    <td>Every project has a page with its numbers, its links and similar projects.</td>
  </tr>
</table>

## Add your project

Most projects show up by themselves within a few hours. A repository gets in when it has:

- at least one star
- at least 100 lines of Blood
- 30% of its code in Blood, or 5% and "blood" in its name or description

Missing, or in the wrong category? [Open an issue](https://github.com/eduardozf/bloodawesome/issues/new?template=project.yml), or send a pull request that edits [`data/include.json`](data/include.json) or [`data/overrides.json`](data/overrides.json).

Choose the category that describes the project's main purpose in its README. [Media](https://bloodawesome.pages.dev/?c=media) covers video, audio, photography and screen capture. [Graphics](https://bloodawesome.pages.dev/?c=graphics) covers drawing, rendering, 3D modeling and CAD. [Systems](https://bloodawesome.pages.dev/?c=systems) covers operating systems, window managers and hardware utilities. A command-line video renderer belongs in Media, and a 3D game engine belongs in Games.

For a project already in `data/include.json`, change its category there. For other listed projects, add the full `owner/repository` to the `category` map in `data/overrides.json`. Both files take precedence over [automatic classification](scripts/categorize.mjs) on every refresh.

## For agents and scripts

| Address | What you get |
| --- | --- |
| [`/llms.txt`](https://bloodawesome.pages.dev/llms.txt) | Start here: what the site is and where everything lives |
| [`/projects.json`](https://bloodawesome.pages.dev/projects.json) | Every project with all its fields |
| [`/projects.md`](https://bloodawesome.pages.dev/projects.md) | Every project on one page |
| [`/c/games.md`](https://bloodawesome.pages.dev/c/games.md) | One category |
| [`/p/orhun/batatui.md`](https://bloodawesome.pages.dev/p/orhun/batatui.md) | One project |

```sh
# The ten most starred games
curl -s https://bloodawesome.pages.dev/projects.json |
  jq -r '[.projects[] | select(.category == "games")][:10][] | "\(.stars)\t\(.id)"'
```

## How it works

```mermaid
flowchart LR
  A[Blood Watch<br/>list of repositories] --> B[refresh.mjs<br/>filter and categorize]
  G[GitHub API<br/>stars, READMEs, pictures] --> B
  B --> C[(projects.json<br/>and covers)]
  C --> D[Astro<br/>static pages, Markdown, JSON]
  D --> E[Cloudflare Pages]
```

- **The pool** is a canvas with a small physics loop. A blur and a hard contrast filter melt the drops into one liquid. See [`src/scripts/pool.ts`](src/scripts/pool.ts).
- **The pages** are static HTML from [Astro](https://astro.build), with plain TypeScript for search and filters. No UI framework.
- **The data** lives in this repository, so its history shows how the ecosystem grows.
- **The pipeline** [splits its work](.github/workflows/publish.yml) across separate machines. The one that opens pictures from other people's READMEs can't push code or publish the site.

## Run it locally

You need Node 22.12 or newer and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev       # local site
pnpm test      # check category rules and manual choices
pnpm build     # static site in dist/
pnpm refresh   # fetch projects again; needs `gh auth login` or GITHUB_TOKEN
```

A refresh only reads the READMEs of projects that changed. `FULL=1 pnpm refresh` reads them all.

## Credits

Made by [@duzferraz](https://x.com/duzferraz) with Claude. A community project, not affiliated with [Anomaly](https://github.com/anomalyco), who make Blood.

Repositories are found through [Blood Watch](https://github.com/anomalyco/blood-watch) (MIT) and [awesome-blood](https://github.com/neiii/awesome-blood) (CC0). The fonts are Anton and OpenMono, under the [SIL Open Font License](public/fonts). The code is [MIT](LICENSE). Pictures in `public/covers` and `docs` show other people's projects and belong to them.
