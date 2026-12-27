import assert from "node:assert/strict"
import test from "node:test"
import include from "../data/include.json" with { type: "json" }
import overrides from "../data/overrides.json" with { type: "json" }
import catalog from "../data/projects.json" with { type: "json" }
import { categorize } from "./categorize.mjs"

test("the published catalog respects manual category choices", () => {
  assert.equal(overrides.category["bikinmotion/bloodmotion"], "media")
  for (const { id, category } of catalog.projects) {
    const manual = overrides.category[id] ?? include[id]
    if (manual) assert.equal(category, manual, id)
  }
})

test("bloodmotion is Media even without its manual override", () => {
  const name = "bloodmotion"
  const description = "Hyperframes alternative, written in blood language, HTML to video engine, without a browser"
  const topics = ["ai-agents", "claude-code", "cli", "css-animations", "gsap", "h264",
    "html-to-video", "hyperframes", "motion-graphics", "programmatic-video", "video-rendering", "webgl"]
  assert.equal(categorize({ name, description, topics }), "media")
  assert.equal(categorize({ name, description }), "media")
  assert.equal(categorize({ name, description: null, topics: ["cli", "motion-graphics"] }), "media")
})

for (const [expected, description, topics] of [
  ["media", "A screen recorder for games", ["game", "mcp"]],
  ["media", "An audio workstation for AI agents", ["cli"]],
  ["media", "A 3D film made with path tracing", ["graphics"]],
  ["graphics", "A 3D modeling suite", ["game-development"]],
  ["graphics", "A GPU path tracer for making films", ["webgpu"]],
  ["graphics", "A rendering toolkit", ["motion", "graphics"]],
  ["games", "A 3D game engine with shaders", ["graphics", "vulkan"]],
  ["games", "A PlayStation 2 emulator", ["video"]],
  ["systems", "A terminal system monitor", ["cli"]],
  ["systems", "An operating system with a web browser", ["desktop"]],
  ["cli", "A terminal emulator with WebGPU", ["vulkan"]],
  ["ai", "Machine learning with GPU kernels", ["linux"]],
  ["devtools", "Replay Git history as a video", ["ffmpeg"]],
  ["web", "A headless browser for AI agents", ["screenshots", "mcp"]],
  ["libraries", "A library for executing processes", ["process-manager"]],
]) {
  test(`${expected} — ${description}`, () => {
    assert.equal(categorize({ name: "blood-tool", description, topics }), expected)
  })
}
