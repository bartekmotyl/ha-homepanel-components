/**
 * Dev-only stand-in for Home Assistant's <ha-icon>.
 *
 * The real MDI icon set is provided by HA and is not available in the preview,
 * so a handful of frequently used glyphs are inlined here and every other icon
 * falls back to a labelled placeholder showing the icon name.
 */

const ICON_PATHS: Record<string, string> = {
  power:
    "M16.56 5.44l-1.45 1.45A5.97 5.97 0 0118 12a6 6 0 11-9.11-5.13L7.44 5.44A7.96 7.96 0 004 12a8 8 0 1016 0c0-2.72-1.36-5.12-3.44-6.56zM13 3h-2v10h2V3z",
  "arrow-up-bold": "M14 20H10V11L6.5 14.5L4.08 12.08L12 4.16L19.92 12.08L17.5 14.5L14 11V20Z",
  "arrow-down-bold": "M10 4H14V13L17.5 9.5L19.92 11.92L12 19.84L4.08 11.92L6.5 9.5L10 13V4Z",
  lightbulb:
    "M12 2A7 7 0 005 9C5 11.38 6.19 13.47 8 14.74V17A1 1 0 009 18H15A1 1 0 0016 17V14.74C17.81 13.47 19 11.38 19 9A7 7 0 0012 2M9 21A1 1 0 0010 22H14A1 1 0 0015 21V20H9V21Z",
  bell: "M21 19V20H3V19L5 17V11C5 7.9 7.03 5.17 10 4.29C10 4.19 10 4.1 10 4A2 2 0 0112 2A2 2 0 0114 4C14 4.1 14 4.19 14 4.29C16.97 5.17 19 7.9 19 11V17L21 19M14 21A2 2 0 0112 23A2 2 0 0110 21H14Z",
  thermometer: "M15 13V5A3 3 0 009 5V13A5 5 0 1015 13M12 4A1 1 0 0113 5V8H11V5A1 1 0 0112 4Z",
  movie:
    "M18 4L20 8H17L15 4H13L15 8H12L10 4H8L10 8H7L5 4H4A2 2 0 002 6V18A2 2 0 004 20H20A2 2 0 0022 18V4H18Z",
}

const ICON_SIZE = "var(--mdc-icon-size, 24px)"

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c
  )
}

function renderGlyph(path: string) {
  return `<svg viewBox="0 0 24 24" style="width:${ICON_SIZE};height:${ICON_SIZE};fill:currentColor;display:block"><path d="${path}"/></svg>`
}

function renderPlaceholder(name: string) {
  // Wrap the icon name on "-" so it stays readable in the 24x24 view box
  const lines = name.split("-").reduce<string[]>((acc, part) => {
    const last = acc[acc.length - 1]
    if (last && last.length + part.length <= 9) acc[acc.length - 1] = `${last}-${part}`
    else acc.push(part)
    return acc
  }, [])

  const top = 12 - (lines.length - 1) * 1.9
  const text = lines
    .map(
      (line, index) =>
        `<text x="12" y="${top + index * 3.8}" text-anchor="middle" dominant-baseline="middle" font-size="3.2" fill="currentColor">${escapeHtml(line)}</text>`
    )
    .join("")

  return `<svg viewBox="0 0 24 24" style="width:${ICON_SIZE};height:${ICON_SIZE};display:block;opacity:0.75"><rect x="1.5" y="1.5" width="21" height="21" rx="2" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2"/>${text}</svg>`
}

class HaIconStub extends HTMLElement {
  static observedAttributes = ["icon"]

  connectedCallback() {
    this.render()
  }

  attributeChangedCallback() {
    this.render()
  }

  private render() {
    const icon = this.getAttribute("icon") ?? ""
    const name = icon.replace(/^mdi:/, "")
    const path = ICON_PATHS[name]
    this.style.display = "inline-block"
    this.style.lineHeight = "0"
    this.title = icon
    this.innerHTML = path ? renderGlyph(path) : renderPlaceholder(name)
  }
}

export function installHaIconStub() {
  if (customElements.get("ha-icon")) return
  customElements.define("ha-icon", HaIconStub)
}
