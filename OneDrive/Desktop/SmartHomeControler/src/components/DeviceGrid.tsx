import React, { useState } from "react";
import { Search, Lightbulb, Wind, Power, ShieldAlert, ShieldCheck, Lock, Unlock, Thermometer, Bolt, Sliders, Play, Camera, EyeOff, Radio } from "lucide-react";
import { SmartDevice, DeviceType } from "../types";

interface DeviceGridProps {
  devices: SmartDevice[];
  onToggleStatus: (id: string, status: boolean) => void;
  onUpdateDevice: (id: string, updates: Partial<SmartDevice>) => void;
  selectedRoomShortcut?: string;
  setSelectedRoomShortcut?: (room: string) => void;
}

type RoomFilterOption = "All" | "Living Room" | "Kitchen" | "Bedroom" | "Bathroom" | "Garage" | "Garden";
type TypeFilterOption = "All" | "light" | "ac" | "fan" | "lock" | "plug" | "camera" | "thermostat";
type StatusFilterOption = "All" | "On" | "Off";

export default function DeviceGrid({
  devices,
  onToggleStatus,
  onUpdateDevice,
  selectedRoomShortcut = "All",
  setSelectedRoomShortcut,
}: DeviceGridProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [internalRoom, setInternalRoom] = useState<RoomFilterOption>("All");
  const selectedRoom = setSelectedRoomShortcut ? (selectedRoomShortcut as RoomFilterOption) : internalRoom;
  const setSelectedRoom = (room: RoomFilterOption) => {
    if (setSelectedRoomShortcut) {
      setSelectedRoomShortcut(room);
    } else {
      setInternalRoom(room);
    }
  };

  const [selectedType, setSelectedType] = useState<TypeFilterOption>("All");
  const [selectedStatus, setSelectedStatus] = useState<StatusFilterOption>("All");

  // State to manage camera feed viewing modal
  const [activeCameraFeed, setActiveCameraFeed] = useState<SmartDevice | null>(null);

  // Helper to fetch matching icon
  const getDeviceIcon = (device: SmartDevice) => {
    const activeColor = "text-amber-500 dark:text-amber-400";
    const inactiveColor = "text-slate-400 dark:text-slate-600";
    
    switch (device.type) {
      case "light":
        return <Lightbulb className={device.status ? activeColor : inactiveColor} size={22} />;
      case "ac":
        return <Wind className={device.status ? "text-emerald-500 dark:text-emerald-400 animate-pulse" : inactiveColor} size={22} />;
      case "fan":
        return <Wind className={device.status ? "text-teal-500 dark:text-teal-400" : inactiveColor} size={22} />;
      case "lock":
        return device.isLocked ? (
          <Lock className="text-red-500 dark:text-red-400" size={22} />
        ) : (
          <Unlock className="text-emerald-500 dark:text-emerald-400" size={22} />
        );
      case "thermostat":
        return <Thermometer className={device.status ? "text-blue-500 dark:text-blue-400" : inactiveColor} size={22} />;
      case "plug":
        return <Bolt className={device.status ? "text-cyan-500 dark:text-cyan-400" : inactiveColor} size={22} />;
      case "camera":
        return <Camera className={device.status ? "text-indigo-500 dark:text-indigo-400" : inactiveColor} size={22} />;
      default:
        return <Power className={device.status ? activeColor : inactiveColor} size={22} />;
    }
  };

  // filter device list
  const filteredDevices = devices.filter((d) => {
    const matchesSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRoom = selectedRoom === "All" || d.room === selectedRoom;
    const matchesType = selectedType === "All" || d.type === selectedType;
    let matchesStatus = true;
    if (selectedStatus === "On") matchesStatus = d.status === true;
    if (selectedStatus === "Off") matchesStatus = d.status === false;

    return matchesSearch && matchesRoom && matchesType && matchesStatus;
  });

  return (
    <div id="device-management-section" className="space-y-6">
      {/* Dynamic Filters header */}
      <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-6 shadow-md transition-colors duration-300">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              id="device-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search devices manually (e.g., Living Room Chandelier)..."
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-2xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 pl-1">Status</label>
              <select
                id="status-filter-select"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as StatusFilterOption)}
                className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs rounded-xl px-3 py-2 outline-none focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="On">Active (On)</option>
                <option value="Off">Inactive (Off)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 pl-1">Type</label>
              <select
                id="type-filter-select"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as TypeFilterOption)}
                className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs rounded-xl px-3 py-2 outline-none focus:outline-none"
              >
                <option value="All">All Types</option>
                <option value="light">Lights</option>
                <option value="ac">Air Conditioners</option>
                <option value="fan">Fans</option>
                <option value="lock">Locks</option>
                <option value="plug">Smart Plugs</option>
                <option value="camera">Security Cameras</option>
                <option value="thermostat">Thermostats</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 pl-1">Room Group</label>
              <select
                id="room-filter-select"
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value as RoomFilterOption)}
                className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs rounded-xl px-3 py-2 outline-none focus:outline-none"
              >
                <option value="All">All Rooms</option>
                <option value="Living Room">Living Room</option>
                <option value="Kitchen">Kitchen</option>
                <option value="Bedroom">Bedroom</option>
                <option value="Bathroom">Bathroom</option>
                <option value="Garage">Garage</option>
                <option value="Garden">Garden</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dynamic Rooms shortcuts tags block */}
        <div className="flex flex-wrap items-center gap-1.5 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-2">Rooms:</span>
          {(["All", "Living Room", "Kitchen", "Bedroom", "Bathroom", "Garage", "Garden"] as RoomFilterOption[]).map((r) => (
            <button
              id={`room-shortcut-${r.replace(/\s+/g, '-')}`}
              key={r}
              onClick={() => setSelectedRoom(r)}
              className={`text-slate-600 dark:text-slate-300 hover:text-amber-500 font-medium text-xs px-3 py-1.5 rounded-full transition-all border ${
                selectedRoom === r
                  ? "bg-amber-500/10 dark:bg-amber-500/20 border-amber-500/50 text-amber-600 dark:text-amber-400"
                  : "bg-transparent border-transparent"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Grid displaying devices */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredDevices.map((d) => (
          <div
            key={d.id}
            id={`device-card-${d.id}`}
            className={`rounded-3xl p-5 border relative overflow-hidden transition-all duration-300 min-h-[190px] flex flex-col justify-between ${
              d.status
                ? "bg-gradient-to-br from-white to-amber-50/20 dark:from-slate-900 dark:to-amber-950/10 border-amber-500/30 shadow-md"
                : "bg-white/80 dark:bg-slate-900/80 border-slate-200/50 dark:border-slate-800/50 shadow-sm hover:shadow"
            }`}
          >
            {/* Top Row: Icon + Power Indicator Toggle */}
            <div className="flex justify-between items-start mb-3">
              <div className="p-3 bg-slate-100 dark:bg-slate-800/80 rounded-2xl">
                {getDeviceIcon(d)}
              </div>
              <button
                id={`toggle-power-btn-${d.id}`}
                onClick={() => {
                  if (d.type === "lock") {
                    onUpdateDevice(d.id, { isLocked: !d.isLocked });
                  } else {
                    onToggleStatus(d.id, !d.status);
                  }
                }}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  d.type === "lock"
                    ? d.isLocked
                      ? "bg-red-500/15 text-red-600 dark:text-red-400 hover:bg-red-500/20"
                      : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
                    : d.status
                    ? "bg-amber-500 text-white shadow-sm shadow-amber-500/30"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-200"
                }`}
                title="Toggle Primary Control"
              >
                <Power size={16} />
              </button>
            </div>

            {/* Middle Row: Name + Location Metadata */}
            <div>
              <h4 className="font-bold text-slate-800 dark:text-white text-base truncate pr-2">
                {d.name}
              </h4>
              <div className="flex items-center gap-1.5 mt-1 text-slate-400 dark:text-slate-500 text-xs font-mono">
                <span>{d.room}</span>
                <span>•</span>
                <span>{d.status ? `${d.powerConsumption}W/h` : "Idle"}</span>
              </div>
            </div>

            {/* Bottom Controls / Context Specific Controls */}
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/50">
              {d.type === "light" && d.status && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span className="font-medium">Brightness</span>
                    <span className="font-mono font-bold text-amber-500">{d.brightness || 0}%</span>
                  </div>
                  <input
                    id={`brightness-range-${d.id}`}
                    type="range"
                    min="10"
                    max="100"
                    value={d.brightness || 50}
                    onChange={(e) => onUpdateDevice(d.id, { brightness: parseInt(e.target.value) })}
                    className="w-full accent-amber-500 h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              )}

              {d.type === "ac" && d.status && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-500 font-medium">Controls</span>
                    <span className="font-mono text-emerald-500 font-bold">{d.temperature || 72}°F • {d.fanSpeed || "Auto"}</span>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-0.5">
                      <button
                        id={`decrease-temp-${d.id}`}
                        onClick={() => onUpdateDevice(d.id, { temperature: Math.max(60, (d.temperature || 72) - 1) })}
                        className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs px-2 py-1 rounded font-bold"
                      >
                        -
                      </button>
                      <button
                        id={`increase-temp-${d.id}`}
                        onClick={() => onUpdateDevice(d.id, { temperature: Math.min(85, (d.temperature || 72) + 1) })}
                        className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs px-2 py-1 rounded font-bold"
                      >
                        +
                      </button>
                    </div>
                    <select
                      id={`fan-speed-select-${d.id}`}
                      value={d.fanSpeed || "Auto"}
                      onChange={(e) => onUpdateDevice(d.id, { fanSpeed: e.target.value as any })}
                      className="bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-700 dark:text-white rounded border-none px-1.5 py-1 outline-none"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Med</option>
                      <option value="High">High</option>
                      <option value="Auto">Auto</option>
                    </select>
                  </div>
                </div>
              )}

              {d.type === "fan" && d.status && (
                <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                  <span>Fan Speed</span>
                  <div className="flex gap-1.5">
                    {(["Low", "Medium", "High"] as const).map((spd) => (
                      <button
                        id={`fan-speed-btn-${d.id}-${spd}`}
                        key={spd}
                        onClick={() => onUpdateDevice(d.id, { fanSpeed: spd })}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${
                          d.fanSpeed === spd
                            ? "bg-teal-500 text-white"
                            : "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {spd}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {d.type === "thermostat" && d.status && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] text-slate-500">
                    <span>Heat Setting</span>
                    <span className="font-mono font-bold text-blue-500">{d.temperature}°F</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      id={`thermostat-slider-${d.id}`}
                      type="range"
                      min="60"
                      max="82"
                      value={d.temperature || 70}
                      onChange={(e) => onUpdateDevice(d.id, { temperature: parseInt(e.target.value) })}
                      className="flex-1 accent-blue-500 h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {d.type === "lock" && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono">Status Portal</span>
                  <span className={`font-bold flex items-center gap-1 ${d.isLocked ? "text-red-500" : "text-emerald-500"}`}>
                    {d.isLocked ? "LOCKED" : "UNLOCKED"}
                  </span>
                </div>
              )}

              {d.type === "plug" && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono">Electricity Smart Hub</span>
                  <span className={`font-bold ${d.status ? "text-cyan-500" : "text-slate-500"}`}>
                    {d.status ? "POWER FLOW ON" : "SHUT OFF"}
                  </span>
                </div>
              )}

              {d.type === "camera" && (
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="text-slate-400 shrink-0 font-mono">
                    {d.motionDetected ? "● Trigger alert" : "Feed Standby"}
                  </span>
                  <button
                    id={`view-camera-btn-${d.id}`}
                    onClick={() => setActiveCameraFeed(d)}
                    className="text-[11px] font-bold text-indigo-500 hover:text-indigo-600 flex items-center gap-1 font-mono hover:underline"
                  >
                    <Play size={10} /> View CCTV
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* CCTV Camera Modal Popup Dialog, completely custom & responsive */}
      {activeCameraFeed && (
        <div id="cctv-camera-modal" className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center text-white">
              <div className="flex items-center gap-2">
                <Radio className="text-red-500 animate-pulse shrink-0" size={16} />
                <h3 className="font-bold text-sm tracking-wide">{activeCameraFeed.name} - Continuous Feed</h3>
              </div>
              <button
                id="close-cctv-btn"
                onClick={() => setActiveCameraFeed(null)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-xl text-xs transition-all"
              >
                Close Stream
              </button>
            </div>
            
            {/* Live canvas display simulation of security feed */}
            <div className="relative aspect-video bg-neutral-900 border-b border-slate-800 flex flex-col justify-between p-4 overflow-hidden">
              <div className="absolute inset-0 bg-camera-scanlines pointer-events-none opacity-20" />
              
              {/* Animated camera visual background simulation */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                <div className="w-48 h-48 border border-white/10 rounded-full animate-ping" />
              </div>

              {/* Header camera details inside live video */}
              <div className="flex justify-between items-start text-[11px] font-mono text-emerald-400 z-10">
                <p>CAM // {activeCameraFeed.room.toUpperCase()}_GATE_SEC01</p>
                <p>REC 1080P // AUTO HDR</p>
              </div>

              {/* Central static simulator text & dynamic radar circles */}
              <div className="text-center z-10 self-center">
                <p className="text-sm font-bold tracking-widest text-slate-300 animate-pulse">
                  SIMULATED CONTINUOUS LIVE MONITOR FEED
                </p>
                <p className="text-[11px] text-slate-500 mt-1 uppercase font-mono">
                  {activeCameraFeed.motionDetected ? "Warning: Smart radar sensing movement" : "Sensing sector clear of anomalies"}
                </p>
                {activeCameraFeed.motionDetected && (
                  <div className="mt-3.5 bg-red-600/30 border border-red-500 text-red-100 px-4 py-1.5 rounded-full inline-block text-[11px] font-bold tracking-wider animate-bounce">
                    ⚠️ CRITICAL RADAR MOTION DETECTED
                  </div>
                )}
              </div>

              {/* Footer overlay timestamps */}
              <div className="flex justify-between items-end text-[10px] font-mono text-emerald-400 z-10">
                <p>FPS: 60.0 // NO BITRATE LOSS</p>
                <p>{new Date().toISOString()}</p>
              </div>
            </div>

            <div className="p-5 bg-slate-900/50 flex flex-col sm:flex-row gap-4 justify-between items-center">
              <p className="text-xs text-slate-400 text-center sm:text-left">
                Security cameras utilize dynamic motion-activated filters to decrease energy draws when no movements are detected.
              </p>
              <button
                id="trigger-radar-cctv-btn"
                onClick={() => {
                  onUpdateDevice(activeCameraFeed.id, { motionDetected: !activeCameraFeed.motionDetected });
                  // Sync locally on the active representation
                  setActiveCameraFeed({
                    ...activeCameraFeed,
                    motionDetected: !activeCameraFeed.motionDetected
                  });
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold font-mono text-white tracking-wide transition-all ${
                  activeCameraFeed.motionDetected ? "bg-emerald-600 hover:bg-emerald-500" : "bg-red-600 hover:bg-red-500"
                }`}
              >
                {activeCameraFeed.motionDetected ? "Clear Detected Motion" : "Simulate Motion Detection"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
