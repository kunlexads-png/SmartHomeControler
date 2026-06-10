import React, { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Send, HelpCircle, Terminal, RefreshCw, Sparkles, Check } from "lucide-react";
import { SmartDevice } from "../types";

interface VoiceAssistantProps {
  devices: SmartDevice[];
  onApplyMutations: (mutations: Array<{ id: string; [key: string]: any }>) => void;
}

interface Message {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
  changesApplied?: string[];
}

export default function VoiceAssistant({ devices, onApplyMutations }: VoiceAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m-init",
      sender: "assistant",
      text: "Hello! I am your AI Smart Home Assistant. You can command me with natural language, such as: 'Turn on all kitchen lights', 'Lock the garden boundary gate', or ask questions like 'Suggest energy savings in my living room'. How can I assist you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [simulatedSpeechIndex, setSimulatedSpeechIndex] = useState(0);

  const simulatedSpeeches = [
    "Turn off everything in the garden, lock the garage, and set living room thermostat to 72 degrees.",
    "Is the backyard camera secure? Turn on the Bedroom Ambient Light and set it to 65% brightness.",
    "Minimize energy consumption: dim all active lights to 20% and turn off the entertainment plug.",
    "Lock all lockable devices and set all Climate units to 75 degrees for an eco-friendly sleep."
  ];

  const quickPrompts = [
    "Turn off all lights",
    "Lock the garage and garden gate",
    "Set Living Room Climate to 74°F",
    "How can I optimize energy usage?"
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: `m-usr-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);
    setErrorMsg(null);

    try {
      // API call to custom Gemini full-stack endpoint
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          devices: devices,
          history: messages.slice(-6), // Send last 6 messages
        }),
      });

      if (!res.ok) {
        throw new Error(await res.text());
      }

      const data = await res.json();

      const { response, mutations } = data;
      const changesTextList: string[] = [];

      if (mutations && mutations.length > 0) {
        // Apply changes to the parent smart device states
        onApplyMutations(mutations);

        // Map updates to friendly human-readable state changes description
        mutations.forEach((mut: any) => {
          const targetDev = devices.find((d) => d.id === mut.id);
          if (targetDev) {
            let changeStr = `${targetDev.name}: `;
            const parts: string[] = [];
            if (mut.status !== undefined) parts.push(mut.status ? "Turned ON" : "Turned OFF");
            if (mut.brightness !== undefined) parts.push(`Brightness to ${mut.brightness}%`);
            if (mut.temperature !== undefined) parts.push(`Climate to ${mut.temperature}°F`);
            if (mut.isLocked !== undefined) parts.push(mut.isLocked ? "LOCKED" : "UNLOCKED");
            if (mut.fanSpeed !== undefined) parts.push(`Fan speed to ${mut.fanSpeed}`);
            changeStr += parts.join(", ");
            changesTextList.push(changeStr);
          }
        });
      }

      const assistantMsg: Message = {
        id: `m-bot-${Date.now()}`,
        sender: "assistant",
        text: response || "Understood. Realigned smart controller parameters.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        changesApplied: changesTextList,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Speak back using browser speech synthesis if supported
      if ("speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(response);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        // Optional selection of voice if desired
        window.speechSynthesis.speak(utterance);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Unable to process request with AI server. Running localized smart rules.");
      
      // Local fallback parser
      setTimeout(() => {
        let reply = "I encountered an issue communicating with the AI. However, I have simulated a standard automation action for your request.";
        const lowercaseText = textToSend.toLowerCase();
        const localMutations: any[] = [];
        
        if (lowercaseText.includes("light") && lowercaseText.includes("off")) {
          // Turn off all lights
          const lights = devices.filter(d => d.type === "light");
          lights.forEach(l => {
            localMutations.push({ id: l.id, status: false });
          });
          reply = "Standard Local Protocol Activated: Disabling all smart light fixtures.";
        } else if (lowercaseText.includes("lock") || lowercaseText.includes("secure")) {
          const locks = devices.filter(d => d.type === "lock");
          locks.forEach(lk => {
            localMutations.push({ id: lk.id, isLocked: true });
          });
          reply = "Standard Local Protocol Activated: Securing and locking all doors, portals, and gates.";
        }

        if (localMutations.length > 0) {
          onApplyMutations(localMutations);
        }

        setMessages((prev) => [
          ...prev,
          {
            id: `m-bot-fallback-${Date.now()}`,
            sender: "assistant",
            text: reply,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            changesApplied: localMutations.map(m => `Device ID ${m.id}: Applied State`),
          }
        ]);
        setIsLoading(false);
      }, 1000);
      return;
    }

    setIsLoading(false);
  };

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      // Simulate input receiving
      const speechText = simulatedSpeeches[simulatedSpeechIndex];
      setInputValue(speechText);
      setSimulatedSpeechIndex((prev) => (prev + 1) % simulatedSpeeches.length);
    } else {
      setIsRecording(true);
      // Automatically stop after 3 seconds for simulation
      setTimeout(() => {
        setIsRecording(false);
        const speechText = simulatedSpeeches[simulatedSpeechIndex];
        setInputValue(speechText);
        setSimulatedSpeechIndex((prev) => (prev + 1) % simulatedSpeeches.length);
      }, 3000);
    }
  };

  return (
    <div id="voice-assistant-panel" className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col h-[600px] text-white">
      {/* Visual background ambient glowing */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="flex justify-between items-center pb-4 border-b border-slate-800/80 mb-4 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className={`w-3.5 h-3.5 rounded-full ${isRecording ? "bg-red-500 animate-ping absolute inset-0" : ""}`} />
            <div className={`w-3.5 h-3.5 rounded-full ${isRecording ? "bg-red-500" : "bg-teal-500"}`} />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-wide flex items-center gap-1.5">
              <span>Gemini AI Assistant</span>
              <span className="bg-teal-500/20 text-teal-400 text-[10px] px-1.5 py-0.5 rounded-md border border-teal-500/30 font-semibold uppercase">Voice Enabled</span>
            </h3>
            <p className="text-xs text-slate-500 font-mono">v3.5 Flash Full-Stack Active</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {errorMsg && (
            <span className="text-[11px] text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20 animate-pulse">
              Local Fallback ON
            </span>
          )}
          <Terminal className="text-slate-500 hover:text-white cursor-help transition-colors" size={16} />
        </div>
      </div>

      {/* Suggestion tags */}
      <div className="mb-4 shrink-0">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1">
          <HelpCircle size={10} />
          <span>Quick Commands</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((p, idx) => (
            <button
              id={`quick-prompt-btn-${idx}`}
              key={idx}
              onClick={() => handleSendMessage(p)}
              className="text-xs bg-slate-800/60 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 px-3 py-1.5 rounded-full transition-all text-left truncate max-w-[200px]"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col max-w-[85%] ${m.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
          >
            <div
              className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                m.sender === "user"
                  ? "bg-teal-600 text-white rounded-br-none"
                  : "bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none"
              }`}
            >
              <p>{m.text}</p>
              
              {m.changesApplied && m.changesApplied.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-slate-850 space-y-1">
                  <p className="text-[10px] font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1">
                    <Check size={10} />
                    <span>Applied IoT Updates</span>
                  </p>
                  {m.changesApplied.map((ch, cidx) => (
                    <div key={cidx} className="text-[11px] text-slate-400 font-mono bg-black/30 px-2 py-0.5 rounded border border-slate-850">
                      {ch}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <span className="text-[10px] text-slate-600 mt-1 font-mono">{m.timestamp}</span>
          </div>
        ))}

        {isRecording && (
          <div className="flex flex-col items-center justify-center py-6 bg-teal-500/5 rounded-2xl border border-teal-500/20 space-y-3">
            <div className="flex items-center gap-1.5 justify-center py-1">
              <span className="w-1.5 h-8 bg-teal-500 rounded-full animate-wave-1 bar" />
              <span className="w-1.5 h-12 bg-teal-400 rounded-full animate-wave-2 bar" />
              <span className="w-1.5 h-6 bg-teal-500 rounded-full animate-wave-3 bar" />
              <span className="w-1.5 h-10 bg-teal-300 rounded-full animate-wave-4 bar" />
              <span className="w-1.5 h-7 bg-teal-500 rounded-full animate-wave-2 bar" />
            </div>
            <p className="text-xs text-teal-400 font-medium">Listening live...</p>
            <button
              onClick={() => setIsRecording(false)}
              className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1 rounded-full px-4 border border-slate-700"
            >
              Cancel Listening
            </button>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center gap-2.5 mr-auto max-w-[85%] bg-slate-900 border border-slate-800 p-4 rounded-2xl rounded-bl-none">
            <RefreshCw className="animate-spin text-teal-500" size={16} />
            <span className="text-sm text-slate-400">Gemini is thinking and parsing dashboard state...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input controls */}
      <div className="pt-4 border-t border-slate-800/80 mt-4 shrink-0">
        <div className="flex gap-2">
          <button
            id="voice-mic-btn"
            onClick={toggleRecording}
            className={`p-3.5 rounded-2xl shrink-0 transition-all ${
              isRecording
                ? "bg-red-500 text-white animate-pulse"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
            }`}
            title="Simulate Voice Input"
          >
            {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          <div className="flex-1 relative">
            <input
              id="voice-assistant-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputValue)}
              placeholder="Ask or command smart home... (or hit mic)"
              className="w-full h-full bg-slate-900 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
            />
            <button
              id="send-voice-btn"
              onClick={() => handleSendMessage(inputValue)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl transition-all"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
        <p className="text-[10px] text-slate-600 mt-2 text-center font-mono">
          Note: Pressing the microphone icon simulates speech capture and inputs sample natural commands.
        </p>
      </div>
    </div>
  );
}
