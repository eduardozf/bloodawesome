import { startPool } from "./pool"

const $ = <T extends Element>(s: string) => document.querySelector<T>(s)!
const bar = $<HTMLFormElement>("#bar"), wall = $<HTMLUListElement>("#wall"), none = $<HTMLElement>("#none")
const search = bar.elements.namedItem("q") as HTMLInputElement
const sort = bar.elements.namedItem("s") as HTMLSelectElement
const buttons = [...bar.querySelectorAll<HTMLButtonElement>("[data-cat]")]
const cards = [...wall.children] as HTMLElement[]
const pool = startPool($("#pool"), JSON.parse($("#drops").textContent!))
let category = "", order = "s"

function apply(save = true) {
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean)
  let shown = 0
  const ids = new Set<string>()
  for (const card of cards) {
    const { c, q, id } = card.dataset
    const ok = (!category || c === category) && words.every(w => q!.includes(w))
    card.hidden = !ok
    if (ok) { shown++; ids.add(id!) }
  }
  if (sort.value !== order) {
    order = sort.value
    wall.append(...cards.toSorted((a, b) => Number(b.dataset[order]) - Number(a.dataset[order])))
  }
  for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.cat === category))
  none.hidden = shown > 0
  $("#status").textContent = `${shown} ${shown === 1 ? "project" : "projects"}`
  pool.only(category || words.length ? ids : null)
  if (save) {
    const url = new URLSearchParams()
    if (search.value) url.set("q", search.value)
    if (category) url.set("c", category)
    if (order !== "s") url.set("s", order)
    history.replaceState(null, "", url.size ? `?${url}` : location.pathname)
  }
}
/** A new filter shows its first results, not the middle of the old list. */
function toTop() {
  const y = bar.offsetTop
  if (scrollY > y) scrollTo({ top: y, behavior: "instant" })
}
function selectCategory(button: HTMLButtonElement) {
  category = button.dataset.cat!
  // Reveal off-screen filters without moving the page vertically.
  const row = button.parentElement!
  if (button.offsetLeft < row.scrollLeft || button.offsetLeft + button.offsetWidth > row.scrollLeft + row.clientWidth) {
    row.scrollLeft = button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2
  }
}
function restore() {
  const url = new URLSearchParams(location.search)
  search.value = url.get("q") ?? ""
  selectCategory(buttons.find(b => b.dataset.cat === url.get("c")) ?? buttons[0])
  sort.value = ["n", "u"].includes(url.get("s") ?? "") ? url.get("s")! : "s"
  apply(false)
}
bar.addEventListener("submit", e => e.preventDefault())
search.addEventListener("input", () => { apply(); toTop() })
sort.addEventListener("change", () => { apply(); toTop() })
for (const b of buttons) b.addEventListener("click", () => { selectCategory(b); apply(); toTop() })
$("#clear").addEventListener("click", () => { search.value = ""; selectCategory(buttons[0]); apply(); search.focus() })
addEventListener("keydown", e => {
  if (e.key === "/" && !(e.target as Element).closest?.("input,select,textarea")) { e.preventDefault(); search.focus() }
})
addEventListener("pageshow", restore)
restore()
