import type { LovelaceCardConfig } from "custom-card-helpers"

type CardElement = HTMLElement & {
  setConfig?: (config: LovelaceCardConfig) => void
}

function createErrorElement(message: string) {
  const element = document.createElement("div")
  element.className = "w-32 h-32 p-2 bg-red-900 text-xs text-white"
  element.textContent = message
  return element
}

/**
 * Dev-only stand-in for `window.loadCardHelpers`, which HA uses to instantiate
 * nested cards. It only resolves `custom:` cards registered by this library,
 * which is enough for the container cards to work in the preview.
 */
export function installMockCardHelpers() {
  window.loadCardHelpers = async () => ({
    createCardElement: async (config: LovelaceCardConfig) => {
      const type = config?.type ?? ""
      if (!type.startsWith("custom:")) {
        return createErrorElement(`Preview supports custom: cards only (${type})`)
      }
      const tagName = type.slice("custom:".length)
      if (!customElements.get(tagName)) {
        return createErrorElement(`Unknown card: ${tagName}`)
      }
      const element = document.createElement(tagName) as CardElement
      element.setConfig?.(config)
      return element
    },
  })
}
