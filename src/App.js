import React, { useState } from "react";
import "./App.css";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const API_KEY = "24c8f3d57c41d3246f1d79a570262329";

  const handleSearch = async () => {
    if (city.trim() === "") return;
    setLoading(true);

    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric&lang=vi`
      );
      const data = await res.json();

      if (data.cod !== "200") {
        setError("❌ Không tìm thấy thành phố!");
        setWeather(null);
        setLoading(false);
        return;
      }

      
      const current = {
        name: data.city.name,
        temp: data.list[0].main.temp,
        description: data.list[0].weather[0].description,
        icon: `https://openweathermap.org/img/wn/${data.list[0].weather[0].icon}@2x.png`,
      };

     
      const hourly = data.list.slice(0, 8).map((h) => ({
        time: new Date(h.dt * 1000).getHours(),
        temp: Math.round(h.main.temp),
        icon: `https://openweathermap.org/img/wn/${h.weather[0].icon}.png`,
      }));

      
      const daily = data.list.filter((item) =>
        item.dt_txt.includes("12:00:00")
      ).map((d) => ({
        date: new Date(d.dt * 1000).toLocaleDateString("vi-VN", {
          weekday: "long"
        }),
        temp_min: Math.round(d.main.temp_min),
        temp_max: Math.round(d.main.temp_max),
        icon: `https://openweathermap.org/img/wn/${d.weather[0].icon}.png`,
      }));

      setWeather({ current, hourly, daily });
      setError("");
      setCity("");
    } catch (err) {
      setError("⚠️ Có lỗi khi lấy dữ liệu!");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h2>Ứng dụng thời tiết</h2>
      <div className="search-box">
        <input
          type="text"
          placeholder="Nhập tên thành phố..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <button onClick={handleSearch}>Tìm kiếm</button>
      </div>

      {loading && <p>⏳ Đang tải dữ liệu...</p>}
      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="weather-app">
          
          <div className="current">
            <h2>{weather.current.name}</h2>
            <p>{weather.current.description}</p>
            <h1>{Math.round(weather.current.temp)}°C</h1>
            <img src={weather.current.icon} alt="icon" />
          </div>

   
          <div className="hourly">
            {weather.hourly.map((h, i) => (
              <div key={i} className="hour">
                <p>{h.time}h</p>
                <img src={h.icon} alt="icon" />
                <p>{h.temp}°</p>
              </div>
            ))}
          </div>

          
          <div className="daily">
            {weather.daily.map((d, i) => (
              <div key={i} className="day">
                <p>{d.date}</p>
                <img src={d.icon} alt="icon" />
                <p>{d.temp_max}° / {d.temp_min}°</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
