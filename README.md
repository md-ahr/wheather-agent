# Wheather Agent

A small React app that looks up weather by city using a [LangChain](https://js.langchain.com/) agent backed by [OpenRouter](https://openrouter.ai/). The agent calls a `get_weather` tool that fetches live data from the [Open-Meteo](https://open-meteo.com/) APIs (geocoding + forecast).

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- LangChain (`createAgent`, tools, Zod schemas)
- OpenRouter (`@langchain/openrouter`)

## Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io/) (recommended) or npm
- An [OpenRouter API key](https://openrouter.ai/keys)

## Setup

1. Clone the repo and install dependencies:

   ```bash
   pnpm install
   ```

2. Copy the example env file and add your API key:

   ```bash
   cp .env.example .env
   ```

   Set `VITE_OPENROUTER_API_KEY` in `.env`. Vite exposes only variables prefixed with `VITE_` to the client bundle, so treat this key as public to anyone who can load the app.

3. Start the dev server:

   ```bash
   pnpm dev
   ```

   Open the URL shown in the terminal (usually `http://localhost:5173`), enter a city, and submit.

## Scripts

| Command            | Description                          |
| ------------------ | ------------------------------------ |
| `pnpm dev`         | Start Vite dev server                |
| `pnpm build`       | Typecheck and production build       |
| `pnpm preview`     | Preview the production build         |
| `pnpm typecheck`   | Run TypeScript without emitting      |
| `pnpm lint`        | Run ESLint                           |
| `pnpm lint:fix`    | Run ESLint with auto-fix             |
| `pnpm format`      | Format with Prettier                 |
| `pnpm format:check`| Check Prettier formatting            |

## How it works

1. The UI (`src/App.tsx`) sends the city name to `getWeatherByCity` in `src/lib/agent.ts`.
2. A LangChain agent (OpenRouter model `z-ai/glm-4.5-air:free`) receives a prompt to use the `get_weather` tool.
3. The tool calls `fetchWeatherForCity` in `src/lib/weather.ts`, which resolves coordinates via Open-Meteo geocoding and reads the current forecast.
4. The UI parses the tool result from the agent message history and renders temperature, humidity, wind, and conditions.

## Project layout

```
src/
  App.tsx                 # Weather lookup UI
  components/
    theme-toggle.tsx      # Light / dark / system theme
  hooks/
    use-theme.ts          # Theme persistence (localStorage)
  lib/
    agent.ts              # LangChain agent + OpenRouter
    weather.ts            # Open-Meteo API + response parsing
```
