import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();
console.log("Server file loaded");

const app = express();
const PORT = 5173;

app.use(express.json());

// Initialize Gemini SDK lazily to prevent crashing on boot if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// REST API endpoint for Chat and Device Commands
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, devices, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const ai = getGeminiClient();

    // We can define a system instruction that describes the smart home setup
    // and asks the model to return a structured JSON response containing:
    // 1. A friendly natural language answer to the user.
    // 2. An optional list of device state mutations derived from the command.
    const systemInstruction = `
You are the AI Assistant for a futuristic, premium Smart Home Controller.
You have the ability to monitor and control smart home devices based on user requests.

The current smart home devices are:
${JSON.stringify(devices, null, 2)}

Your task is to:
1. Parse the user's natural language input (e.g. "turn on lights in living room", "set kitchen AC to 74", "is the garden door locked?", "suggest energy settings").
2. Formulate a friendly, concise, helpful natural language response.
3. If the user's intent is to CONTROL one or more devices (or lock/unlock, toggle, or set brightness/temp/mode), identify which devices should be modified.
4. Output a JSON payload with exactly two keys:
   - "response": A string containing your friendly, natural conversational reply.
   - "mutations": An array of objects, where each object represents a device state change with properties:
       - "id": The string ID of the device to change.
       - "status": (optional) boolean for on/off state.
       - "brightness": (optional) number (0 to 100).
       - "temperature": (optional) number (degrees Fahrenheit, e.g. 60 to 80).
       - "fanSpeed": (optional) string enum ("Low", "Medium", "High", "Auto").
       - "isLocked": (optional) boolean for lock state of doors.

Ensure your JSON matches this schema precisely. If no device change is needed, set "mutations" to an empty array.
Keep your response concise and conversational, aligned with a premium dashboard voice.
`;

    const chatSession = [
      ...(history || []).map((h: any) => ({
        role: h.sender === "user" ? "user" : "model",
        parts: [{ text: h.text }]
      })),
      {
        role: "user",
        parts: [{ text: message }]
      }
    ];

    // Using gemini-3.5-flash since this is a general text processing & structural extraction task
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatSession as any,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["response", "mutations"],
          properties: {
            response: {
              type: Type.STRING,
              description: "The verbal/textual reply to the user."
            },
            mutations: {
              type: Type.ARRAY,
              description: "State changes to apply to specific devices in the smart home.",
              items: {
                type: Type.OBJECT,
                required: ["id"],
                properties: {
                  id: { type: Type.STRING },
                  status: { type: Type.BOOLEAN },
                  brightness: { type: Type.INTEGER },
                  temperature: { type: Type.INTEGER },
                  fanSpeed: { type: Type.STRING },
                  isLocked: { type: Type.BOOLEAN }
                }
              }
            }
          }
        }
      }
    });

    const val = JSON.parse(response.text || "{}");
    res.json(val);
  } catch (err: any) {
    console.error("Gemini Chat API Error:", err);
    res.status(500).json({ error: err.message || "An error occurred with the AI assistant." });
  }
});

// REST API endpoint for Energy and Performance Insights
app.post("/api/gemini/insights", async (req, res) => {
  try {
    const { devices, energyHistory } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `
You are the AI smart home analyst. Your task is to look at the current smart home device statuses, rooms, and energy usage history, and output:
1. Concrete, highly-actionable, predictive energy-saving recommendations.
2. Smart automation suggestions based on the devices present.
3. AI-generated insights regarding recent device performance and anomalies.

Output a structured JSON response with exactly three keys:
- "energySaving": An array of strings representing specific energy saving tips (e.g., "Dimming bedroom light could save 12kWh this week").
- "automations": An array of objects containing suggestions for new automations:
    - "title": Title of automation (e.g. "Sunset Dimming")
    - "description": Description of what the automation will do.
    - "trigger": The event that triggers it.
    - "action": The action taken.
- "performance": An array of strings representing device insights, warning of high consumption or maintenance alerts.

Ensure to ground your feedback based on the actual devices provided!
`;

    const prompt = `
Current smart devices:
${JSON.stringify(devices, null, 2)}

Energy history data (kWh usage over past periods):
${JSON.stringify(energyHistory, null, 2)}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["energySaving", "automations", "performance"],
          properties: {
            energySaving: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            automations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["title", "description", "trigger", "action"],
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  trigger: { type: Type.STRING },
                  action: { type: Type.STRING }
                }
              }
            },
            performance: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const val = JSON.parse(response.text || "{}");
    res.json(val);
  } catch (err: any) {
    console.error("Gemini Insights API Error:", err);
    res.status(500).json({ error: err.message || "An error occurred fetching AI recommendations." });
  }
});

// // Setup Vite Dev server or production static files
// async function initServer() {
//   if (process.env.NODE_ENV !== "production") {
//     // Development mode
//     const vite = await createViteServer({
//       server: { middlewareMode: true },
//       appType: "spa",
//     });
//     app.use(vite.middlewares);
//   } else {
//     // Production mode
//     const distPath = path.join(process.cwd(), "dist");
//     app.use(express.static(distPath));
//     app.get("*", (req, res) => {
//       res.sendFile(path.join(distPath, "index.html"));
//     });
//   }

//   app.listen(PORT, "0.0.0.0", () => {
//     console.log(`Server running on http://0.0.0.0:${PORT}`);
//   });
// }

// initServer().catch((err) => {
//   console.error("Failed to start server:", err);
// });
// TEMPORARY TEST
async function initServer() {
  console.log("Starting server...");

  app.listen(9000, () => {
    console.log("Server running on port 9000");
  });
}

initServer().catch((err) => {
  console.error("Failed to start server:", err);
});