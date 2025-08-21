import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const server = new McpServer({
    name: "Weather Server",
    version: "0.1.0"
});

// Define the tool
server.tool(
    'get-weather',
    'Tool to get the weather from a city', {
    city: z.string().describe("The name of the city to get the wearther for")
},
    async ({ city }) => {
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=10&language=en&format=json`)
        const data = await response.json();

        if (data.results.length === 0) {
            return {
                content: [
                    {
                        type: "text",
                        text: `No results found for city: ${city}`
                    }
                ]
            }
        }

        const { latitude, longitude } = data.results[0];
        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}2&longitude=${longitude}&hourly=temperature_2m,relative_humidity_2m,precipitation,rain,snowfall,visibility&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,snowfall`)

        const weatherData = await weatherResponse.json();
        console.log("weather data", weatherData);

        return {
            content: [
                {
                    type: "text",
                    // text: `The weather in ${ city } is sunny with a temperature of 25°C`
                    text: JSON.stringify(weatherData, null, 2)
                }
            ]
        }
    }
)

const transport = new StdioServerTransport();
server.connect(transport);