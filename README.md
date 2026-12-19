# Homepanel custom components for Home Assistant

## Work in progress
This library is a work in progress. Although some components already function, they are not ready for production use yet.  

## Building

```
yarn
yarn run build
```

this produces `dist/ha-homepanel-components.js` which needs to be copied to HA's `www` directory.

## Installation in HA

- add `local/ha-homepanel-components.js` as custom resource

## Usage

Example:

```
      - type: custom:ha-homepanel-indicator-widget
        entity: sensor.meter_1_phase_b_voltage
      - type: custom:ha-homepanel-indicator-widget
        entity: sensor.plant_monitor_01_soil_moisture
        entitySW: sensor.plant_monitor_01_tze284_aao3yzhs_ts0601_temperature
```

### Switch button

A square on/off button. It reflects the entity state and toggles it on click.

```
      - type: custom:ha-homepanel-switch-button
        entity: light.kitchen_ceiling
        title: Kitchen
        iconOn: mdi:lightbulb-on
        iconOff: mdi:lightbulb-outline
        bgColorOn: Information
```

Options:

| Option | Default | Description |
| --- | --- | --- |
| `entity` | - | Entity to display and toggle (required) |
| `title` / `titleExpr` | entity friendly name | Caption below the icon |
| `onState` | `on` | Entity state that is considered "on" |
| `icon` | - | Icon used for both states |
| `iconOn` / `iconOff` | `icon` | Per-state icons |
| `iconExpr` | - | Expression resolving to an icon name, overrides the above |
| `labelOn` / `labelOff` | `ON` / `OFF` | Text shown when no icon is configured |
| `bgColorOn` | `Normal` | Background color when on (named theme color or CSS color) |
| `bgColorOff` | gray | Background color when off |
| `bgColorExpr` | - | Expression resolving to a color, overrides the above |
| `serviceOn` / `serviceOff` | `homeassistant.turn_on` / `homeassistant.turn_off` | Services called with `entity_id` of the entity |

The new state is shown immediately (optimistically) and reconciled once Home Assistant
reports the entity state back. Unavailable entities are rendered dimmed and ignore clicks.

### Push button

A square button that just fires an action - no state is displayed.

```
      - type: custom:ha-homepanel-push-button
        title: Movie mode
        icon: mdi:movie-open
        service: script.turn_on
        entity: script.movie_mode
      - type: custom:ha-homepanel-push-button
        title: Restart AC
        icon: mdi:air-conditioner
        service: automation.trigger
        serviceData:
          entity_id: automation.restart_ac
        bgColor: Warning
```

Options:

| Option | Default | Description |
| --- | --- | --- |
| `service` | - | Service to call, as `domain.service` |
| `entity` | - | Passed as `entity_id` to the service; also provides the default title |
| `serviceData` | `{}` | Additional service data (takes precedence over `entity`) |
| `actionExpr` | - | Expression resolving to `domain.service[:entity_id]`, overrides `service` |
| `title` / `titleExpr` | entity friendly name | Caption below the icon |
| `icon` / `iconExpr` | - | Icon |
| `bgColor` / `bgColorExpr` | gray | Background color (named theme color or CSS color) |

The button flashes briefly when pressed, to acknowledge the action.

## Preview (development)

The cards can be developed without deploying to Home Assistant:

```
yarn dev
```

This serves a preview page (`src/preview/`) that mounts every card as the very same
custom element HA creates - through `setConfig()`, the `hass` setter and the shadow
DOM - but driven by a mock `hass`:

- the sidebar lists the mock entities; edit a state or hit `toggle` to see the cards react
- service calls made by the cards are logged in the sidebar instead of reaching HA,
  and `turn_on` / `turn_off` / `toggle` are applied to the mock state after a short
  delay, like a real HA round trip
- `hass churn` pushes a new `hass` instance every second without changing any state,
  which is how HA behaves - handy for checking that memoization holds
- nested cards inside the container cards are created through a stub of
  `window.loadCardHelpers`

The card configurations live in `src/preview/previewDashboard.ts` and are written
exactly as they would be in a dashboard, so they double as usage examples.

One thing differs from the real HA environment: MDI icons are not available, so
`<ha-icon>` is stubbed - a few common glyphs are drawn and everything else shows a
dashed placeholder with the icon name.

The preview has its own stylesheet (`src/preview/preview.css`). `src/App.css`, which
is the one shipped to HA, only scans `src/cards` and `src/utils` - without that,
Tailwind also picks up class-looking words from the preview and the README and bakes
them into the bundle.

## React

The custom components are implemented in React and Tailwind.

Bridging between React and web components (used by HA) is not trivial and implementation was heavily inspired by:

- https://community.home-assistant.io/t/lovelace-react-custom-lovelace-card-with-preact-signals-react/640053/14
- https://github.com/samuelthng/homeassistant-react-lovelace
- https://github.com/EnkodoNL/tabbed-card-programmable

As of now, the rendering is not optimized and components are re-rendered on each change of the `hass` object (callback from HA). The `homeassistant-react-lovelace` project explores the possibility of using preact signals to optimize this, but I had problems with this approach (all cards shared the same state).
