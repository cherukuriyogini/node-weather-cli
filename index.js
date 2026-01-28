const https = require('https');

// Read city from command-line arguments
const city = process.argv[2];

if (!city) {
  console.log("Please provide a city name.");
  process.exit(1);
}

// Function to fetch weather data
async function getWeather(city) {
  return new Promise((resolve, reject) => {
    https.get(`https://wttr.in/${city}?format=j1`, (response) => {
      let data = '';

      response.on('data', chunk => data += chunk);

      response.on('end', () => {
        try {
          const parsedData = JSON.parse(data);
          
          // Check if API returned an error
          if (parsedData.error) {
            reject(new Error("Invalid city name or API error"));
          }
          
          // Check if no weather data found
          if (!parsedData.current_condition || parsedData.current_condition.length === 0) {
            reject(new Error(`City "${city}" not found. Please check the spelling.`));
          }
          
          resolve(parsedData);
        } catch (error) {
          reject(new Error("Failed to parse weather data"));
        }
      });
    }).on('error', (error) => {
      if (error.code === 'ENOTFOUND') {
        reject(new Error("Network error: Cannot reach the weather API. Check your internet connection."));
      } else if (error.code === 'ETIMEDOUT') {
        reject(new Error("Request timeout: The weather API took too long to respond."));
      } else {
        reject(new Error(`Network error: ${error.message}`));
      }
    });
  });
}

// Function to extract temperature and description
function extractWeatherInfo(data) {
  try {
    const currentCondition = data.current_condition[0];
    const temperature = currentCondition.temp_C;
    const description = currentCondition.weatherDesc[0].value;
    const humidity = currentCondition.humidity;
    const windSpeed = currentCondition.windspeedKmph;

    return {
      temperature,
      description,
      humidity,
      windSpeed
    };
  } catch (error) {
    throw new Error("Failed to extract weather information from API response");
  }
}

// Main execution
(async () => {
  try {
    const weatherData = await getWeather(city);
    const weather = extractWeatherInfo(weatherData);
    
    console.log(`\n🌍 Weather for ${city}:`);
    console.log(`🌡️  Temperature: ${weather.temperature}°C`);
    console.log(`📝 Condition: ${weather.description}`);
    console.log(`💧 Humidity: ${weather.humidity}%`);
    console.log(`💨 Wind Speed: ${weather.windSpeed} km/h\n`);
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
})();
