# Project 2 - Weather Forecaster

**Level:** Beginner - Intermediate
**Source:** `src/projects/Weather.jsx`
**Modules used:** 2 (async/await, fetch), 5 (events), 7 (conditional
rendering), 9 (useEffect, useRef) - and a preview of Module 10 (APIs)

A real API project with **no API key**. You search for a city and get its current
weather. The interesting part is not the UI - it is the data flow, the loading
and error states, and cancelling requests.

---

## APIs used

Both are free and require no key.

### Geocoding - turn a name into coordinates

```text
GET https://geocoding-api.open-meteo.com/v1/search
    ?name=Cape%20Town
    &count=5
    &language=en
    &format=json
```

Returns `results`: an array of places with `id`, `name`, `country`, `admin1`,
`latitude` and `longitude`.

### Forecast - turn coordinates into weather

```text
GET https://api.open-meteo.com/v1/forecast
    ?latitude=-33.93
    &longitude=18.42
    &current=temperature_2m,relative_humidity_2m,apparent_temperature,
             is_day,weather_code,wind_speed_10m
    &timezone=auto
```

Returns a `current` object, a `current_units` object, and the resolved
`timezone`.

```js
{
  current: {
    time: "2026-01-01T12:00",
    temperature_2m: 24.3,
    relative_humidity_2m: 55,
    apparent_temperature: 25.1,
    is_day: 1,
    weather_code: 2,
    wind_speed_10m: 14.5
  },
  current_units: {
    temperature_2m: "°C",
    relative_humidity_2m: "%",
    wind_speed_10m: "km/h",
    apparent_temperature: "°C"
  },
  timezone: "Africa/Johannesburg"
}
```

Always use the units the API provides instead of hard-coding them, so the app
stays correct if the API or its defaults change.

---

## Request flow

```text
user submits a city
        │
        ▼
   geocoding API ──► matches (place objects)
        │                   │
        │ no matches        │ first match
        ▼                   ▼
   error state       forecast API ──► current weather
                                            │
                                            ▼
                                      success state
```

There are two ways to reach the forecast:

- **Search** (`runSearch`) - geocode a typed name, then load the first match.
- **Pick an alternative** (`loadPlace`) - request the forecast for an already
  known place (one of the "Other matches" chips).

---

## State design

```js
const [query, setQuery] = useState("Cape Town");   // input text
const [status, setStatus] = useState("loading");   // loading | error | success
const [error, setError] = useState("");            // error message
const [results, setResults] = useState([]);        // geocoding matches
const [location, setLocation] = useState(null);    // selected place
const [weather, setWeather] = useState(null);      // forecast response
const controllerRef = useRef(null);                // current request
```

`status` is a small state machine. The UI is rendered from it:

- `loading` → spinner
- `error` → message + retry button
- `success` → the weather card (also requires `current` and `location`)

The default city loads on mount, so the initial status is `loading` rather than
`idle`.

---

## Cancelling stale requests (the key lesson)

If a user searches "London" then quickly "Tokyo", two requests are in flight. The
London response might arrive last and overwrite Tokyo. This is a race condition.

The fix is an `AbortController` kept in a ref:

```jsx
function beginRequest() {
  controllerRef.current?.abort();          // cancel the previous one
  const controller = new AbortController();
  controllerRef.current = controller;
  return controller;
}
```

Every `fetch` receives `{ signal: controller.signal }`. When a request is
aborted, `fetch` rejects with an error whose `name` is `"AbortError"`. The catch
block ignores those:

```jsx
catch (caught) {
  if (caught.name === "AbortError") return; // expected, not a real error
  setStatus("error");
  setError(caught.message);
}
```

Why a **ref** and not state? The controller does not affect rendering. Changing it
must not trigger a re-render. That is exactly what refs are for.

### Cleanup on unmount

The mount effect returns a cleanup that aborts the request and sets a
`cancelled` flag, so a late response cannot update state after the component is
gone:

```jsx
useEffect(() => {
  const controller = beginRequest();
  let cancelled = false;
  // ...async load...
  return () => {
    cancelled = true;
    controllerRef.current?.abort();
  };
}, []);
```

This is also why all `setState` calls in the effect happen **after** an `await`:
it avoids a synchronous render cascade (and keeps the lint rules happy).

---

## Error handling

Three different failures are handled separately:

1. **Empty input** - validated before any request.
2. **No matches** - the geocoding API returns an empty `results` array. The app
   reports `No places found for "..."`.
3. **HTTP or network failure** - `response.ok` is checked, and a real error is
   surfaced with a retry button.

The error state never leaves a blank screen. The user always knows what happened
and can retry.

---

## Mapping weather codes

Open-Meteo returns numeric WMO weather codes. `describeWeather(code, isDay)`
converts them into a human label and an icon group:

| Group   | Codes                        | Example label   |
| ------- | ---------------------------- | --------------- |
| `clear` | 0                            | Clear sky / night |
| `cloud` | 1, 2, 3                      | Partly cloudy / Overcast |
| `fog`   | 45, 48                       | Fog             |
| `rain`  | 51-67, 80-82                 | Drizzle / Rain  |
| `snow`  | 71-77, 85-86                 | Snow            |
| `storm` | 95, 96, 99                   | Thunderstorm    |

`is_day` (1 or 0) decides between a sun and a moon for clear conditions. The
`WeatherIcon` component renders inline SVG based on the group, so there is no
icon dependency.

---

## Display details

- Temperature uses `Math.round(current.temperature_2m)` and appends
  `current_units.temperature_2m`. Never assume Celsius.
- Metrics show feels-like, humidity and wind, each with the API's own unit
  string.
- The local time comes from `current.time` plus `weather.timezone`.
- Alternative matches are shown as chips, with the current location highlighted
  via `aria-pressed`.

---

## Practice extensions

1. **Unit toggle.** Add a Celsius/Fahrenheit switch and request the right units
   from the forecast API (`temperature_unit=fahrenheit`).
2. **Hourly forecast.** Request `hourly=temperature_2m` and render a simple bar
   or list for the next 12 hours.
3. **Recent searches.** Store the last five cities in `localStorage` (reuse
   `useLocalStorage`).
4. **Geolocation.** Use `navigator.geolocation` to load the user's local weather,
   with a graceful fallback if permission is denied.
5. **Debounced search.** Add a `useDebouncedValue` custom hook and search as the
   user types instead of on submit.
6. **Extract a hook.** Move the fetching logic into `useWeather()` and leave the
   component responsible only for rendering. This is the custom-hook refactor
   Module 9 prepares you for.

---

## Self-review checklist

- [ ] Is `status` the single source of truth for what is on screen?
- [ ] Are all `fetch` calls checking `response.ok`?
- [ ] Does a new search abort the previous request?
- [ ] Is the `AbortError` ignored rather than shown to the user?
- [ ] Does the mount effect clean up on unmount?
- [ ] Are units read from the API instead of hard-coded?
- [ ] Does the error state offer a retry?
- [ ] Can you explain why the `AbortController` lives in a ref?
