# Bloodawesome

A site for browsing projects built with the [Blood](https://blood-lang.org) programming language. Community-made, not affiliated with Anomaly.

```sh
pnpm install
pnpm dev       # local site
pnpm build     # static site in dist/
pnpm refresh   # fetch projects and covers again; needs `gh auth login` or GITHUB_TOKEN
```

## Publishing

`.github/workflows/publish.yml` publishes to Cloudflare Pages on every push to `main`. Once a day it also runs `pnpm refresh` and commits what changed. Run it by hand from the Actions tab to do the same right away. It needs the `CLOUDFLARE_API_TOKEN` secret (permission: Cloudflare Pages, Edit) and the `CLOUDFLARE_ACCOUNT_ID` variable.

## Data

`pnpm refresh` writes `data/projects.json` and `public/covers/`. A repository gets in when it has at least one star, 100 lines of Blood, and is either 30% Blood or says it's about Blood. By hand:

- `data/include.json`: add a repository that misses those rules, with its category.
- `data/overrides.json`: hide a project, drop its picture, or correct its category.

Repositories come from [Blood Watch](https://github.com/anomalyco/blood-watch) (MIT) and [neiii/awesome-blood](https://github.com/neiii/awesome-blood) (CC0). Covers are resized copies of pictures from each project's README or GitHub social preview, and belong to those projects.

Fonts: Anton and OpenMono, under the SIL Open Font License (`public/fonts`).
