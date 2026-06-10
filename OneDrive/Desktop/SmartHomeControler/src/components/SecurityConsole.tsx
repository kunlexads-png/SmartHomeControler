import React from "react";
import { ShieldAlert, ShieldCheck, Lock, Unlock, Eye, RefreshCw, Terminal, Bell, HelpCircle } from "lucide-react";
import { SmartDevice, SmartNotification } from "../types";

interface SecurityConsoleProps {
  devices: SmartDevice[];
  notifications: SmartNotification[];
  onLockAllPortals: () => void;
  onClearNotifications: () => void;
}

export default function SecurityConsole({ devices, notifications, onLockAllPortals, onClearNotifications }: SecurityConsoleProps) {
  // Extract all lockable assets
  const lockables = devices.filter((d) => d.type === "lock");
  // Check if fully secure
  const isFullySecure = lockables.every((l) => l.isLocked);
  const totalLocked = lockables.filter((l) => l.isLocked).length;

  // Extract alerts
  const alertNotifs = notifications.filter((n) => n.type === "alert" || n.type === "warning");

  return (
    <div id="security-console-wrapper" className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Core Security Lock Portal Status */}
        <div id="sec-card-main-seal" className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-6 shadow-xl relative transition-colors">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-0.5">
                Portal Security
              </h3>
              <p className="text-sm text-slate-400 font-mono mt-0.5">Estate Lock status</p>
            </div>
            <div className={`p-3 rounded-2xl ${isFullySecure ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-600"}`}>
              {isFullySecure ? <ShieldCheck size={28} /> : <ShieldAlert size={28} className="animate-bounce" />}
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-3xl font-black text-slate-800 dark:text-white leading-tight">
              {isFullySecure ? "Fully Sealed & Secure" : "Portals Unsecured"}
            </h2>
            <p className="text-sm text-slate-400 mt-2 font-mono">
              Secured: {totalLocked} of {lockables.length} entry gates locked
            </p>
          </div>

          <div className="space-y-3 mb-6">
            {lockables.map((lk) => (
              <div key={lk.id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  {lk.isLocked ? (
                    <Lock className="text-red-500 shrink-0" size={16} />
                  ) : (
                    <Unlock className="text-emerald-500 shrink-0 animate-pulse" size={16} />
                  )}
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{lk.name}</span>
                </div>
                <span className={`text-[10px] uppercase tracking-widest font-mono font-bold ${lk.isLocked ? "text-red-500" : "text-emerald-500"}`}>
                  {lk.isLocked ? "Locked" : "Unlocked"}
                </span>
              </div>
            ))}
          </div>

          {!isFullySecure && (
            <button
              id="seal-estate-now-btn"
              onClick={onLockAllPortals}
              className="w-full bg-red-650 hover:bg-red-700 text-white py-3 rounded-2xl text-xs font-bold tracking-widest uppercase transition-all shadow-md shadow-red-500/20 flex justify-center items-center gap-2"
            >
              <Lock size={14} /> Seal Home Now
            </button>
          )}
        </div>

        {/* Live Surveillance CCTVs Standby Overview */}
        <div id="sec-card-camera-stb" className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-6 shadow-xl relative transition-colors lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-0.5">
                Estate CCTV Standby
              </h3>
              <p className="text-sm text-slate-400 font-mono mt-0.5">Real-time surveillance feeds</p>
            </div>
            <div className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full text-[10px] text-slate-500 font-mono flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
              <span>Surveillance active</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {devices.filter(d => d.type === "camera").map((cam) => (
              <div
                key={cam.id}
                className="bg-slate-900/98 rounded-2xl overflow-hidden border border-slate-800 p-4 font-mono relative min-h-[160px] flex flex-col justify-between"
              >
                <div className="absolute top-2 right-2 bg-black/60 px-2 py-0.5 rounded text-[9px] text-emerald-400">
                  {cam.status ? "STREAM ONLINE" : "OFFLINE"}
                </div>
                
                <div className="text-[10px] text-slate-500">
                  <p>FEED_0{cam.id.slice(-1)} // {cam.room.toUpperCase()}</p>
                  <p>HDR RES_ {cam.status ? "1080P" : "0P"}</p>
                </div>

                <div className="my-3 text-center">
                  {cam.motionDetected ? (
                    <div className="inline-block bg-red-600/35 border border-red-550/40 text-red-200 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider animate-pulse">
                      ⚠️ ALERT: MOTION DETECTED
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400">Sector Secure - No movement</p>
                  )}
                </div>

                <div className="flex justify-between items-center border-t border-slate-800 pt-3 text-[9px] text-emerald-400 mt-2">
                  <span>9.2 kbps</span>
                  <span className="font-sans flex items-center gap-1.5 text-[10px] text-indigo-400 hover:underline cursor-help">
                    <Eye size={11} /> Standby Feed Active
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Security Alerts and notification log checklist */}
      <div id="sec-card-sensor-log" className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl text-white relative overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
          <div>
            <h3 className="text-md font-bold text-white flex items-center gap-2">
              <Bell className="text-red-400" size={18} />
              <span>Real-time Secure Motion Sensor Log</span>
            </h3>
            <p className="text-[11px] text-slate-400">History logging of recent access & event indexes</p>
          </div>

          {alertNotifs.length > 0 && (
            <button
              id="clear-alerts-btn"
              onClick={onClearNotifications}
              className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-xl border border-slate-705/50 font-bold transition-all"
            >
              Mark Alerts Read
            </button>
          )}
        </div>

        {alertNotifs.length === 0 ? (
          <div className="py-8 text-center text-slate-550 space-y-1">
            <ShieldCheck className="text-emerald-400 mx-auto" size={28} />
            <p className="text-xs">No pending security flags. All systems are fully green and quiet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-4">
            {alertNotifs.map((n) => (
              <div
                key={n.id}
                className={`p-4 rounded-2xl border text-xs leading-normal relative ${
                  n.type === "alert"
                    ? "bg-red-500/5 border-red-500/25 text-red-200"
                    : "bg-amber-500/5 border-amber-500/25 text-amber-200"
                }`}
              >
                <div className="flex justify-between items-start">
                  <p className="font-bold flex items-center gap-1.5">
                    <span>{n.title}</span>
                  </p>
                  <span className="text-[9px] text-slate-450 font-mono shrink-0">{n.timestamp}</span>
                </div>
                <p className="text-slate-350 mt-1">{n.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
