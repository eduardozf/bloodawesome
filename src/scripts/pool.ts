// Projects as drops that fall into a pool. Everything here is also in the list below it.
type Row = [name: string, owner: string, stars: number, category: string, href: string]
type Drop = { row: Row; id: string; r: number; full: number; goal: number; x: number; y: number; px: number; py: number }

export function startPool(root: HTMLElement, rows: Row[]) {
  const [blobs, names] = [...root.querySelectorAll("canvas")]
  const tip = root.querySelector<HTMLElement>(".tip")!
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  const a = blobs.getContext("2d")!, b = names.getContext("2d")!
  let W = 0, H = 0, frame = 0, quiet = 0, over: Drop | null = null
  const mouse = { x: -999, y: -999 }
  let drops: Drop[] = [], filter: Set<string> | null = null

  function size() {
    const w = root.clientWidth, h = root.clientHeight
    if (w === W && h === H) return
    const first = !W
    W = w; H = h
    const dpr = Math.min(devicePixelRatio || 1, 2)
    blobs.width = W + 48; blobs.height = H + 48 // one pixel per point is enough: it gets blurred
    a.setTransform(1, 0, 0, 1, 24, 24)
    names.width = W * dpr; names.height = H * dpr
    b.setTransform(dpr, 0, 0, dpr, 0, 0)
    const use = rows.slice(0, W < 700 ? 60 : 150)
    const weight = (s: number) => (s + 3) ** 0.31
    const k = Math.sqrt((W * H * 0.5) / use.reduce((sum, r) => sum + Math.PI * weight(r[2]) ** 2, 0))
    const old = new Map(drops.map(d => [d.id, d]))
    drops = use.map((row, i) => {
      const id = `${row[1]}/${row[0]}`, full = weight(row[2]) * k, was = old.get(id)
      // Golden-ratio steps spread neighbours in the ranking across the width.
      const x = was ? Math.min(W - full, was.x) : full + ((i * 0.618034 + 0.31) % 1) * (W - 2 * full)
      const y = was ? Math.min(H - full, was.y) : -full - ((i * 0.381966) % 1) * H * 1.3
      const on = !filter || filter.has(id)
      return { row, id, full, goal: on ? full : 0, r: on ? full : 0, x, y, px: x, py: y }
    })
    if (still || !first) for (let i = 0; i < 500; i++) step()
    wake()
  }

  function step() {
    let moved = 0
    for (const d of drops) {
      d.r += (d.goal - d.r) * 0.14
      const vx = (d.x - d.px) * 0.965, vy = (d.y - d.py) * 0.965
      d.px = d.x; d.py = d.y
      d.x += vx; d.y += Math.min(vy + 0.32, 14)
      const dx = d.x - mouse.x, dy = d.y - mouse.y, far = Math.hypot(dx, dy) || 1, reach = d.r + 26
      if (d !== over && far < reach) { d.x += (dx / far) * (reach - far) * 0.12; d.y += (dy / far) * (reach - far) * 0.12 }
    }
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < drops.length; i++) {
        const p = drops[i]
        if (p.r < 1) continue
        for (let j = i + 1; j < drops.length; j++) {
          const q = drops[j]
          if (q.r < 1) continue
          const dx = q.x - p.x, dy = q.y - p.y, near = (p.r + q.r) * 0.985
          if (Math.abs(dx) > near || Math.abs(dy) > near) continue
          const far = Math.hypot(dx, dy) || 0.01
          if (far >= near) continue
          const push = (near - far) / far * 0.45, share = q.r * q.r / (p.r * p.r + q.r * q.r)
          p.x -= dx * push * share; p.y -= dy * push * share
          q.x += dx * push * (1 - share); q.y += dy * push * (1 - share)
        }
      }
      for (const d of drops) {
        d.x = Math.max(d.r, Math.min(W - d.r, d.x))
        if (d.y > H - d.r) { d.y = H - d.r; d.px = d.x - (d.x - d.px) * 0.8 }
      }
    }
    for (const d of drops) if (d.r > 1) moved = Math.max(moved, Math.abs(d.x - d.px) + Math.abs(d.y - d.py), Math.abs(d.goal - d.r))
    return moved
  }

  function draw() {
    a.fillStyle = "#000"; a.fillRect(-24, -24, W + 48, H + 48)
    a.fillStyle = "#fff"; a.fillRect(-24, H - 4, W + 48, 28)
    for (const d of drops) if (d.r > 1) { a.beginPath(); a.arc(d.x, d.y, d.r + 1.5, 0, 7); a.fill() }
    b.clearRect(0, 0, W, H)
    b.textAlign = "center"; b.textBaseline = "middle"
    for (const d of drops) {
      if (d === over) { b.fillStyle = "#f2f2f2"; b.beginPath(); b.arc(d.x, d.y, d.r - 1, 0, 7); b.fill() }
      const px = Math.min(d.r * 0.62, (d.r * 3.5) / Math.max(4, d.row[0].length))
      if (px < 9.5 || d.r < d.full * 0.7) continue
      b.font = `${px}px Anton, Impact, sans-serif`
      b.fillStyle = "#0a0a0a"
      b.fillText(d.row[0], d.x, d.y + px * 0.04)
    }
  }
  function tick() {
    frame = 0
    const moved = step()
    draw()
    quiet = moved < 0.12 ? quiet + 1 : 0
    if (quiet < 20) frame = requestAnimationFrame(tick)
  }
  function wake() {
    quiet = 0
    if (still) { for (let i = 0; i < 200; i++) step(); draw() }
    else frame ||= requestAnimationFrame(tick)
  }

  function point(e: PointerEvent) {
    const box = root.getBoundingClientRect()
    mouse.x = e.clientX - box.left; mouse.y = e.clientY - box.top
    over = drops.find(d => d.r > 1 && Math.hypot(d.x - mouse.x, d.y - mouse.y) < d.r) ?? null
    root.style.cursor = over ? "pointer" : ""
    tip.hidden = !over
    if (over) {
      const s = over.row[2]
      tip.textContent = `${over.row[0]} by ${over.row[1]}, ${s.toLocaleString("en-US")} ${s === 1 ? "star" : "stars"}`
      const half = tip.offsetWidth / 2 + 8
      tip.style.left = `${Math.max(half, Math.min(W - half, over.x))}px`
      tip.style.top = `${Math.max(34, over.y - over.r - 8)}px`
    }
    if (still) draw(); else wake()
  }
  root.addEventListener("pointermove", e => { if (e.pointerType === "mouse") point(e) })
  root.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; over = null; tip.hidden = true; if (still) draw(); else wake() })
  root.addEventListener("click", e => { point(e as PointerEvent); if (over) location.href = over.row[4] })
  new ResizeObserver(size).observe(root)
  document.fonts.load("20px Anton").then(() => { size(); wake() })

  return {
    only(ids: Set<string> | null) {
      filter = ids
      for (const d of drops) {
        const goal = !ids || ids.has(d.id) ? d.full : 0
        if (goal && !d.goal && d.r < 1) { d.y = d.py = -d.full - Math.random() * H * 0.5; d.px = d.x }
        d.goal = goal
      }
      if (W) wake()
    },
  }
}
