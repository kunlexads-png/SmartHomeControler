import React, { useState, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";
import { Bolt, Sun, Activity, Zap, ShieldAlert, Sparkles, RefreshCw, Layers } from "lucide-react";
import { SmartDevice, AIInsight } from "../types";
import { dailyEnergyData, weeklyEnergyData, monthlyEnergyData } from "../mockData";

interface EnergyMonitoringProps {
  devices: SmartDevice[];
  onAddAutomationRule?: (rule: { title: string; trigger: string; action: string }) => void;
}

export default function EnergyMonitoring({ devices, onAddAutomationRule }: EnergyMonitoringProps) {
  const [activeTab, setActiveTab] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [insights, setInsights] = useState<AIInsight | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);

  // Return appropriate energy data based on selected tab
  const getEnergyData = () => {
    switch (activeTab) {
      case "daily":
        return dailyEnergyData;
      case "weekly":
        return weeklyEnergyData;
      case "monthly":
        return monthlyEnergyData;
      default:
        return weeklyEnergyData;
    }
  };

  const activeDataList = getEnergyData();

  // Fetch AI insights from backend
  const fetchAIInsights = async () => {
    setLoadingInsights(true);
    setInsightError(null);
    try {
      const res = await fetch("/api/gemini/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          devices: devices,
          energyHistory: {
            daily: dailyEnergyData,
            weekly: weeklyEnergyData,
            monthly: monthlyEnergyData,
          },
        }),
      });

      if (!res.ok) {
        throw new Error(await res.text());
      }

      const data = await res.json();
      setInsights(data);
    } catch (err: any) {
      console.error(err);
      setInsightError("Could not retrieve energy suggestions right now. Using offline analytics.");
      
      // Standby offline insights fallback
      setTimeout(() => {
        setInsights({
          energySaving: [
            "Your bedroom light is idle at 40% but has been active for 4 hours. Consider a 10 min auto-shutdown timer.",
            "Living Room climate Control was active for 5 hours straight. Turning on 'Eco Cooling Control' suggests saving 4.8 kWh.",
            "Refrigerator Plug has steady draw. Efficiency is within green limits."
          ],
          automations: [
            {
              title: "Smart Bedtime Standby",
              description: "Shut off bedroom ceiling fans and dim main chandelier light to 10% automatically at 11:30 PM.",
              trigger: "At 11:30 PM daily",
              action: "Dim Living Room Lights and turn off bedroom plug"
            },
            {
              title: "Peak Solar Smart Wash",
              description: "Schedule EV chargers or heavy appliances to trigger when solar is peaking (between 11:00 AM and 2:00 PM).",
              trigger: "When Solar Power > 4.0kW",
              action: "Enable EV smart charger plug"
            }
          ],
          performance: [
            "Chandelier Light bulb degradation: efficiency normal.",
            "High power anomaly: Living Room AC reported momentary spike (920W). Re-analyzing filters recommended."
          ]
        });
        setLoadingInsights(false);
      }, 1000);
      return;
    }
    setLoadingInsights(false);
  };

  // Run initial insights analysis on load
  useEffect(() => {
    fetchAIInsights();
  }, [devices.length]);

  return (
    <div id="energy-center-wrapper" className="space-y-6">
      {/* Metrics Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div id="solar-stat-card" className="bg-white/70 dark:bg-slate-900/70 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-5 shadow-sm hover:shadow transition-all duration-300">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest pl-1">Solar Generation</p>
              <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2 font-mono">
                2.4 kW
              </h3>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-xl">
              <Sun size={20} className="animate-spin-slow" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3 font-mono">
            Sustaining 38% of immediate estate loads
          </p>
        </div>

        <div id="grid-stat-card" className="bg-white/70 dark:bg-slate-900/70 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-5 shadow-sm hover:shadow transition-all duration-300">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest pl-1">Grid Draw Rate</p>
              <h3 className="text-2xl font-black text-slate-700 dark:text-amber-400 mt-2 font-mono">
                1.1 kW
              </h3>
            </div>
            <div className="p-3 bg-amber-500/10 text-amber-600 rounded-xl">
              <Zap size={20} />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3 font-mono">
            Purchasing at $0.14/kWh standard rate
          </p>
        </div>

        <div id="daily-co2-card" className="bg-white/70 dark:bg-slate-900/70 border border-slate-200/50 dark:border-slate-800/50 rounded-2xl p-5 shadow-sm hover:shadow transition-all duration-300">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest pl-1">Daily CO2 Offset</p>
              <h3 className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-2 font-mono">
                14.2 kg
              </h3>
            </div>
            <div className="p-3 bg-indigo-500/10 text-indigo-650 rounded-xl">
              <Activity size={20} />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3 font-mono">
            Equivalent to planting 4.5 real conifers
          </p>
        </div>
      </div>

      {/* Primary Energy Graph Visualizer Card */}
      <div id="energy-chart-card" className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-6 shadow-xl relative transition-all">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Bolt className="text-amber-500" size={18} />
              <span>Electricity Usage Metrics</span>
            </h3>
            <p className="text-xs text-slate-400">Solar yield vs. grid consumption profiles</p>
          </div>

          <div className="flex bg-slate-100 dark:bg-slate-800/60 p-1.5 rounded-2xl self-start">
            {(["daily", "weekly", "monthly"] as const).map((tab) => (
              <button
                id={`energy-tab-btn-${tab}`}
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all capitalize ${
                  activeTab === tab
                    ? "bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm"
                    : "text-slate-550 dark:text-slate-400 hover:text-slate-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Recharts container graph */}
        <div className="h-72 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            {activeTab === "monthly" ? (
              <BarChart data={activeDataList}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.3} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} fontStyle="italic" />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    borderRadius: "12px",
                    border: "none",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                <Bar dataKey="Solar Power" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Grid Power" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Total Energy" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : (
              <AreaChart data={activeDataList}>
                <defs>
                  <linearGradient id="gradientSolar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradientGrid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.3} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    borderRadius: "12px",
                    border: "none",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                <Area type="monotone" dataKey="Solar Power" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#gradientSolar)" />
                <Area type="monotone" dataKey="Grid Power" stroke="#f59e0b" strokeWidth={2.5} fillOpacity={1} fill="url(#gradientGrid)" />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Recommendations & Smart automation suggestions */}
      <div id="ai-insights-card" className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6 pb-4 border-b border-slate-800/85">
          <div>
            <h3 className="text-md font-bold text-white flex items-center gap-2">
              <Sparkles className="text-teal-400 animate-pulse" size={18} />
              <span>Gemini Smart Behavioral Analysis</span>
            </h3>
            <p className="text-[11px] text-slate-400">Predictive and wear checks powered by AI model</p>
          </div>

          <button
            id="diagnosis-ai-btn"
            onClick={fetchAIInsights}
            disabled={loadingInsights}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-250 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 border border-slate-700/60"
          >
            <RefreshCw className={`shrink-0 ${loadingInsights ? "animate-spin" : ""}`} size={12} />
            <span>{loadingInsights ? "Diagnosing Hub..." : "Relaunch Diagnosis"}</span>
          </button>
        </div>

        {insightError && (
          <p className="text-xs text-rose-400 p-2.5 bg-rose-500/15 border border-rose-550/20 rounded-xl mb-4 font-mono">
            {insightError}
          </p>
        )}

        {loadingInsights && !insights ? (
          <div className="py-12 text-center space-y-3">
            <RefreshCw className="animate-spin text-teal-400 mx-auto" size={32} />
            <p className="text-xs text-slate-400">Evaluating active logs, IoT currents, and history coefficients...</p>
          </div>
        ) : insights ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Column 1: Solar / Energy Saving tips */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-teal-400 uppercase tracking-widest flex items-center gap-1.5">
                <Bolt size={14} />
                <span>Optimize Wear & Cost</span>
              </h4>
              <ul className="space-y-2.5">
                {insights.energySaving.map((tip, idx) => (
                  <li key={idx} className="bg-slate-900/60 border border-slate-850/60 p-3 rounded-xl text-xs text-slate-300 leading-relaxed flex gap-2">
                    <span className="text-teal-400 font-bold font-mono">#{idx+1}</span>
                    <p>{tip}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: Autogenerated Automation Rules */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                <Layers size={14} />
                <span>Behavior Schemes</span>
              </h4>
              <div className="space-y-2.5">
                {insights.automations.map((aut, idx) => (
                  <div key={idx} className="bg-slate-900/60 border border-slate-850/60 p-3.5 rounded-xl text-xs space-y-2 relative">
                    <div className="flex justify-between items-start">
                      <p className="font-bold text-slate-100">{aut.title}</p>
                      <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold px-2 py-0.5 rounded text-[9px] uppercase tracking-wider">
                        Suggested Rule
                      </span>
                    </div>
                    <p className="text-slate-400 leading-normal text-[11px]">{aut.description}</p>
                    {onAddAutomationRule && (
                      <button
                        id={`apply-suggested-rule-btn-${idx}`}
                        onClick={() => onAddAutomationRule({
                          title: aut.title,
                          trigger: aut.trigger,
                          action: aut.action
                        })}
                        className="text-[10px] font-bold text-teal-400 hover:text-teal-300 flex items-center gap-1 mt-2.5 hover:underline"
                      >
                        Create Active Auto-Rule &rarr;
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: Performance & Wear degradation advice */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                <ShieldAlert size={14} />
                <span>IoT Hardware Log</span>
              </h4>
              <ul className="space-y-2.5">
                {insights.performance.map((perf, idx) => (
                  <li key={idx} className="bg-slate-900/60 border border-slate-850/60 p-3 rounded-xl text-xs text-slate-300 leading-relaxed flex gap-2">
                    <span className="text-amber-400 font-bold font-mono">⚠️</span>
                    <p>{perf}</p>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        ) : null}
      </div>
    </div>
  );
}
