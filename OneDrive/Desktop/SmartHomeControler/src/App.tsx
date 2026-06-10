import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  Sliders,
  Zap,
  Shield,
  Layers,
  Users,
  MessageSquare,
  Sun,
  Moon,
  Monitor,
  Bell,
  Check,
  Smartphone,
  Info,
  Menu,
  X,
  Radio,
  Clock,
  LogOut,
  Power
} from "lucide-react";

import { SmartDevice, AutomationRule, HouseholdMember, SmartNotification, WeatherData } from "./types";
import {
  initialDevices,
  initialRules,
  initialMembers,
  initialNotifications,
  currentWeatherData,
} from "./mockData";

import WeatherWidget from "./components/WeatherWidget";
import VoiceAssistant from "./components/VoiceAssistant";
import DeviceGrid from "./components/DeviceGrid";
import EnergyMonitoring from "./components/EnergyMonitoring";
import SecurityConsole from "./components/SecurityConsole";
import AutomationScheduler from "./components/AutomationScheduler";
import HouseholdManager from "./components/HouseholdManager";

export default function App() {
  const [devices, setDevices] = useState<SmartDevice[]>(initialDevices);
  const [rules, setRules] = useState<AutomationRule[]>(initialRules);
  const [members, setMembers] = useState<HouseholdMember[]>(initialMembers);
  const [notifications, setNotifications] = useState<SmartNotification[]>(initialNotifications);
  const [weather, setWeather] = useState<WeatherData>(currentWeatherData);

  const [currentTab, setCurrentTab] = useState<"dashboard" | "devices" | "energy" | "security" | "automations" | "household" | "assistant">("dashboard");
  const [selectedRoomShortcut, setSelectedRoomShortcut] = useState<string>("All");
  // 1. Theme State Initialization with "system" / "dark" / "light" support
  const [themeMode, setThemeMode] = useState<"system" | "dark" | "light">(() => {
    const saved = localStorage.getItem("theme-preference");
    if (saved === "dark" || saved === "light" || saved === "system") {
      return saved as "system" | "dark" | "light";
    }
    return "system"; // Default to responsive system-detection
  });

  // Calculate browser active media query status
  const [isSystemDark, setIsSystemDark] = useState(() => {
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return true;
  });

  // Watch system color changes to keep light/dark mode fully responsive to client environment updates
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e: MediaQueryListEvent) => {
      setIsSystemDark(e.matches);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const darkMode = themeMode === "system" ? isSystemDark : themeMode === "dark";

  const handleSetThemeMode = (mode: "system" | "dark" | "light") => {
    setThemeMode(mode);
    localStorage.setItem("theme-preference", mode);
  };
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Keep a running clock for aesthetic display and mock analytics
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Update root element HTML classes for Dark/Light mode theme sync
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  // Aggregate Home statistics for quick-read widgets
  const totalDevices = devices.length;
  const activeDevices = devices.filter((d) => d.status).length;
  const currentDraw = devices.reduce((sum, d) => sum + (d.status ? d.powerConsumption : 0), 0);
  const isVaultSecure = devices.filter((d) => d.type === "lock").every((l) => l.isLocked);

  // Handlers
  const handleToggleStatus = (id: string, status: boolean) => {
    setDevices((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          const original = initialDevices.find((x) => x.id === id);
          const watts = status ? original?.powerConsumption || 25 : 0;
          return { ...d, status, powerConsumption: watts, lastActivity: "Just changed" };
        }
        return d;
      })
    );

    // Append standard logs
    const dev = devices.find(d => d.id === id);
    if (dev) {
      const newNotif: SmartNotification = {
        id: `log-${Date.now()}`,
        title: `${dev.name} Changed`,
        message: `${dev.name} in ${dev.room} has been turned ${status ? "ON" : "OFF"}.`,
        timestamp: "Just now",
        type: "success",
        isRead: false,
      };
      setNotifications((prev) => [newNotif, ...prev]);
    }
  };

  const handleUpdateDevice = (id: string, updates: Partial<SmartDevice>) => {
    setDevices((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          return { ...d, ...updates };
        }
        return d;
      })
    );
  };

  const handleApplyMutations = (mutations: Array<{ id: string; [key: string]: any }>) => {
    setDevices((prev) =>
      prev.map((d) => {
        const mut = mutations.find((m) => m.id === d.id);
        if (mut) {
          const updated = { ...d };
          if (mut.status !== undefined) {
            updated.status = mut.status;
            if (!mut.status) {
              updated.powerConsumption = 0;
            } else {
              const base = initialDevices.find((x) => x.id === d.id)?.powerConsumption || 25;
              updated.powerConsumption = base;
            }
          }
          if (mut.brightness !== undefined) updated.brightness = mut.brightness;
          if (mut.temperature !== undefined) updated.temperature = mut.temperature;
          if (mut.isLocked !== undefined) updated.isLocked = mut.isLocked;
          if (mut.fanSpeed !== undefined) updated.fanSpeed = mut.fanSpeed;
          updated.lastActivity = "AI Modified";
          return updated;
        }
        return d;
      })
    );

    // Toast notifications for mutations trigger list
    const logTitle = mutations.length === 1 ? "AI IoT Command Executed" : "Bulk AI Command Executed";
    const logMsg = `AI Voice Assistant updated state settings for ${mutations.length} device(s).`;
    const newNot: SmartNotification = {
      id: `ai-log-${Date.now()}`,
      title: logTitle,
      message: logMsg,
      timestamp: "Just now",
      type: "info",
      isRead: false,
    };
    setNotifications((prev) => [newNot, ...prev]);
  };

  const handleOptimizeClimate = (targetTemp: number) => {
    // Locate climate items
    const climateItems = devices.filter((d) => d.type === "ac" || d.type === "thermostat");
    setDevices((prev) =>
      prev.map((d) => {
        if (d.type === "ac" || d.type === "thermostat") {
          return { ...d, status: true, temperature: targetTemp, powerConsumption: d.type === "ac" ? 600 : 20, lastActivity: "Optimized" };
        }
        return d;
      })
    );

    setNotifications((prev) => [
      {
        id: `notif-opt-${Date.now()}`,
        title: "Micro-climate Aligned",
        message: `Set climate controls to ${targetTemp}°F following Outdoor Environmental recommendations.`,
        timestamp: "Just now",
        type: "info",
        isRead: false,
      },
      ...prev,
    ]);
  };

  const handleLockAllPortals = () => {
    setDevices((prev) =>
      prev.map((d) => {
        if (d.type === "lock") {
          return { ...d, isLocked: true, lastActivity: "Estate Sealed" };
        }
        return d;
      })
    );

    setNotifications((prev) => [
      {
        id: `notif-lock-${Date.now()}`,
        title: "Estate Perimeter Sealed",
        message: "Triggered emergency deadlock on all portals and gates.",
        timestamp: "Just now",
        type: "alert",
        isRead: false,
      },
      ...prev,
    ]);
  };

  // Rule Scheduler callbacks
  const handleToggleRule = (id: string, active: boolean) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, isActive: active } : r)));
  };

  const handleAddRule = (r: AutomationRule) => {
    setRules((prev) => [r, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-rule-${Date.now()}`,
        title: "New Automated Rule Stacked",
        message: `Created automated rule sequence: "${r.title}" triggers on "${r.trigger}".`,
        timestamp: "Just now",
        type: "success",
        isRead: false,
      },
      ...prev,
    ]);
  };

  const handleDeleteRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  };

  // Members registry callbacks
  const handleUpdateMember = (id: string, updates: Partial<HouseholdMember>) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  };

  const handleAddMember = (m: HouseholdMember) => {
    setMembers((prev) => [m, ...prev]);
  };

  const handleRemoveMember = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleClearNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleMarkOneRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  // Navigations Lists
  const navItems = [
    { id: "dashboard", label: "Dashboard Overview", icon: Home },
    { id: "devices", label: "Smart Devices", icon: Sliders },
    { id: "energy", label: "Energy Analytics", icon: Zap },
    { id: "security", label: "Security Console", icon: Shield },
    { id: "automations", label: "Automation Schemes", icon: Layers },
    { id: "household", label: "Family & Roles", icon: Users },
    { id: "assistant", label: "AI Voice Assistant", icon: MessageSquare },
  ] as const;

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-300 ${darkMode ? "dark" : ""}`}>
      
      {/* Dynamic Background subtle ambient decoration circles */}
      <div className="fixed top-0 left-0 w-96 h-96 bg-amber-500/5 dark:bg-amber-500/2 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-96 h-96 bg-teal-500/5 dark:bg-teal-500/2 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container Layer */}
      <div className="flex min-h-screen flex-col lg:flex-row relative z-10">
        
        {/* Sidebar Navigation - Sticky Desktop, Drawer Mobile */}
        <aside className="hidden lg:flex flex-col w-72 bg-white/70 dark:bg-slate-900/60 backdrop-blur-2xl border-r border-slate-200/50 dark:border-slate-800/40 py-8 px-6 justify-between shrink-0 h-screen sticky top-0 transition-colors">
          <div className="space-y-8">
            {/* Estate Branded Header */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-amber-500 to-amber-650 text-white rounded-2xl shadow-md rotate-3">
                <Radio size={20} className="animate-pulse" />
              </div>
              <div>
                <h1 className="text-lg font-black tracking-tight text-slate-800 dark:text-white">Smart Home</h1>
                <p className="text-[10px] font-mono font-bold text-amber-500 dark:text-amber-400 uppercase tracking-widest leading-none mt-1">
                  Estate Hub v4
                </p>
              </div>
            </div>

            {/* Hour Time Widget */}
            <div className="bg-slate-50 dark:bg-slate-850/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-800/60">
              <div className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400 text-xs font-mono mb-2">
                <Clock size={12} />
                <span>Immediate Estate Time</span>
              </div>
              <p className="text-2xl font-black text-slate-850 dark:text-white font-mono">
                {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 uppercase font-mono">
                {currentTime.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}
              </p>
            </div>

            {/* Primary Navigations */}
            <nav className="space-y-1.5 flex flex-col">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    id={`nav-btn-${item.id}`}
                    key={item.id}
                    onClick={() => setCurrentTab(item.id)}
                    className={`flex items-center gap-3.5 px-4 py-3 text-sm font-bold rounded-2xl transition-all cursor-pointer relative ${
                      isActive
                        ? "bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400"
                        : "text-slate-550 dark:text-slate-450 hover:text-slate-800 dark:hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="active-nav-indicator"
                        className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-amber-500 rounded-full"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <Icon size={18} className="shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Footer User Preferences Controls */}
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-800/65 pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">Theme Mode</span>
                <span className="text-[9px] font-bold text-amber-500 font-mono uppercase bg-amber-500/10 dark:bg-amber-500/20 px-1.5 py-0.5 rounded">
                  {themeMode === "system" ? "Responsive" : themeMode}
                </span>
              </div>
              
              <div id="theme-segmented-group" className="bg-slate-100/80 dark:bg-slate-850 p-1 rounded-xl flex items-center justify-between gap-1 w-full border border-slate-150/40 dark:border-slate-800/85">
                <button
                  id="theme-select-light"
                  type="button"
                  title="Light Mode"
                  onClick={() => handleSetThemeMode("light")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    themeMode === "light"
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-450 hover:text-slate-700 hover:bg-slate-200/50"
                  }`}
                >
                  <Sun size={14} className={themeMode === "light" ? "text-amber-500" : ""} />
                  <span>Light</span>
                </button>
                <button
                  id="theme-select-system"
                  type="button"
                  title="Responsive Theme"
                  onClick={() => handleSetThemeMode("system")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    themeMode === "system"
                      ? "bg-white dark:bg-slate-800 text-slate-850 dark:text-amber-400 shadow-sm"
                      : "text-slate-450 hover:text-slate-755 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 text-slate-450 dark:hover:text-slate-350"
                  }`}
                >
                  <Monitor size={14} className={themeMode === "system" ? "text-amber-500" : ""} />
                  <span>Auto</span>
                </button>
                <button
                  id="theme-select-dark"
                  type="button"
                  title="Dark Mode"
                  onClick={() => handleSetThemeMode("dark")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    themeMode === "dark"
                      ? "bg-slate-850 dark:bg-slate-800 text-white dark:text-teal-400 shadow-xs"
                      : "text-slate-450 hover:text-slate-700 dark:hover:text-slate-350 hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <Moon size={14} className={themeMode === "dark" ? "text-amber-500" : ""} />
                  <span>Dark</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-850 p-2.5 rounded-2xl border border-slate-150/40 dark:border-slate-800/50">
              <img
                src={members[0]?.avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120"}
                alt="Active User"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover pointer-events-none"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-white truncate">kunlex4star@gmail.com</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Main Admin</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Header Top Navigation */}
        <header className="flex lg:hidden items-center justify-between px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200/50 dark:border-slate-800/50 sticky top-0 z-40 transition-colors">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-xl shadow">
              <Radio size={16} className="animate-pulse" />
            </div>
            <h1 className="text-sm font-black tracking-tight text-slate-800 dark:text-white leading-none">Smart Estate</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              id="mobile-theme-toggle"
              onClick={() => {
                const cycle: Record<string, "system" | "dark" | "light"> = {
                  system: "light",
                  light: "dark",
                  dark: "system"
                };
                handleSetThemeMode(cycle[themeMode] || "system");
              }}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl text-slate-400 dark:text-amber-400 flex items-center gap-1.5 border border-slate-150 dark:border-slate-800 transition-all cursor-pointer"
              title="Cycles Theme Preferences (System -> Light -> Dark)"
            >
              {themeMode === "system" ? (
                <>
                  <Monitor size={15} />
                  <span className="text-[9px] font-mono font-bold uppercase select-none px-1 py-0.5 bg-amber-500/10 text-amber-500 rounded">Auto</span>
                </>
              ) : themeMode === "dark" ? (
                <Moon size={15} className="text-amber-500" />
              ) : (
                <Sun size={15} className="text-amber-500" />
              )}
            </button>
            <button
              id="mobile-menu-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg text-slate-500 dark:text-slate-350"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </header>

        {/* Mobile Drawer menu list */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden absolute top-[52px] left-0 right-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-850 z-35 overflow-hidden px-6 py-4 space-y-3 shadow-xl flex flex-col"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    id={`mobile-nav-${item.id}`}
                    key={item.id}
                    onClick={() => {
                      setCurrentTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-xs font-bold leading-none cursor-pointer ${
                      isActive
                        ? "bg-amber-500/10 dark:bg-amber-500/20 text-amber-500"
                        : "text-slate-550 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Primary Page Canvas */}
        <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-7xl mx-auto w-full space-y-6 overflow-x-hidden">
          
          {/* Header Bar: Tab description + Notification drop downs */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-slate-250/20">
            <div>
              <p className="text-xs font-mono font-bold text-amber-500 uppercase tracking-widest pl-0.5">
                ESTATE ACCESS REGISTERED: kunlex4star@gmail.com
              </p>
              <h2 className="text-2xl font-black text-slate-800 dark:text-white mt-1 capitalize leading-none">
                {currentTab === "assistant" ? "Gemini NLP voice engine" : `${currentTab} system center`}
              </h2>
            </div>

            {/* Notification alert dropdown trigger */}
            <div className="flex items-center gap-3 self-end sm:self-auto relative">
              <button
                id="top-notifications-trigger"
                onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
                className="p-3 bg-white/75 dark:bg-slate-900/60 backdrop-blur border border-slate-200/50 dark:border-slate-800 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-300 relative transition-all"
                title="View Alerts Notification Log"
              >
                <Bell size={18} />
                {notifications.some((n) => !n.isRead) && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-ping" />
                )}
              </button>

              {/* Notification overlay popup */}
              <AnimatePresence>
                {showNotificationsDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 top-14 w-80 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-2xl z-50 text-slate-800 dark:text-white transition-colors"
                  >
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-850 mb-3 text-xs leading-none">
                      <p className="font-bold">System Alerts Log ({notifications.filter(n => !n.isRead).length})</p>
                      <button
                        id="dropdown-clear-btn"
                        onClick={() => {
                          handleClearNotifications();
                          setShowNotificationsDropdown(false);
                        }}
                        className="text-[10px] font-bold text-amber-500 hover:text-amber-600 outline-none"
                      >
                        Clear unread
                      </button>
                    </div>

                    <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-4">No notification history.</p>
                      ) : (
                        notifications.map((not) => (
                          <div
                            key={not.id}
                            onClick={() => handleMarkOneRead(not.id)}
                            className={`p-2.5 rounded-xl text-xs flex gap-2.5 items-start cursor-pointer transition-all ${
                              not.isRead ? "opacity-60 bg-transparent" : "bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800"
                            }`}
                          >
                            <span className="mt-0.5 font-mono">
                              {not.type === "alert" ? "🔴" : not.type === "warning" ? "⚠️" : "🟢"}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-slate-800 dark:text-slate-100 truncate">{not.title}</p>
                              <p className="text-[11px] text-slate-405 leading-relaxed mt-0.5">{not.message}</p>
                              <p className="text-[9px] text-slate-400 mt-1 font-mono">{not.timestamp}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ACTIVE CANVAS VIEW RENDERING LAYERING */}
          <div id="active-panel-section">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.18 }}
              >
                
                {/* 1. Dashboard Consolidated Main Screen */}
                {currentTab === "dashboard" && (
                  <div className="space-y-6">
                    {/* Upper Real-time stats numbers panel */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="estate-quick-statistics">
                      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 p-5 rounded-2xl shadow-sm hover:shadow transition-all duration-300">
                        <p className="text-xs text-slate-450 dark:text-slate-500 font-bold uppercase tracking-wider font-sans">Total devices</p>
                        <h3 className="text-3xl font-black mt-2 text-slate-850 dark:text-white font-mono">{totalDevices}</h3>
                        <p className="text-[10px] text-slate-400 mt-1">Modules mapped and online</p>
                      </div>

                      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 p-5 rounded-2xl shadow-sm hover:shadow transition-all duration-300">
                        <p className="text-xs text-slate-450 dark:text-slate-500 font-bold uppercase tracking-wider font-sans">Active (On)</p>
                        <h3 className="text-3xl font-black mt-2 text-amber-500 font-mono">{activeDevices} <span className="text-xs font-semibold text-slate-400">active</span></h3>
                        <p className="text-[10px] text-slate-400 mt-1">Drawing electrical current</p>
                      </div>

                      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 p-5 rounded-2xl shadow-sm hover:shadow transition-all duration-300">
                        <p className="text-xs text-slate-450 dark:text-slate-500 font-bold uppercase tracking-wider font-sans">Power draw</p>
                        <h3 className="text-3xl font-black mt-2 text-teal-500 font-mono">{(currentDraw / 1000).toFixed(2)} <span className="text-xs font-semibold text-slate-400">kW</span></h3>
                        <p className="text-[10px] text-slate-400 mt-1">Real-time load benchmark</p>
                      </div>

                      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 p-5 rounded-2xl shadow-sm hover:shadow transition-all duration-300">
                        <p className="text-xs text-slate-450 dark:text-slate-500 font-bold uppercase tracking-wider font-sans">Security Seal</p>
                        <h3 className={`text-xl font-black mt-2 font-sans ${isVaultSecure ? "text-emerald-500" : "text-yellow-500"}`}>
                          {isVaultSecure ? "SECURED (ALL)" : "PORTALS OPENED"}
                        </h3>
                        <p className="text-[10px] text-slate-400 mt-2">Checking digital deadlocks</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      
                      {/* Left side column: Weather metrics ticker */}
                      <div className="space-y-6 md:col-span-2">
                        <WeatherWidget weather={weather} onOptimizeClimate={handleOptimizeClimate} />
                        
                        {/* Device shortcut list: quick status controllers toggle */}
                        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 p-6 rounded-3xl shadow-xl space-y-4">
                          <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800/60 mb-2">
                            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none pl-0.5">
                              Active Devices (Quick Control Switch)
                            </h3>
                            <button
                              id="view-all-dev-btn"
                              onClick={() => setCurrentTab("devices")}
                              className="text-amber-500 hover:underline text-xs font-bold"
                            >
                              Manage detailed lists &rarr;
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            {devices.slice(0, 6).map((d) => (
                              <div
                                key={d.id}
                                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                                  d.status 
                                    ? "bg-amber-500/5 dark:bg-amber-500/2 border-amber-500/20" 
                                    : "bg-slate-50/50 dark:bg-slate-850/20 border-slate-150/40 dark:border-slate-800/50"
                                }`}
                              >
                                <div className="min-w-0 pr-2">
                                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{d.name}</p>
                                  <p className="text-[10px] text-slate-400 mt-0.5">{d.room}</p>
                                </div>
                                
                                <button
                                  id={`quick-status-toggle-${d.id}`}
                                  onClick={() => {
                                    if (d.type === "lock") {
                                      handleUpdateDevice(d.id, { isLocked: !d.isLocked });
                                    } else {
                                      handleToggleStatus(d.id, !d.status);
                                    }
                                  }}
                                  className={`p-1.5 rounded-lg text-xs font-bold font-mono transition-colors border ${
                                    d.type === "lock"
                                      ? d.isLocked
                                        ? "bg-red-500/10 text-red-500 border-red-500/20"
                                        : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                      : d.status
                                      ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                      : "bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent"
                                  }`}
                                >
                                  {d.type === "lock" ? d.isLocked ? "Lock" : "Unlk" : d.status ? "On" : "Off"}
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right side column: alert logs checks and household profiles summary */}
                      <div className="space-y-6">
                        {/* Voice helper Teaser panel */}
                        <div className="bg-gradient-to-br from-indigo-900 to-slate-950 border border-indigo-500/25 p-6 rounded-3xl shadow-xl relative overflow-hidden text-white flex flex-col justify-between min-h-[220px]">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/15 rounded-full blur-2xl" />
                          
                          <div className="space-y-3">
                            <span className="bg-indigo-500/20 text-indigo-300 font-bold px-3 py-1 rounded-full text-[10px] uppercase tracking-wider border border-indigo-500/30">
                              Integrated AI Voice
                            </span>
                            <h3 className="text-lg font-black leading-snug">
                              Command and optimize devices using natural sentences.
                            </h3>
                            <p className="text-[11px] text-slate-350 leading-relaxed font-sans mt-1">
                              "Turn off kitchen oven plugs, dim living room to 20%, is the outer perimeter gate locked?"
                            </p>
                          </div>

                          <button
                            id="jump-to-ai-assistant"
                            onClick={() => setCurrentTab("assistant")}
                            className="bg-indigo-650 hover:bg-indigo-550 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex justify-center items-center gap-1.5 shadow-md shadow-indigo-500/10 mt-4 cursor-pointer"
                          >
                            Activate Gemini Engine &rarr;
                          </button>
                        </div>

                        {/* Presence Geofence widget summary */}
                        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 p-6 rounded-3xl shadow-xl space-y-4">
                          <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800/60 mb-2">
                            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-0.5 leading-none">
                              Geofence Indicators
                            </h3>
                            <button
                              id="jump-to-hh-manager-btn"
                              onClick={() => setCurrentTab("household")}
                              className="text-amber-500 hover:underline text-xs font-bold"
                            >
                              Registry &rarr;
                            </button>
                          </div>

                          <div className="space-y-3">
                            {members.map((m) => (
                              <div key={m.id} className="flex justify-between items-center text-xs">
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={m.avatar}
                                    alt={m.name}
                                    className="w-8 h-8 rounded-full object-cover pointer-events-none"
                                  />
                                  <span className="font-bold text-slate-700 dark:text-slate-200">{m.name}</span>
                                </div>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold uppercase ${
                                  m.activeStatus === "Home" 
                                    ? "bg-emerald-505/10 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" 
                                    : "bg-amber-505/15 bg-amber-500/10 text-amber-500 border border-amber-500/20"
                                }`}>
                                  {m.activeStatus}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Interactive Room Management Grid Section */}
                    <div className="bg-white/85 dark:bg-slate-905 bg-white/80 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800/60">
                        <div>
                          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                            Interactive Room Management
                          </h3>
                          <p className="text-xs text-slate-455 dark:text-slate-400">Click any room to instantly manage its devices or view activity metrics</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {(["Living Room", "Kitchen", "Bedroom", "Bathroom", "Garage", "Garden"] as const).map((room) => {
                          const roomDevs = devices.filter((d) => d.room === room);
                          const total = roomDevs.length;
                          const active = roomDevs.filter((d) => d.status).length;
                          
                          // Room visual icon helper
                          let roomIcon = "🛋️";
                          if (room === "Kitchen") roomIcon = "🍳";
                          if (room === "Bedroom") roomIcon = "🛏️";
                          if (room === "Bathroom") roomIcon = "🛁";
                          if (room === "Garage") roomIcon = "🚗";
                          if (room === "Garden") roomIcon = "🏡";

                          return (
                            <button
                              id={`dashboard-room-${room.replace(/\s+/g, "-")}`}
                              key={room}
                              onClick={() => {
                                setSelectedRoomShortcut(room);
                                setCurrentTab("devices");
                              }}
                              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-amber-500/10 dark:hover:bg-amber-500/10 border border-slate-200 dark:border-slate-800 hover:border-amber-500/50 hover:shadow-md transition-all text-left flex flex-col justify-between h-28 cursor-pointer group"
                            >
                              <span className="text-2xl pointer-events-none">{roomIcon}</span>
                              <div>
                                <h4 className="font-bold text-slate-800 dark:text-white text-xs truncate group-hover:text-amber-500 transition-colors">
                                  {room}
                                </h4>
                                <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                                  {total} {total === 1 ? "device" : "devices"} • <span className="font-bold text-amber-500">{active} On</span>
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                )}

                {/* 2. Detailed Devices controllers grids */}
                {currentTab === "devices" && (
                  <DeviceGrid
                    devices={devices}
                    onToggleStatus={handleToggleStatus}
                    onUpdateDevice={handleUpdateDevice}
                    selectedRoomShortcut={selectedRoomShortcut}
                    setSelectedRoomShortcut={setSelectedRoomShortcut as any}
                  />
                )}

                {/* 3. Recharts graphs tabs + AI electricity analyzer */}
                {currentTab === "energy" && (
                  <EnergyMonitoring
                    devices={devices}
                    onAddAutomationRule={handleAddRule}
                  />
                )}

                {/* 4. CCTV feeds standby list, intrusion and sensor alerts logs */}
                {currentTab === "security" && (
                  <SecurityConsole
                    devices={devices}
                    notifications={notifications}
                    onLockAllPortals={handleLockAllPortals}
                    onClearNotifications={handleClearNotifications}
                  />
                )}

                {/* 5. Create schedule rule list and custom rules */}
                {currentTab === "automations" && (
                  <AutomationScheduler
                    rules={rules}
                    devices={devices}
                    onToggleRule={handleToggleRule}
                    onAddRule={handleAddRule}
                    onDeleteRule={handleDeleteRule}
                  />
                )}

                {/* 6. Household members role manager */}
                {currentTab === "household" && (
                  <HouseholdManager
                    members={members}
                    onUpdateMember={handleUpdateMember}
                    onAddMember={handleAddMember}
                    onRemoveMember={handleRemoveMember}
                  />
                )}

                {/* 7. Full-stack Gemini conversation, execute mutations list */}
                {currentTab === "assistant" && (
                  <VoiceAssistant
                    devices={devices}
                    onApplyMutations={handleApplyMutations}
                  />
                )}

              </motion.div>
            </AnimatePresence>
          </div>

          <div className="p-4 bg-white/40 dark:bg-slate-900/10 rounded-2xl border border-slate-200/20 text-slate-400 dark:text-slate-500 text-center text-[11px] font-mono select-none">
            Smart Home Estate Management Systems. All rights secure. Current UTC session active and synced.
          </div>
        </main>
      </div>
    </div>
  );
}
