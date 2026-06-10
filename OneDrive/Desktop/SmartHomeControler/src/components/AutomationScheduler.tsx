import React, { useState } from "react";
import { Layers, Plus, Calendar, Clock, PlusCircle, Trash, ToggleLeft, ToggleRight, Settings2, Shield, Heart } from "lucide-react";
import { AutomationRule, SmartDevice } from "../types";

interface AutomationSchedulerProps {
  rules: AutomationRule[];
  devices: SmartDevice[];
  onToggleRule: (id: string, active: boolean) => void;
  onAddRule: (rule: AutomationRule) => void;
  onDeleteRule: (id: string) => void;
}

const triggerTemplates = [
  "At Sunset (approx 8:15 PM)",
  "At Sunrise (approx 6:00 AM)",
  "At 10:00 PM daily",
  "When Backyard Motion is detected",
  "When Living Room Temperature > 76°F",
];

export default function AutomationScheduler({ rules, devices, onToggleRule, onAddRule, onDeleteRule }: AutomationSchedulerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [selectedTrigger, setSelectedTrigger] = useState(triggerTemplates[0]);
  const [customTrigger, setCustomTrigger] = useState("");
  const [selectedDevice, setSelectedDevice] = useState(devices[0]?.id || "");
  const [targetActionState, setTargetActionState] = useState("true"); // "true"="On", "false"="Off", "lock"="Lock", "unlock"="Unlock"
  const [ruleTime, setRuleTime] = useState("20:00");
  const [selectedDays, setSelectedDays] = useState<string[]>(["Mon", "Tue", "Wed", "Thu", "Fri"]);

  const daysList = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const handleDayToggle = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    // Compile actions
    const finalTrigger = selectedTrigger === "custom" ? customTrigger : selectedTrigger;
    const targetDevObj = devices.find((d) => d.id === selectedDevice);
    let actionDesc = "";
    let targetState: any = {};

    if (targetDevObj) {
      if (targetActionState === "true") {
        actionDesc = `Turn ON ${targetDevObj.name}`;
        targetState = { status: true };
      } else if (targetActionState === "false") {
        actionDesc = `Turn OFF ${targetDevObj.name}`;
        targetState = { status: false };
      } else if (targetActionState === "lock") {
        actionDesc = `Lock ${targetDevObj.name}`;
        targetState = { isLocked: true };
      } else if (targetActionState === "unlock") {
        actionDesc = `Unlock ${targetDevObj.name}`;
        targetState = { isLocked: false };
      }
    } else {
      actionDesc = "Activate System Alert Ruleset";
    }

    const compiledRule: AutomationRule = {
      id: `rule-${Date.now()}`,
      title: newTitle,
      trigger: finalTrigger,
      action: actionDesc,
      isActive: true,
      time: ruleTime,
      days: selectedDays,
      deviceId: selectedDevice,
      targetState,
    };

    onAddRule(compiledRule);
    
    // reset form
    setNewTitle("");
    setCustomTrigger("");
    setShowAddForm(false);
  };

  return (
    <div id="automation-component-wrapper" className="space-y-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Layers className="text-amber-500" size={20} />
            <span>Smart Automation Schemes</span>
          </h3>
          <p className="text-xs text-slate-400">Manage time triggers, weather responses, and custom sensor loops</p>
        </div>

        <button
          id="toggle-add-rule-btn"
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl px-4 py-2 text-xs font-bold leading-none flex items-center gap-1.5 shadow-sm shadow-amber-500/10 cursor-pointer"
        >
          <Plus size={14} /> Add New AutoScheme
        </button>
      </div>

      {/* Creation form dialog toggle */}
      {showAddForm && (
        <form
          onSubmit={handleFormSubmit}
          className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-amber-300/30 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 animate-fadeIn transition-colors"
        >
          <h4 className="text-sm font-bold text-slate-850 dark:text-slate-100 uppercase tracking-wider pb-2 border-b border-slate-150">
            Define New Automation Rule
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Rule Title</label>
              <input
                id="rule-title-input"
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Summer Evening Cooling"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-805 text-slate-800 dark:text-white rounded-xl px-3py-2.5 px-3 py-2 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Device Event Trigger Source</label>
              <select
                id="rule-trigger-select"
                value={selectedTrigger}
                onChange={(e) => setSelectedTrigger(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-805 text-slate-800 dark:text-white rounded-xl px-3 py-2.5 text-sm outline-none"
              >
                {triggerTemplates.map((t, tid) => (
                  <option key={tid} value={t}>{t}</option>
                ))}
                <option value="custom">Custom typed trigger...</option>
              </select>
            </div>
          </div>

          {selectedTrigger === "custom" && (
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Custom Trigger Statement</label>
              <input
                id="custom-trigger-input"
                type="text"
                required
                value={customTrigger}
                onChange={(e) => setCustomTrigger(e.target.value)}
                placeholder="e.g., When Garage Temperature exceeds 90°F"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-805 text-slate-800 dark:text-white rounded-xl px-3 py-2 text-sm outline-none"
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Target IoT Device</label>
              <select
                id="rule-target-device-select"
                value={selectedDevice}
                onChange={(e) => setSelectedDevice(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-805 text-slate-800 dark:text-white rounded-xl px-3 py-2 text-sm outline-none"
              >
                {devices.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.room})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1 font-sans">Command Execution State</label>
              <select
                id="rule-target-action-select"
                value={targetActionState}
                onChange={(e) => setTargetActionState(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-805 text-slate-800 dark:text-white rounded-xl px-3 py-2 text-sm outline-none"
              >
                <option value="true">Switch Power flow ON</option>
                <option value="false">Switch Power flow OFF</option>
                <option value="lock">Lock Portals</option>
                <option value="unlock">Unlock Portals</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Daily Trigger Time</label>
              <input
                id="rule-time-input"
                type="time"
                value={ruleTime}
                onChange={(e) => setRuleTime(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-805 text-slate-800 dark:text-white rounded-xl px-3 py-1.5 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1.5">Scheduled Day Scope</label>
            <div className="flex flex-wrap gap-1.5">
              {daysList.map((day) => {
                const isSelected = selectedDays.includes(day);
                return (
                  <button
                    id={`rule-day-${day}`}
                    type="button"
                    key={day}
                    onClick={() => handleDayToggle(day)}
                    className={`text-xs px-3.5 py-1.5 rounded-full font-semibold transition-all ${
                      isSelected
                        ? "bg-amber-500 text-white shadow-sm"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-400 hover:bg-slate-200"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3">
            <button
              id="cancel-add-rule-btn"
              type="button"
              onClick={() => setShowAddForm(false)}
              className="bg-slate-150 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300 rounded-xl px-4 py-2 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              id="submit-add-rule-btn"
              type="submit"
              className="bg-amber-500 hover:bg-amber-655 text-white rounded-xl px-5 py-2 text-xs font-bold shadow-md shadow-amber-500/10"
            >
              Save New Scheme
            </button>
          </div>
        </form>
      )}

      {/* Rules list view */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rules.map((rule) => (
          <div
            key={rule.id}
            id={`rule-card-${rule.id}`}
            className={`p-5 rounded-3xl border transition-all ${
              rule.isActive
                ? "bg-white/80 dark:bg-slate-900/80 border-slate-200/50 dark:border-slate-800/80 shadow-md"
                : "bg-slate-50/70 dark:bg-slate-950/40 border-slate-100 dark:border-slate-850 opacity-60"
            }`}
          >
            <div className="flex justify-between items-start gap-4 mb-3">
              <div>
                <h4 className="font-bold text-slate-800 dark:text-white text-base">
                  {rule.title}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">Automator Sequence</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id={`toggle-rule-btn-${rule.id}`}
                  onClick={() => onToggleRule(rule.id, !rule.isActive)}
                  className="text-slate-400 hover:text-amber-500 transition-colors"
                >
                  {rule.isActive ? (
                    <ToggleRight className="text-amber-500" size={32} />
                  ) : (
                    <ToggleLeft size={32} />
                  )}
                </button>
                <button
                  id={`delete-rule-btn-${rule.id}`}
                  onClick={() => onDeleteRule(rule.id)}
                  className="text-slate-450 hover:text-red-500 p-1 rounded-lg transition-colors"
                  title="Remove Automation Rule"
                >
                  <Trash size={14} />
                </button>
              </div>
            </div>

            <div className="space-y-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60">
              <div className="flex items-start gap-2 text-xs">
                <Clock className="text-amber-500 shrink-0 mt-0.5" size={14} />
                <div>
                  <p className="text-slate-500 dark:text-slate-400 font-semibold font-sans">Trigger Point:</p>
                  <p className="text-slate-700 dark:text-slate-300 mt-0.5 font-mono">{rule.trigger}</p>
                </div>
              </div>

              <div className="flex items-start gap-2 text-xs">
                <Settings2 className="text-amber-500 shrink-0 mt-0.5" size={14} />
                <div>
                  <p className="text-slate-500 dark:text-slate-400 font-semibold font-sans">Sequence Command:</p>
                  <p className="text-slate-705 dark:text-slate-250 mt-0.5 font-mono">{rule.action}</p>
                </div>
              </div>

              {rule.days && rule.days.length > 0 && (
                <div className="flex items-center gap-1.5 pt-1.5 flex-wrap">
                  {rule.days.map((dy, did) => (
                    <span
                      key={did}
                      className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-405 text-[9px] px-2 py-0.5 rounded-full font-semibold"
                    >
                      {dy}
                    </span>
                  ))}
                  {rule.time && (
                    <span className="text-[9px] text-slate-400 font-mono italic">At {rule.time}</span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
