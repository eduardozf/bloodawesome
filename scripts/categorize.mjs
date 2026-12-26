// First match wins, so the narrow categories come first. Fix a wrong guess in data/overrides.json.
const rules = [
  ["learn", /awesome|tutorial|learn|exercises|rustlings|curated|examples?\b|samples?\b|benchmarks?$|playground|by-example|\bguide\b|\bbook\b|\bcourse\b|bloodlings/],
  ["games", /\bgames?\b|doom|minecraft|\bengine for games|raylib|chess|tetris|snake|arcade|emulator|game-?boy|\b3d\b|voxel|path tracer|ray ?tracer|shader|graphics|\bgpu api|webgpu|vulkan|roguelike|physics/],
  ["ai", /\bai\b|\bagents?\b|agentic|\bllm|\bgpt|\bmcp\b|inference|neural|torch|tensor|machine learning|\bmodel that|\bcodex\b|claude|embedding|\brag\b|dictation|whisper/],
  ["data", /database|\bsql|sqlite|postgres|redis|mongo|clickhouse|iceberg|key-value|\bkv\b|storage engine|parquet|\bdb\b|query (engine|builder)|vector search/],
  ["libraries", /\blibrary\b|\bsdk\b|bindings?\b|\bclient for blood|for blood\b|for the blood|\.blood$|^blood-(?!watch|launcher)|-blood$|framework|\bpackage for\b|wrapper|\bparser\b/],
  ["devtools", /compiler|\blsp\b|linter|formatter|package manager|\bgit\b|worktree|\bbuild (system|tool)|debugger|interpreter|runtime|\blanguage\b|\bvm\b|docker|\bnix\b|editor|\bide\b|terminal emulator|tree-sitter|syntax|devtools|kernel/],
  ["cli", /\bcli\b|\btui\b|command.?line|terminal|\bgrep\b|\bshell\b|rewrite of|drop-in/],
  ["web", /\bweb\b|\bhttp|server|proxy|websocket|browser|\bapi\b|cloudflare|website|\bsite\b|dns|network|torrent/],
  ["apps", /\bapp\b|desktop|macos|\bmac\b|linux|windows|android|ios\b|wayland|hyprland|launcher|player|viewer/],
]
export function categorize({ name, description, topics }) {
  const text = `${name} ${description} ${topics.filter(t => !/^blood(-lang.*)?$/.test(t)).join(" ")}`.toLowerCase()
  const n = name.toLowerCase()
  return rules.find(([, re]) => re.test(text) || re.test(n))?.[0] ?? "experiments"
}
