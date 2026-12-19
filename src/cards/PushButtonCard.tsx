import { memo, useContext, useCallback, useEffect, useRef, useState } from "react"
import type { LovelaceCardConfig } from "custom-card-helpers"
import type { CardProps } from "../utils/registerCard"
import {
  callHassService,
  evaluateExpression,
  lookupEntityInState,
  resolveColor,
} from "../utils/widgetUtils"
import { HomeAssistantContext } from "../utils/homeAssistantContext"

const DEFAULT_BG_COLOR = "#4b5563" // Tailwind gray-600

// How long the button stays highlighted after the action was fired
const FLASH_DURATION_MS = 350

interface PushButtonCardConfig extends LovelaceCardConfig {
  title?: string
  titleExpr?: string
  icon?: string
  iconExpr?: string
  entity?: string // optional, used as entity_id of the service call and for titles
  service?: string // "domain.service", e.g. "script.turn_on"
  serviceData?: Record<string, unknown>
  actionExpr?: string // expression resolving to "domain.service[:entity_id]"
  bgColor?: string
  bgColorExpr?: string
}

const PushButtonCardMemo = memo(PushButtonCardView)

export function PushButtonCard({ config }: CardProps) {
  const hass = useContext(HomeAssistantContext)
  const configTyped = config as PushButtonCardConfig | undefined

  const entity = lookupEntityInState(hass, configTyped?.entity)
  const rawValue = entity?.state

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

  let icon = configTyped?.icon
  if (configTyped?.iconExpr) {
    icon =
      evaluateExpression(configTyped.iconExpr, rawValue ?? "", {}, hass) ?? ""
  }

  let bgColorName = configTyped?.bgColor ?? ""
  if (configTyped?.bgColorExpr) {
    bgColorName =
      evaluateExpression(configTyped.bgColorExpr, rawValue ?? "", {}, hass) ?? ""
  }
  const bgColor = bgColorName ? resolveColor(bgColorName) : DEFAULT_BG_COLOR

  const handlePress = useCallback(() => {
    if (!hass) return

    // actionExpr takes precedence, it may resolve to a different service per state
    const service = configTyped?.actionExpr
      ? evaluateExpression(configTyped.actionExpr, rawValue ?? "", {}, hass)
      : configTyped?.service
    if (!service) return

    const serviceData = {
      ...(configTyped?.entity ? { entity_id: configTyped.entity } : {}),
      ...(configTyped?.serviceData ?? {}),
    }
    callHassService(hass, service, serviceData)
  }, [
    hass,
    configTyped?.actionExpr,
    configTyped?.service,
    configTyped?.serviceData,
    configTyped?.entity,
    rawValue,
  ])

  return (
    <PushButtonCardMemo
      title={title}
      icon={icon}
      bgColor={bgColor}
      onPress={handlePress}
    />
  )
}

type PushButtonCardViewProps = {
  title: string
  icon: string | undefined
  bgColor: string
  onPress: () => void
}

function PushButtonCardView(props: PushButtonCardViewProps) {
  const { onPress } = props
  const [flashing, setFlashing] = useState(false)
  const flashTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (flashTimeout.current) clearTimeout(flashTimeout.current)
    }
  }, [])

  const handleClick = useCallback(() => {
    onPress()
    // Visual acknowledgement - the action itself has no visible state
    setFlashing(true)
    if (flashTimeout.current) clearTimeout(flashTimeout.current)
    flashTimeout.current = setTimeout(() => setFlashing(false), FLASH_DURATION_MS)
  }, [onPress])

  const preventContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
  }, [])

  return (
    <div
      className="w-32 h-32 p-2 flex flex-col items-center justify-center gap-1 cursor-pointer select-none touch-manipulation transition-all active:brightness-125"
      style={{
        backgroundColor: props.bgColor,
        filter: flashing ? "brightness(1.4)" : undefined,
        WebkitTapHighlightColor: "transparent",
      }}
      onClick={handleClick}
      onContextMenu={preventContextMenu}
    >
      {props.icon && (
        <div
          className="text-center w-24 h-14 text-white"
          style={{
            filter:
              "drop-shadow(0 2px 4px rgba(0,0,0,0.3)) drop-shadow(0 4px 8px rgba(0,0,0,0.2))",
          }}
        >
          {/* @ts-expect-error: Allow custom web component */}
          <ha-icon style={{ "--mdc-icon-size": "3.5rem" }} icon={props.icon} />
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
