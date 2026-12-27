// Check a project's purpose before broad hints about its interface or dependencies.
// A screen recorder for games is Media. A game with shaders is Games.
const purposes = [
  ["learn", /\b(awesome|learn blood|exercises|rustlings|by example|bloodlings)\b|^tutorials?\b/],
  ["media", /\b(motion graphics|(?:html|code) to video|videos? (?:from|with) code|film studio|short film|3d film|camera overlay|screencast|screenshot tool|screen (?:recorder|recording|capture))\b/],
  ["media", /\b(game (?:capture|recorder)|record (?:your )?games|sheet music|audio plugins?|clap plugin|vst3|daw|spotify player|yt dlp)\b/],
  ["media", /\b(video|audio|music|photo|image|media) (editor|editing|player|maker|recorder|renderer|rendering|production|processing|codec|converter|streamer|streaming|workstation|studio)s?\b/],
  ["games", /\b(games?|gamedev|juegos?|jogos?|minecraft|doom|quake|chess|tetris|snake|arcade|game ?boy|roguelike|platformer|playstation|nintendo|wordle|godot)\b/],
  ["systems", /\b(operating systems?|osdev|microkernel|bootloader|(?:linux|nt|os) kernel|window manager|wayland (?:compositor|wm)|desktop environment)\b/],
  ["systems", /\b(system (?:monitor|info|information|maintenance|diagnostics)|task manager|process (?:monitor|killer)|disk (?:space|usage|explorer|cleanup|cleaner)|pc cleaner)\b/],
  ["graphics", /\b(graphics (?:api|engine|library)|[23]d (?:terrain |graphics )?(?:engine|modelling|modeling|renderer|editor|suite)|computer graphics)\b/],
  ["graphics", /\b(pixel (?:art|canvas|font)|generative art|svg icons?|icon manager|(?:ray|path) ?trac(?:er|ing)|shaders?|cad|kicad|3d printing|gpu api|render farm)\b/],
  ["web", /\b((?:headless|web) browser|browser engine|(?:web|http|api) framework|static (?:site|website))\b/],
  ["data", /\b(database engine|sql (?:query|engine|database)|storage engine|vector database|data store)\b/],
  ["devtools", /\b(debugger|package manager|build system|type checker|code editor|language server|test runner|visual regression tests?|git history|tree sitter)\b/],
  ["cli", /\bterminal emulator\b/],
  ["ai", /\b(machine learning|bpe tokenizer|llm inference|coding agent)\b/],
]

const hints = [
  ["learn", /\b(tutorials?|examples?|samples?|playground|guide|book|course|curated)\b|\bblood benchmarks?$/],
  ["media", /\b(video|audio|music|films?|photos?|jellyfin|midi|streamlink|stremio|webp encoder)\b/],
  ["graphics", /\b(graphics|3d|voxel|raylib)\b/],
  ["ai", /\bai\b|\bagents?\b|agentic|\bllm|\bgpt|\bmcp\b|inference|neural|torch|tensor|\bmodel that|\bcodex\b|claude|embedding|\brag\b|dictation|whisper/],
  ["data", /database|\bsql|sqlite|postgres|redis|mongo|clickhouse|iceberg|key value|\bkv\b|parquet|\bdb\b|query (engine|builder)|vector search/],
  ["libraries", /\blibrary\b|\bsdk\b|bindings?\b|\bclient for blood|for blood\b|for the blood|framework|\bpackage for\b|wrapper|\bparser\b/],
  ["systems", /^(kernel|process manager)$/],
  ["devtools", /compiler|\blsp\b|linter|formatter|\bgit\b|worktree|\bbuild tool|interpreter|runtime|\blanguage\b|\bvm\b|docker|\bnix\b|editor|\bide\b|syntax|devtools/],
  ["cli", /\bcli\b|\btui\b|command.?line|terminal|\bgrep\b|\bshell\b|rewrite of|drop in/],
  ["web", /\bweb\b|\bhttp|server|proxy|websocket|browser|\bapi\b|cloudflare|website|\bsite\b|dns|network|torrent/],
  ["apps", /\bapp\b|desktop|macos|\bmac\b|linux|windows|android|ios\b|wayland|hyprland|launcher|player|viewer/],
]

const normalize = s => s.toLowerCase().replace(/[-_]+/g, " ")
const match = (rules, fields) => rules.find(([, re]) => fields.some(s => re.test(s)))?.[0]

export function categorize({ name, description, topics = [] }) {
  const summary = [normalize(description ?? "").replace(/\bblood (?:programming )?language\b/g, "blood"), normalize(name)]
  // A topic can supply a missing purpose, but two unrelated tags must never form a phrase.
  const tags = topics.filter(t => !/^blood(-lang.*)?$/.test(t)).map(normalize)
  return match(purposes, summary) ?? match(purposes, tags) ?? match(hints, [...summary, ...tags])
    ?? (/\.blood$|^blood-(?!watch|launcher)|-blood$/i.test(name) ? "libraries" : "experiments")
}
