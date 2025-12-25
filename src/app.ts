import "dotenv/config";
import express, { Request, Response } from "express";
import path from "path";

const app = express();
const port = 3000;

app.use(express.static(path.join(__dirname, "../public")));

type WeatherResp = {
  coord: { lon: number; lat: number };
  main: { temp: number };
  weather: { description: string; icon: string }[];
};

type PollutionResp = {
  list: {
    main: { aqi: number };
    components: { pm2_5: number; pm10: number };
  }[];
};

app.get("/api/weather", async (req: Request, res: Response) => {
  const city = (req.query.city as string) || "London";
  const appKey = process.env.OPENWEATHER_KEY;

  if (!appKey) {
    return res.status(500).json({ message: "Missing OPENWEATHER_KEY" });
  }

  try {
    const weatherRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${appKey}&units=metric`
    );
    const weatherData = (await weatherRes.json()) as WeatherResp;

    const { lat, lon } = weatherData.coord;

    const pollutionRes = await fetch(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${appKey}`
    );
    const pollutionData = (await pollutionRes.json()) as PollutionResp;

    res.json({
      city,
      temp: weatherData.main.temp,
      desc: weatherData.weather[0].description,
      iconUrl: `https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`,
      aqi: pollutionData.list[0].main.aqi,
      pm25: pollutionData.list[0].components.pm2_5,
      pm10: pollutionData.list[0].components.pm10
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching weather data" });
  }
});

app.listen(port, () => {
  console.log(`http://localhost:${port}`);
});
