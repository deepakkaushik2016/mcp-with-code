/**
 * Weather MCP Server
 * Provides weather information for cities
 */

export interface WeatherData {
  city: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
}

/**
 * Get current weather for a city
 * @param city - The city name
 * @returns Weather data for the specified city
 */
export async function getWeather(city: string): Promise<WeatherData> {
  // In a real implementation, this would call an MCP server
  // For this demo, we'll simulate the response
  console.log(`[Weather MCP] Getting weather for ${city}`);

  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 100));

  // Mock weather data
  const mockData: Record<string, WeatherData> = {
    'san francisco': {
      city: 'San Francisco',
      temperature: 18,
      condition: 'Foggy',
      humidity: 75,
      windSpeed: 15
    },
    'new york': {
      city: 'New York',
      temperature: 12,
      condition: 'Partly Cloudy',
      humidity: 60,
      windSpeed: 20
    },
    'london': {
      city: 'London',
      temperature: 10,
      condition: 'Rainy',
      humidity: 85,
      windSpeed: 25
    }
  };

  const normalizedCity = city.toLowerCase();
  return mockData[normalizedCity] || {
    city,
    temperature: 20,
    condition: 'Sunny',
    humidity: 50,
    windSpeed: 10
  };
}

/**
 * Get weather forecast for multiple days
 * @param city - The city name
 * @param days - Number of days to forecast
 * @returns Array of weather data for each day
 */
export async function getForecast(city: string, days: number): Promise<WeatherData[]> {
  console.log(`[Weather MCP] Getting ${days}-day forecast for ${city}`);

  await new Promise(resolve => setTimeout(resolve, 150));

  const currentWeather = await getWeather(city);
  const forecast: WeatherData[] = [];

  for (let i = 0; i < days; i++) {
    forecast.push({
      ...currentWeather,
      temperature: currentWeather.temperature + (Math.random() * 6 - 3),
      humidity: Math.min(100, Math.max(0, currentWeather.humidity + (Math.random() * 20 - 10)))
    });
  }

  return forecast;
}
