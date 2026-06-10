import React from "react";
import { Sun, Cloud, CloudRain, Snowflake, CloudLightning, Thermometer, Droplets, Wind, Sparkles } from "lucide-react";
import { WeatherData } from "../types";

interface WeatherWidgetProps {
  weather: WeatherData;
  onOptimizeClimate?: (targetTemp: number) => void;
}

export default function WeatherWidget({ weather, onOptimizeClimate }: WeatherWidgetProps) {
  const getWeatherIcon = (condition: string, size = 24) => {
    switch (condition) {
      case "Sunny":
        return <Sun className="text-amber-400 animate-pulse" size={size} />;
      case "Cloudy":
        return <Cloud className="text-slate-400" size={size} />;
      case "Rainy":
        return <CloudRain className="text-blue-400" size={size} />;
      case "Snowing":
        return <Snowflake className="text-sky-300" size={size} />;
      case "Stormy":
        return <CloudLightning className="text-purple-400" size={size} />;
      default:
        return <Sun className="text-amber-400" size={size} />;
    }
  };

  // Build a weather recommendation
  const getRecommendation = () => {
    switch (weather.condition) {
      case "Sunny":
        if (weather.temp > 75) {
          return {
            text: "Sunny & warm today. We recommend shading south-facing rooms and setting AC to 74°F.",
            target: 74,
          };
        } else {
          return {
            text: "Pleasant sunshine. Ideal for open-window cooling to save electricity.",
            target: 71,
          };
        }
      case "Cloudy":
        return {
          text: "Indirect daylight. Solar harness is moderate. Thermostat can be set to 69°F.",
          target: 69,
        };
      case "Rainy":
      case "Stormy":
        return {
          text: "Rainy weather detected. Ensure outdoor plugs are secure & set target humidity to 45%.",
          target: 68,
        };
      case "Snowing":
        return {
          text: "Freezing external temp. Activating thermostat smart heating to 72°F is recommended.",
          target: 72,
        };
      default:
        return {
          text: "Optimal system status aligned.",
          target: 70,
        };
    }
  };

  const rec = getRecommendation();

  return (
    <div id="weather-widget-card" className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-6 shadow-xl relative overflow-hidden transition-colors duration-300">
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 dark:bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
      
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
            Outdoor Weather
          </h3>
          <p className="text-sm text-slate-400 dark:text-slate-500 font-mono">
            Location: Smart Estate v4
          </p>
        </div>
        <div className="flex items-center gap-2 bg-amber-500/10 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs px-2.5 py-1 rounded-full font-medium">
          <Sparkles size={12} className="shrink-0" />
          <span>Automation Hook Ready</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center mb-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl shrink-0">
            {getWeatherIcon(weather.condition, 40)}
          </div>
          <div>
            <div className="flex items-baseline">
              <span className="text-4xl font-extrabold text-slate-800 dark:text-white leading-none">
                {weather.temp}
              </span>
              <span className="text-xl font-semibold text-amber-500">°F</span>
            </div>
            <p className="text-base font-semibold text-slate-700 dark:text-slate-300 mt-1">
              {weather.condition}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-l border-slate-100 dark:border-slate-800/80 pl-0 md:pl-6">
          <div className="flex items-center gap-2.5">
            <Droplets className="text-sky-500 shrink-0" size={18} />
            <div>
              <p className="text-xs text-slate-400 dark:text-slate-500">Humidity</p>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{weather.humidity}%</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Wind className="text-emerald-500 shrink-0" size={18} />
            <div>
              <p className="text-xs text-slate-400 dark:text-slate-500">Wind</p>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{weather.windSpeed} mph</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6 p-4 bg-amber-500/5 dark:bg-amber-400/5 border border-amber-300/30 dark:border-amber-500/20 rounded-2xl flex gap-3 items-start">
        <Sparkles className="text-amber-500 shrink-0 mt-0.5" size={16} />
        <div className="flex-1">
          <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
            AI Smart Recommendation
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
            {rec.text}
          </p>
          {onOptimizeClimate && (
            <button
              id="optimize-climate-btn"
              onClick={() => onOptimizeClimate(rec.target)}
              className="mt-2.5 text-xs font-bold text-amber-500 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 flex items-center gap-1 transition-all"
            >
              Apply Climate Optimization ({rec.target}°F) &rarr;
            </button>
          )}
        </div>
      </div>

      <div>
        <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
          7-Day Outlook Forecast
        </h4>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {weather.forecast.map((f, idx) => (
            <div
              key={idx}
              className="bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl p-2.5 text-center transition-transform hover:-translate-y-0.5"
            >
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">{f.day}</p>
              <div className="flex justify-center mb-1.5">{getWeatherIcon(f.condition, 16)}</div>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{f.temp}°</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
