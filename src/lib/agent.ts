import type { BaseMessage } from "@langchain/core/messages";
import { HumanMessage } from "@langchain/core/messages";
import { ChatOpenRouter } from "@langchain/openrouter";
import { createAgent, tool } from "langchain";
import { z } from "zod";

import { fetchWeatherForCity } from "./weather";

const getWeather = tool(
  async ({ city }) => JSON.stringify(await fetchWeatherForCity(city)),
  {
    name: "get_weather",
    description:
      "Get current weather for a city: temperature, feels-like, humidity, wind, and conditions",
    schema: z.object({
      city: z.string().describe("The city to get the weather for"),
    }),
  },
);

const agent = createAgent({
  model: new ChatOpenRouter({
    model: "z-ai/glm-4.5-air:free",
    apiKey: import.meta.env.VITE_OPENROUTER_API_KEY,
  }),
  tools: [getWeather],
});

export type AgentInvokeResult = {
  messages: BaseMessage[];
};

export async function getWeatherByCity(
  city: string,
): Promise<AgentInvokeResult> {
  return (await agent.invoke({
    messages: [
      new HumanMessage(
        `What is the current weather in ${city}? Use get_weather and summarize the results.`,
      ),
    ],
  } as Parameters<typeof agent.invoke>[0])) as AgentInvokeResult;
}

export { getWeatherInfoFromMessages, type WeatherInfo } from "./weather";
