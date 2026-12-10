// ============================================================================
// Weather Forecaster - Project 2 (Beginner - Intermediate)
// ----------------------------------------------------------------------------
// A real API project with no API key required:
//
//   Geocoding:  https://geocoding-api.open-meteo.com   (city name -> coordinates)
//   Forecast:   https://api.open-meteo.com             (coordinates -> weather)
//
// What it teaches:
//   - async/await + fetch with real error handling
//   - loading / error / success states (Module 7 + 10)
//   - useEffect for initial data loading, with cleanup (Module 9)
//   - AbortController to cancel an outdated request
//   - deriving view data from raw API responses
//
// The component keeps one AbortController in a ref so a new search cancels the
// previous one. This avoids "race conditions" where an older, slower response
// overwrites a newer one.
// ============================================================================

import { useEffect, useRef, useState } from "react";
import Callout from "../components/ui/Callout";
import Icon from "../components/ui/Icon";
import PageHeader from "../components/ui/PageHeader";

const QUICK_CITIES = ["Cape Town", "London", "New York", "Tokyo", "Sydney"];

function geocodingUrl(name) {
  return (
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
    encodeURIComponent(name) +
    "&count=5&language=en&format=json"
  );
}

function forecastUrl(place) {
  return (
    "https://api.open-meteo.com/v1/forecast" +
    "?latitude=" + place.latitude +
    "&longitude=" + place.longitude +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature," +
    "is_day,weather_code,wind_speed_10m&timezone=auto"
  );
}

// Convert a WMO weather code into a friendly label and an icon group.
// Reference: https://open-meteo.com/en/docs (Weather variable documentation)
function describeWeather(code, isDay) {
  if (code === 0) {
    return { label: isDay ? "Clear sky" : "Clear night", group: "clear" };
  }
  if (code === 1 || code === 2) {
    return { label: "Partly cloudy", group: "cloud" };
  }
  if (code === 3) {
    return { label: "Overcast", group: "cloud" };
  }
  if (code === 45 || code === 48) {
    return { label: "Fog", group: "fog" };
  }
  if ([51, 53, 55, 56, 57].includes(code)) {
    return { label: "Drizzle", group: "rain" };
  }
  if ([61, 63, 65, 66, 67].includes(code)) {
    return { label: "Rain", group: "rain" };
  }
  if ([71, 73, 75, 77].includes(code)) {
    return { label: "Snow", group: "snow" };
  }
  if ([80, 81, 82].includes(code)) {
    return { label: "Rain showers", group: "rain" };
  }
  if (code === 85 || code === 86) {
    return { label: "Snow showers", group: "snow" };
  }
  if ([95, 96, 99].includes(code)) {
    return { label: "Thunderstorm", group: "storm" };
  }
  return { label: "Unknown conditions", group: "cloud" };
}

function Frame({ children, color }) {
  return (
    <svg
      className="weather-card__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ color }}
    >
      {children}
    </svg>
  );
}

function WeatherIcon({ group, isDay }) {
  const cloud = (
    <path d="M6 17h11a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6-1.4A3.5 3.5 0 0 0 6 17Z" />
  );

  if (group === "clear") {
    if (!isDay) {
      return (
        <Frame color="var(--primary)">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </Frame>
      );
    }
    return (
      <Frame color="var(--warning)">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </Frame>
    );
  }

  if (group === "rain") {
    return (
      <Frame color="var(--accent)">
        {cloud}
        <path d="M8 20l-1 2M12 20l-1 2M16 20l-1 2" />
      </Frame>
    );
  }

  if (group === "snow") {
    return (
      <Frame color="var(--accent)">
        {cloud}
        <path d="M8 20h.01M12 20h.01M16 20h.01M10 22h.01M14 22h.01" />
      </Frame>
    );
  }

  if (group === "storm") {
    return (
      <Frame color="var(--warning)">
        {cloud}
        <path d="M12 18l-2 3h3l-2 3" />
      </Frame>
    );
  }

  if (group === "fog") {
    return (
      <Frame color="var(--muted)">
        {cloud}
        <path d="M5 20h14M7 22h10" />
      </Frame>
    );
  }

  return <Frame color="var(--text-soft)">{cloud}</Frame>;
}

export default function Weather() {
  const [query, setQuery] = useState("Cape Town");
  // The app loads a default city on mount, so the initial state is "loading".
  const [status, setStatus] = useState("loading"); // loading | error | success
  const [error, setError] = useState("");
  const [results, setResults] = useState([]);
  const [location, setLocation] = useState(null);
  const [weather, setWeather] = useState(null);

  // Keep the current request's AbortController so a new search can cancel it.
  const controllerRef = useRef(null);

  function beginRequest() {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    return controller;
  }

  async function requestForecast(place, signal) {
    const response = await fetch(forecastUrl(place), { signal });
    if (!response.ok) {
      throw new Error("Could not load the weather. Please try again.");
    }
    return response.json();
  }

  async function runSearch(name) {
    const trimmed = name.trim();
    if (trimmed === "") {
      setStatus("error");
      setError("Type a city name first.");
      return;
    }

    const controller = beginRequest();
    setStatus("loading");
    setError("");
    setResults([]);

    try {
      const geoResponse = await fetch(geocodingUrl(trimmed), {
        signal: controller.signal,
      });
      if (!geoResponse.ok) {
        throw new Error("Could not search for that city.");
      }

      const geoData = await geoResponse.json();
      const matches = geoData.results ?? [];

      if (matches.length === 0) {
        setStatus("error");
        setError('No places found for "' + trimmed + '". Try another spelling.');
        return;
      }

      setResults(matches);
      const forecast = await requestForecast(matches[0], controller.signal);

      setLocation(matches[0]);
      setWeather(forecast);
      setQuery(matches[0].name);
      setStatus("success");
    } catch (caught) {
      if (caught.name === "AbortError") return; // a newer search replaced this one
      setStatus("error");
      setError(caught.message || "Something went wrong.");
    }
  }

  async function loadPlace(place) {
    const controller = beginRequest();
    setStatus("loading");
    setError("");

    try {
      const forecast = await requestForecast(place, controller.signal);
      setLocation(place);
      setWeather(forecast);
      setStatus("success");
    } catch (caught) {
      if (caught.name === "AbortError") return;
      setStatus("error");
      setError(caught.message || "Something went wrong.");
    }
  }

  // Initial load of a default city. Every setState here happens *after* an
  // await, so the effect does not trigger a synchronous render cascade. The
  // cleanup cancels the request and ignores a late response if we unmount.
  useEffect(() => {
    const controller = beginRequest();
    let cancelled = false;

    async function loadInitial() {
      try {
        const geoResponse = await fetch(geocodingUrl("Cape Town"), {
          signal: controller.signal,
        });
        if (!geoResponse.ok) {
          throw new Error("Could not search for that city.");
        }

        const geoData = await geoResponse.json();
        const matches = geoData.results ?? [];
        if (matches.length === 0) {
          throw new Error("No places found for Cape Town.");
        }

        const forecast = await requestForecast(matches[0], controller.signal);
        if (cancelled) return;

        setResults(matches);
        setLocation(matches[0]);
        setWeather(forecast);
        setQuery(matches[0].name);
        setStatus("success");
      } catch (caught) {
        if (caught.name === "AbortError" || cancelled) return;
        setStatus("error");
        setError(caught.message || "Something went wrong.");
      }
    }

    loadInitial();

    return () => {
      cancelled = true;
      controllerRef.current?.abort();
    };
  }, []);

  const current = weather?.current;
  const units = weather?.current_units;
  const description = current
    ? describeWeather(current.weather_code, Boolean(current.is_day))
    : null;

  return (
    <div className="weather">
      <PageHeader
        eyebrow="Project 2 · Beginner - Intermediate"
        title="Weather Forecaster"
        intro="Search any city and get live current conditions from Open-Meteo, a free API that needs no key. It demonstrates real fetching, loading and error states."
        meta={
          <span className="badge badge--accent">
            Powered by Open-Meteo · no API key
          </span>
        }
        actions={
          <a className="btn btn--ghost btn--sm" href="#/projects">
            Back to projects
          </a>
        }
      />

      <form
        className="weather__search"
        onSubmit={(event) => {
          event.preventDefault();
          runSearch(query);
        }}
      >
        <input
          className="input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search a city, e.g. Nairobi"
          aria-label="City name"
        />
        <button className="btn" type="submit" disabled={status === "loading"}>
          <Icon name="search" size={16} />
          Search
        </button>
      </form>

      <div className="weather__quick">
        <span className="text-small text-muted" style={{ alignSelf: "center" }}>
          Try:
        </span>
        {QUICK_CITIES.map((city) => (
          <button
            key={city}
            type="button"
            className="chip"
            onClick={() => {
              setQuery(city);
              runSearch(city);
            }}
          >
            {city}
          </button>
        ))}
      </div>

      <div className="weather__status">
        {status === "loading" && (
          <div className="weather__loading">
            <span className="spinner" aria-hidden="true" />
            Loading weather...
          </div>
        )}

        {status === "error" && (
          <Callout variant="danger" title="Could not load the weather">
            <p style={{ margin: "0 0 10px" }}>{error}</p>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => runSearch(query)}
            >
              <Icon name="refresh" size={14} />
              Try again
            </button>
          </Callout>
        )}

        {status === "success" && current && location && (
          <>
            {results.length > 1 && (
              <div className="weather__results">
                <span className="text-small text-muted" style={{ alignSelf: "center" }}>
                  Other matches:
                </span>
                {results.slice(0, 5).map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    className={
                      "chip" + (location.id === place.id ? " is-active" : "")
                    }
                    aria-pressed={location.id === place.id}
                    onClick={() => loadPlace(place)}
                  >
                    {place.name}
                    {place.country ? ", " + place.country : ""}
                  </button>
                ))}
              </div>
            )}

            <div className="weather-card">
              <div className="weather-card__head">
                <div>
                  <h2 className="weather-card__place">
                    {location.name}
                    {location.admin1 && location.admin1 !== location.name && (
                      <span className="weather-card__country">
                        {" · " + location.admin1}
                      </span>
                    )}
                  </h2>
                  <span className="weather-card__country">{location.country}</span>
                  <div className="weather-card__temp">
                    <strong>{Math.round(current.temperature_2m)}</strong>
                    <span>{units.temperature_2m}</span>
                  </div>
                  <p className="weather-card__desc">{description.label}</p>
                </div>
                <WeatherIcon
                  group={description.group}
                  isDay={Boolean(current.is_day)}
                />
              </div>

              <div className="weather-metrics">
                <div className="metric">
                  <div className="metric__label">Feels like</div>
                  <div className="metric__value">
                    {Math.round(current.apparent_temperature)}
                    {units.apparent_temperature}
                  </div>
                </div>
                <div className="metric">
                  <div className="metric__label">Humidity</div>
                  <div className="metric__value">
                    {current.relative_humidity_2m}
                    {units.relative_humidity_2m}
                  </div>
                </div>
                <div className="metric">
                  <div className="metric__label">Wind</div>
                  <div className="metric__value">
                    {current.wind_speed_10m} {units.wind_speed_10m}
                  </div>
                </div>
              </div>

              <p className="weather-card__updated">
                Local time {current.time.replace("T", " ")} · {weather.timezone}
              </p>
            </div>
          </>
        )}

      </div>

      <Callout variant="info" title="How the request flow works">
        <ol style={{ margin: 0 }}>
          <li>The city name is sent to the geocoding API to get coordinates.</li>
          <li>The coordinates are sent to the forecast API.</li>
          <li>
            A new search aborts the previous request with{" "}
            <code>AbortController</code>, so stale responses cannot overwrite
            newer ones.
          </li>
          <li>
            Loading and error states are rendered conditionally, so the UI always
            explains what is happening.
          </li>
        </ol>
      </Callout>
    </div>
  );
}
