import type { LovelaceCardConfig } from "custom-card-helpers"
import type { MockStates } from "./mockHass"

export const previewEntities: MockStates = {
  "light.kitchen_ceiling": { state: "on" },
  "switch.desk_fan": { state: "off" },
  "input_boolean.away_mode": { state: "off" },
  "switch.garden_lights": { state: "unavailable" },
  "sensor.living_room_temperature": { state: "21.5" },
  "sensor.outside_humidity": { state: "68" },
  "cover.living_room_blinds": {
    state: "open",
    attributes: { current_position: 40 },
  },
}

// Stand-in page for the iframe card - the dev server has no static assets
const IFRAME_DEMO_PAGE = `data:text/html,${encodeURIComponent(
  '<body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#374151;color:#fff;font:12px sans-serif">iframe content</body>'
)}`

export type PreviewSection = {
  title: string
  description?: string
  cards: LovelaceCardConfig[]
}

/**
 * The cards shown in the preview. Configurations are written exactly as they
 * would be in a Lovelace dashboard, so this doubles as a set of usage examples.
 */
export const previewSections: PreviewSection[] = [
  {
    title: "Switch button",
    description: "On/off state from the entity, toggled on click.",
    cards: [
      {
        type: "custom:ha-homepanel-switch-button",
        entity: "light.kitchen_ceiling",
        title: "Kitchen",
        iconOn: "mdi:lightbulb",
        iconOff: "mdi:lightbulb-outline",
        bgColorOn: "Information",
      },
      {
        type: "custom:ha-homepanel-switch-button",
        entity: "switch.desk_fan",
        title: "Desk fan",
        icon: "mdi:fan",
      },
      {
        type: "custom:ha-homepanel-switch-button",
        entity: "input_boolean.away_mode",
        title: "Away mode",
      },
      {
        type: "custom:ha-homepanel-switch-button",
        entity: "switch.garden_lights",
        title: "Garden",
        icon: "mdi:outdoor-lamp",
      },
    ],
  },
  {
    title: "Push button",
    description: "Fires a service call, no state of its own.",
    cards: [
      {
        type: "custom:ha-homepanel-push-button",
        title: "Movie mode",
        icon: "mdi:movie",
        service: "script.turn_on",
        entity: "script.movie_mode",
      },
      {
        type: "custom:ha-homepanel-push-button",
        title: "Restart AC",
        icon: "mdi:bell",
        service: "automation.trigger",
        serviceData: { entity_id: "automation.restart_ac" },
        bgColor: "Warning",
      },
      {
        type: "custom:ha-homepanel-push-button",
        title: "Kitchen toggle",
        icon: "mdi:power",
        // actionExpr can pick the service based on the current state
        actionExpr:
          "{% if hass.states['light.kitchen_ceiling'].state == 'on' %}light.turn_off{% else %}light.turn_on{% endif %}:light.kitchen_ceiling",
      },
    ],
  },
  {
    title: "Indicator widget",
    cards: [
      {
        type: "custom:ha-homepanel-indicator-widget",
        entity: "sensor.living_room_temperature",
        title: "Living room",
        bgColor: "StandardTemperature",
      },
      {
        type: "custom:ha-homepanel-indicator-widget",
        entity: "sensor.outside_humidity",
        title: "Humidity",
        bgColorExpr: "{{ v | nr('40:LevelLow;70:LevelHigh;*:LevelHighest') }}",
      },
      {
        type: "custom:ha-homepanel-indicator-widget",
        entity: "sensor.living_room_temperature",
        title: "With corners",
        entityNW: "sensor.outside_humidity",
        entitySE: "light.kitchen_ceiling",
      },
    ],
  },
  {
    title: "Simple cover",
    cards: [
      {
        type: "custom:ha-homepanel-simple-cover",
        entity: "cover.living_room_blinds",
        title: "Blinds",
        showStatus: true,
      },
      {
        type: "custom:ha-homepanel-simple-cover",
        entity: "cover.living_room_blinds",
        title: "No status",
      },
    ],
  },
  {
    title: "Timer widget",
    description: "Click to start, long press to reset.",
    cards: [
      {
        type: "custom:ha-homepanel-timer-widget",
        title: "Tea",
        duration: 10,
      },
    ],
  },
  {
    title: "Iframe widget",
    cards: [
      {
        type: "custom:ha-homepanel-iframe",
        url: IFRAME_DEMO_PAGE,
        width: "128px",
        height: "128px",
      },
    ],
  },
  {
    title: "Containers",
    description: "Nested cards are created through the card helpers, as in HA.",
    cards: [
      {
        type: "custom:ha-homepanel-flex-row-container",
        width: "400px",
        height: "132px",
        cards: [
          {
            type: "custom:ha-homepanel-switch-button",
            entity: "light.kitchen_ceiling",
            title: "Kitchen",
            icon: "mdi:lightbulb",
          },
          {
            type: "custom:ha-homepanel-indicator-widget",
            entity: "sensor.outside_humidity",
            title: "Humidity",
          },
          {
            type: "custom:ha-homepanel-push-button",
            title: "Movie",
            icon: "mdi:movie",
            service: "script.turn_on",
            entity: "script.movie_mode",
          },
        ],
      },
      {
        type: "custom:ha-homepanel-tabs",
        width: "420px",
        height: "230px",
        pages: [
          {
            title: "Lights",
            cards: [
              {
                type: "custom:ha-homepanel-switch-button",
                entity: "light.kitchen_ceiling",
                title: "Kitchen",
                icon: "mdi:lightbulb",
              },
              {
                type: "custom:ha-homepanel-switch-button",
                entity: "switch.garden_lights",
                title: "Garden",
                icon: "mdi:outdoor-lamp",
              },
            ],
          },
          {
            title: "Climate",
            cards: [
              {
                type: "custom:ha-homepanel-indicator-widget",
                entity: "sensor.living_room_temperature",
                title: "Living room",
                icon: "mdi:thermometer",
                bgColor: "StandardTemperature",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    title: "Clock widget",
    description: "Renders as a fixed overlay in the bottom right corner.",
    cards: [{ type: "custom:ha-homepanel-clock" }],
  },
]
