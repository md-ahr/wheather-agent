import { useState } from "react";

import { ThemeToggle } from "./components/theme-toggle";
import {
  getWeatherByCity,
  getWeatherInfoFromMessages,
  type WeatherInfo,
} from "./lib/agent";

function App() {
  const [city, setCity] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const trimmedCity = city.trim();
    if (!trimmedCity) return;

    setIsLoading(true);
    setError(null);
    setWeather(null);

    try {
      const result = await getWeatherByCity(trimmedCity);
      const info = getWeatherInfoFromMessages(result.messages);

      if (info) {
        setWeather(info);
      } else {
        setError("Could not read weather data from the agent response.");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <header className="flex shrink-0 items-center justify-end px-4 py-3 sm:px-6 sm:py-4">
        <ThemeToggle />
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 pb-8 sm:px-6 sm:pb-12">
        <h1 className="text-center text-2xl font-bold tracking-tight text-balance sm:text-3xl md:text-4xl">
          Get Weather By City
        </h1>

        <form
          className="mt-6 flex w-full max-w-lg flex-col gap-3 sm:mt-8 sm:flex-row sm:items-stretch sm:gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
        >
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="min-h-11 w-full min-w-0 flex-1 rounded-md border-2 border-gray-300 bg-white px-3 py-2.5 text-base text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none sm:text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-blue-400"
            placeholder="Enter city name"
            autoComplete="off"
            enterKeyHint="search"
          />
          <button
            type="submit"
            disabled={isLoading || !city.trim()}
            className="min-h-11 w-full shrink-0 cursor-pointer rounded-md bg-blue-500 px-4 py-2.5 text-base font-medium text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-5 sm:text-sm dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {isLoading ? "Getting..." : "Get Weather"}
          </button>
        </form>

        <div className="mt-8 flex w-full max-w-lg flex-col items-center gap-4 sm:mt-10">
          {isLoading && (
            <div
              className="h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900 dark:border-gray-100"
              aria-label="Loading"
            />
          )}

          {!isLoading && error && (
            <p className="w-full text-center text-base text-red-600 text-pretty sm:text-lg dark:text-red-400">
              {error}
            </p>
          )}

          {!isLoading && !error && !weather && (
            <p className="text-center text-base text-gray-500 text-pretty sm:text-lg dark:text-gray-400">
              Enter a city to see the weather
            </p>
          )}

          {!isLoading && weather && (
            <article className="w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="text-xl font-semibold wrap-break-words sm:text-2xl">
                {weather.city}
                {weather.country ? `, ${weather.country}` : ""}
              </h2>
              <p className="mt-1 text-base text-gray-600 text-pretty sm:text-lg dark:text-gray-400">
                {weather.condition}
              </p>

              <dl className="mt-5 grid grid-cols-1 gap-4 xs:grid-cols-2 sm:mt-6 sm:gap-5">
                <div className="rounded-lg bg-gray-50 px-4 py-3 dark:bg-gray-800/60">
                  <dt className="text-sm text-gray-500 dark:text-gray-400">
                    Temperature
                  </dt>
                  <dd className="mt-0.5 text-lg font-medium sm:text-xl">
                    {weather.temperature}
                  </dd>
                </div>
                <div className="rounded-lg bg-gray-50 px-4 py-3 dark:bg-gray-800/60">
                  <dt className="text-sm text-gray-500 dark:text-gray-400">
                    Feels like
                  </dt>
                  <dd className="mt-0.5 text-lg font-medium sm:text-xl">
                    {weather.feelsLike}
                  </dd>
                </div>
                <div className="rounded-lg bg-gray-50 px-4 py-3 dark:bg-gray-800/60">
                  <dt className="text-sm text-gray-500 dark:text-gray-400">
                    Humidity
                  </dt>
                  <dd className="mt-0.5 text-lg font-medium sm:text-xl">
                    {weather.humidity}
                  </dd>
                </div>
                <div className="rounded-lg bg-gray-50 px-4 py-3 dark:bg-gray-800/60">
                  <dt className="text-sm text-gray-500 dark:text-gray-400">
                    Wind
                  </dt>
                  <dd className="mt-0.5 text-lg font-medium sm:text-xl">
                    {weather.wind}
                  </dd>
                </div>
              </dl>
            </article>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
