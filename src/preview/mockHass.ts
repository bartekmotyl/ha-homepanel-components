import type { HomeAssistant } from "custom-card-helpers"

export type MockEntity = {
  state: string
  attributes?: Record<string, unknown>
}

export type MockStates = Record<string, MockEntity>

export type ServiceCall = {
  time: string
  domain: string
  service: string
  data: Record<string, unknown>
}

// Home Assistant does not apply service calls instantly - the delay makes the
// preview behave like the real thing (and exercises optimistic rendering)
export const SERVICE_LATENCY_MS = 400

/**
 * Applies a service call to the mock states, the same way HA would. The domain
 * is ignored - `switch.turn_on` and `homeassistant.turn_on` behave alike here.
 * Returns the new states, or the unchanged ones if the call has no local effect.
 */
export function applyServiceCall(
  states: MockStates,
  _domain: string,
  service: string,
  data: Record<string, unknown>
): MockStates {
  const entityId = data.entity_id as string | undefined
  if (!entityId || !states[entityId]) return states

  const current = states[entityId].state
  let next: string | undefined
  if (service === "turn_on") next = "on"
  else if (service === "turn_off") next = "off"
  else if (service === "toggle") next = current === "on" ? "off" : "on"

  if (next === undefined || next === current) return states
  return { ...states, [entityId]: { ...states[entityId], state: next } }
}

/**
 * Builds a minimal `hass` stand-in. A new object is returned on every call,
 * which is exactly how HA behaves - and what the cards memoize against.
 */
export function createMockHass(
  states: MockStates,
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>
  ) => Promise<void>
): HomeAssistant {
  return {
    states: Object.fromEntries(
      Object.entries(states).map(([entityId, entity]) => [
        entityId,
        {
          entity_id: entityId,
          state: entity.state,
          last_changed: new Date().toISOString(),
          last_updated: new Date().toISOString(),
          context: { id: "preview", user_id: null, parent_id: null },
          attributes: {
            friendly_name: entityId.split(".")[1].replace(/_/g, " "),
            ...entity.attributes,
          },
        },
      ])
    ),
    callService,
    language: "en",
    themes: { default_theme: "default", themes: {} },
    // The preview only needs the parts of `hass` that the cards actually touch
  } as unknown as HomeAssistant
}
