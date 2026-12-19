import { memo, useContext, useCallback, useEffect, useState } from "react"
import type { LovelaceCardConfig } from "custom-card-helpers"
import type { CardProps } from "../utils/registerCard"
import {
  callHassService,
  evaluateExpression,
  lookupEntityInState,
  resolveColor,
} from "../utils/widgetUtils"
import type { NamedColorKeys } from "../theme/standardTheme"
import { HomeAssistantContext } from "../utils/homeAssistantContext"

const DEFAULT_BG_COLOR_ON = "Normal" as const satisfies NamedColorKeys
const DEFAULT_BG_COLOR_OFF = "#4b5563" // Tailwind gray-600
const DEFAULT_SERVICE_ON = "homeassistant.turn_on"
const DEFAULT_SERVICE_OFF = "homeassistant.turn_off"

// How long the optimistic state is kept if HA never reports the new state
const PENDING_TIMEOUT_MS = 5000

interface SwitchButtonCardConfig extends LovelaceCardConfig {
  title?: string
  titleExpr?: string
  entity: string
  onState?: string // entity state considered "on", default "on"
  icon?: string
  iconOn?: string
  iconOff?: string
  iconExpr?: string
  labelOn?: string // shown instead of an icon when no icon is configured
  labelOff?: string
  bgColorOn?: string
  bgColorOff?: string
  bgColorExpr?: string // overrides bgColorOn/bgColorOff when set
  serviceOn?: string // "domain.service", default "homeassistant.turn_on"
  serviceOff?: string // "domain.service", default "homeassistant.turn_off"
}

const SwitchButtonCardMemo = memo(SwitchButtonCardView)

export function SwitchButtonCard({ config }: CardProps) {
  const hass = useContext(HomeAssistantContext)
  const configTyped = config as SwitchButtonCardConfig | undefined

  const entity = lookupEntityInState(hass, configTyped?.entity)
  const rawValue = entity?.state
  const unavailable =
    !entity || rawValue === "unavailable" || rawValue === "unknown"
  const isOnInHass = rawValue === (configTyped?.onState ?? "on")

  // Optimistic state: HA needs a moment to report the new state back
  const [pending, setPending] = useState<boolean | null>(null)

  useEffect(() => {
    if (pending === null) return
    if (pending === isOnInHass) {
      setPending(null)
      return
    }
    const timeout = setTimeout(() => setPending(null), PENDING_TIMEOUT_MS)
    return () => clearTimeout(timeout)
  }, [pending, isOnInHass])

  const isOn = pending ?? isOnInHass

  let title = configTyped?.title ?? entity?.attributes.friendly_name ?? ""
  if (configTyped?.titleExpr) {
    title =
      evaluateExpression(
        configTyped.titleExpr,
        rawValue ?? "",
        { fn: entity?.attributes.friendly_name },
        hass,
      ) ?? ""
  }

  let icon = isOn
    ? (configTyped?.iconOn ?? configTyped?.icon)
    : (configTyped?.iconOff ?? configTyped?.icon)
  if (configTyped?.iconExpr) {
    icon =
      evaluateExpression(configTyped.iconExpr, rawValue ?? "", {}, hass) ?? ""
  }

  let bgColorName = isOn
    ? (configTyped?.bgColorOn ?? DEFAULT_BG_COLOR_ON)
    : (configTyped?.bgColorOff ?? DEFAULT_BG_COLOR_OFF)
  if (configTyped?.bgColorExpr) {
    bgColorName =
      evaluateExpression(configTyped.bgColorExpr, rawValue ?? "", {}, hass) ?? ""
  }
  const bgColor = unavailable
    ? resolveColor("Undefined")
    : resolveColor(bgColorName)

  const label = isOn
    ? (configTyped?.labelOn ?? "ON")
    : (configTyped?.labelOff ?? "OFF")

  const handleToggle = useCallback(() => {
    if (!hass || !configTyped?.entity || unavailable) return
    const target = !isOn
    const service = target
      ? (configTyped.serviceOn ?? DEFAULT_SERVICE_ON)
      : (configTyped.serviceOff ?? DEFAULT_SERVICE_OFF)
    callHassService(hass, service, { entity_id: configTyped.entity })
    setPending(target)
  }, [
    hass,
    configTyped?.entity,
    configTyped?.serviceOn,
    configTyped?.serviceOff,
    isOn,
    unavailable,
  ])

  return (
    <SwitchButtonCardMemo
      title={title}
      icon={icon}
      label={label}
      isOn={isOn}
      unavailable={unavailable}
      bgColor={bgColor}
      onToggle={handleToggle}
    />
  )
}

type SwitchButtonCardViewProps = {
  title: string
  icon: string | undefined
  label: string
  isOn: boolean
  unavailable: boolean
  bgColor: string
  onToggle: () => void
}

function SwitchButtonCardView(props: SwitchButtonCardViewProps) {
  const preventContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
  }, [])

  // Off state is rendered dimmed, so the on state reads at a glance
  const contentOpacity = props.unavailable ? 0.3 : props.isOn ? 1 : 0.55

  return (
    <div
      className="w-32 h-32 p-2 flex flex-col items-center justify-center gap-1 cursor-pointer select-none touch-manipulation transition-all active:brightness-125"
      style={{
        backgroundColor: props.bgColor,
        WebkitTapHighlightColor: "transparent",
      }}
      onClick={props.onToggle}
      onContextMenu={preventContextMenu}
    >
      {props.icon && (
        <div
          className="text-center w-24 h-14 text-white transition-opacity"
          style={{
            opacity: contentOpacity,
            filter:
              "drop-shadow(0 2px 4px rgba(0,0,0,0.3)) drop-shadow(0 4px 8px rgba(0,0,0,0.2))",
          }}
        >
          {/* @ts-expect-error: Allow custom web component */}
          <ha-icon style={{ "--mdc-icon-size": "3.5rem" }} icon={props.icon} />
        </div>
      )}
      {!props.icon && (
        <div
          className="whitespace-nowrap w-24 h-14 flex items-center justify-center text-3xl overflow-clip font-bold text-white transition-opacity"
          style={{
            opacity: contentOpacity,
            textShadow: "0 2px 4px rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.2)",
          }}
        >
          {props.unavailable ? "N/A" : props.label}
        </div>
      )}
      {props.title && (
        <div
          className="text-m text-center font-bold"
          style={{
            textShadow: "0 1px 2px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.15)",
          }}
        >
          {props.title}
        </div>
      )}
    </div>
  )
}
