import { useCallback, useEffect, useState } from "react"
import { HomeAssistantContext } from "../utils/homeAssistantContext"
import { HAWrapper } from "../cards/HAWrapper"
import { installHaIconStub } from "./haIconStub"
import { installMockCardHelpers } from "./mockCardHelpers"
import {
  applyServiceCall,
  createMockHass,
  SERVICE_LATENCY_MS,
  type MockStates,
  type ServiceCall,
} from "./mockHass"
import { previewEntities, previewSections } from "./previewDashboard"
// Registers all custom elements and injects the card styles, as in HA
import "../ha-homepanel-components"

installHaIconStub()
installMockCardHelpers()

const HASS_CHURN_INTERVAL_MS = 1000
const SERVICE_LOG_SIZE = 8

export function PreviewApp() {
  const [states, setStates] = useState<MockStates>(previewEntities)
  const [serviceCalls, setServiceCalls] = useState<ServiceCall[]>([])
  const [churn, setChurn] = useState(false)
  const [, forceRender] = useState(0)

  // HA hands out a new hass instance on every state change of any device.
  // Churn simulates that background noise, to verify memoization holds up.
  useEffect(() => {
    if (!churn) return
    const interval = setInterval(
      () => forceRender((value) => value + 1),
      HASS_CHURN_INTERVAL_MS
    )
    return () => clearInterval(interval)
  }, [churn])

  const callService = useCallback(
    async (
      domain: string,
      service: string,
      data: Record<string, unknown> = {}
    ) => {
      setServiceCalls((prev) =>
        [
          { time: new Date().toLocaleTimeString(), domain, service, data },
          ...prev,
        ].slice(0, SERVICE_LOG_SIZE)
      )
      // HA needs a moment before the new state comes back
      await new Promise((resolve) => setTimeout(resolve, SERVICE_LATENCY_MS))
      setStates((prev) => applyServiceCall(prev, domain, service, data))
    },
    []
  )

  const setEntityState = useCallback((entityId: string, state: string) => {
    setStates((prev) => ({
      ...prev,
      [entityId]: { ...prev[entityId], state },
    }))
  }, [])

  // Deliberately built on every render - a fresh instance, just like in HA
  const hass = createMockHass(states, callService)

  return (
    <HomeAssistantContext.Provider value={hass}>
      <div className="min-h-screen w-full bg-neutral-900 text-white flex flex-row items-start gap-6 p-6">
        <aside className="w-80 shrink-0 flex flex-col gap-4">
          <div>
            <h1 className="text-xl font-bold">Component preview</h1>
            <p className="text-xs text-neutral-400">
              Cards are mounted as the same custom elements Home Assistant
              creates, driven by a mock <code>hass</code>.
            </p>
          </div>

          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-bold uppercase text-neutral-400">
              Entities
            </h2>
            {Object.entries(states).map(([entityId, entity]) => (
              <div
                key={entityId}
                className="flex flex-col gap-1 bg-neutral-800 p-2"
              >
                <div className="text-xs text-neutral-400">{entityId}</div>
                <div className="flex flex-row gap-2">
                  <input
                    className="flex-1 min-w-0 bg-neutral-900 border border-neutral-700 px-2 py-1 text-sm"
                    value={entity.state}
                    onChange={(event) =>
                      setEntityState(entityId, event.target.value)
                    }
                  />
                  <button
                    className="px-2 py-1 text-xs bg-neutral-700 hover:bg-neutral-600 cursor-pointer"
                    onClick={() =>
                      setEntityState(
                        entityId,
                        entity.state === "on" ? "off" : "on"
                      )
                    }
                  >
                    toggle
                  </button>
                </div>
              </div>
            ))}
            <button
              className="px-2 py-1 text-xs bg-neutral-700 hover:bg-neutral-600 cursor-pointer"
              onClick={() => setStates(previewEntities)}
            >
              reset entities
            </button>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="text-sm font-bold uppercase text-neutral-400">
              hass churn
            </h2>
            <label className="flex flex-row items-center gap-2 text-xs text-neutral-300">
              <input
                type="checkbox"
                checked={churn}
                onChange={(event) => setChurn(event.target.checked)}
              />
              push a new hass instance every second
            </label>
          </section>

          <section className="flex flex-col gap-1">
            <h2 className="text-sm font-bold uppercase text-neutral-400">
              Service calls
            </h2>
            {serviceCalls.length === 0 && (
              <div className="text-xs text-neutral-500">nothing yet</div>
            )}
            {serviceCalls.map((call, index) => (
              <div key={index} className="text-xs text-neutral-300">
                <span className="text-neutral-500">{call.time}</span>{" "}
                {call.domain}.{call.service}{" "}
                <span className="text-neutral-400">
                  {JSON.stringify(call.data)}
                </span>
              </div>
            ))}
          </section>
        </aside>

        <main className="flex-1 flex flex-col gap-6">
          {previewSections.map((section) => (
            <section key={section.title} className="flex flex-col gap-2">
              <div>
                <h2 className="text-sm font-bold uppercase text-neutral-400">
                  {section.title}
                </h2>
                {section.description && (
                  <p className="text-xs text-neutral-500">
                    {section.description}
                  </p>
                )}
              </div>
              <div className="flex flex-row flex-wrap items-start gap-1 bg-neutral-800 p-2 w-fit">
                {section.cards.map((card, index) => (
                  <HAWrapper key={index} card={card} />
                ))}
              </div>
            </section>
          ))}
        </main>
      </div>
    </HomeAssistantContext.Provider>
  )
}
