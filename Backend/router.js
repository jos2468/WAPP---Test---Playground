require("dotenv").config();   
console.log("🔍 ENV LOADED =", process.env.WEATHER_API_KEY);
// const mongoose = require("mongoose");   
const express = require("express");
const cors = require("cors");
const port = process.env.PORT || 3000;
// const User = require("./model");        
// const bcrypt = require("bcrypt");       
// const jwt = require("jsonwebtoken");    
const path = require("path");
const axios = require("axios");      
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../")));

/*  
const mongoConnection = process.env.MONGO_URI;
const db = mongoose.connection;

db.on("connecting", () => console.log("Conectando..."));
db.on("connected", () => console.log("Conectado exitosamente"));
mongoose.connect(mongoConnection);
*/


const WEATHER_API_KEY = process.env.WEATHER_API_KEY;

if (!WEATHER_API_KEY) {
  console.warn("WARNING: WEATHER_API_KEY is missing in .env");
}

const weatherCache = new Map();

// ----------------------------- WEATHER API HANDLERS -----------------------------

async function fetchWeatherFromAPI(city, date) {
  const url = date
    ? `http://api.weatherapi.com/v1/history.json?key=${WEATHER_API_KEY}&q=${city}&dt=${date}`
    : `http://api.weatherapi.com/v1/current.json?key=${WEATHER_API_KEY}&q=${city}`;

  try {
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error(`Error consultando WeatherAPI para ${city}: ${error.message}`);
    throw error;
  }
}

app.get("/api/weather", async (req, res) => {
  const city = req.query.city;
  if (!city) return res.status(400).json({ message: "Se requiere la ciudad" });

  const cacheKey = city.toLowerCase();
  const currentTime = Date.now();

  if (weatherCache.has(cacheKey)) {
    const { data, timestamp } = weatherCache.get(cacheKey);
    if (currentTime - timestamp < 3600000) return res.json(data); // <1hr cache
  }

  try {
    const weatherData = await fetchWeatherFromAPI(city);
    weatherCache.set(cacheKey, { data: weatherData, timestamp: currentTime });
    return res.json(weatherData);
  } catch (error) {
    return res.status(500).json({ message: "Error al obtener datos del clima" });
  }
});

app.get("/api/autocomplete", async (req, res) => {
  const city = req.query.city;
  if (!city) return res.status(400).json({ message: "Se requiere ciudad" });

  try {
    const url = `http://api.weatherapi.com/v1/search.json?key=${WEATHER_API_KEY}&q=${city}`;
    const response = await axios.get(url);
    res.json(response.data);
  } catch (error) {
    console.error("Error en autocomplete:", error.message);
    res.status(500).json({ message: "Error al obtener sugerencias" });
  }
});

app.get("/api/weather/24hours", async (req, res) => {
  const city = req.query.city;
  if (!city) return res.status(400).json({ message: "Se requiere la ciudad" });

  const cacheKey = city.toLowerCase();
  const currentTime = new Date();
  const dataForGraph = [];

  for (let i = 0; i < 24; i++) {
    const pastTime = new Date(currentTime);
    pastTime.setHours(currentTime.getHours() - i);
    const dateString = pastTime.toISOString().split("T")[0];
    const hourString = pastTime.getHours().toString().padStart(2, "0");
    const hourKey = `${cacheKey}:${dateString}:${hourString}`;

    if (weatherCache.has(hourKey)) {
      dataForGraph.push(weatherCache.get(hourKey).data);
    } else {
      try {
        const weatherData = await fetchWeatherFromAPI(city, dateString);
        const hourData = weatherData.forecast.forecastday[0].hour.find(
          (h) => h.time.endsWith(`${hourString}:00`)
        );
        dataForGraph.push(hourData ?? { temp_c: null });
      } catch (error) {
        dataForGraph.push({ temp_c: null });
      }
    }
  }

  res.json(dataForGraph);
});

// ----------------------------- FRONTEND ROUTES -----------------------------

app.get("/", (req, res) =>
  res.sendFile(path.join(__dirname, "../Views/home.html"))
);
app.get("/home", (req, res) =>
  res.sendFile(path.join(__dirname, "../Views/home.html"))
);
app.get("/FavA", (req, res) =>
  res.sendFile(path.join(__dirname, "../Views/FavA.html"))
);
app.get("/aboutUs", (req, res) =>
  res.sendFile(path.join(__dirname, "../Views/aboutUs.html"))
);
app.get("/contactUs", (req, res) =>
  res.sendFile(path.join(__dirname, "../Views/contactUs.html"))
);

// ----------------------------- AUTH (DISABLED FOR NOW) -----------------------------

/*
app.get("/api/validate-token", authenticateToken, (req, res) => {
  res.status(200).json({ message: "Token válido" });
});

function authenticateToken(req, res, next) { ... }

app.post("/api/users", (req,res) => { ... });

app.post("/api/login", async (req, res) => { ... });
*/

// ----------------------------- SERVER START -----------------------------

app.listen(port, () => {
  console.log(`✅ Servidor ejecutándose en http://localhost:${port}`);
});
