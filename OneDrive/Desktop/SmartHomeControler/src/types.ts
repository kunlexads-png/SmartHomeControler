export type DeviceType = "light" | "fan" | "ac" | "plug" | "camera" | "lock" | "thermostat";

export interface SmartDevice {
  id: string;
  name: string;
  type: DeviceType;
  room: "Living Room" | "Kitchen" | "Bedroom" | "Bathroom" | "Garage" | "Garden";
  status: boolean; // on or off
  powerConsumption: number; // in Watts/h
  lastActivity: string; // duration ago or timestamp
  brightness?: number; // 0-100 (for lights)
  temperature?: number; // 60-80 Fahrenheit (for ac/thermostat)
  fanSpeed?: "Low" | "Medium" | "High" | "Auto"; // for fans/ac
  isLocked?: boolean; // for locks
  feedUrl?: string; // for cameras
  motionDetected?: boolean; // for cameras/sensors
}

export interface AutomationRule {
  id: string;
  title: string;
  trigger: string;
  action: string;
  isActive: boolean;
  time?: string;
  days?: string[];
  deviceId?: string;
  targetState?: {
    status?: boolean;
    brightness?: number;
    temperature?: number;
    isLocked?: boolean;
  };
}

export interface EnergyDataPoint {
  date: string;
  "Solar Power": number;
  "Grid Power": number;
  "Total Energy": number;
}

export interface SmartNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: "info" | "success" | "warning" | "alert";
  isRead: boolean;
}

export interface HouseholdMember {
  id: string;
  name: string;
  role: "Admin" | "Member" | "Guest";
  avatar: string;
  activeStatus: "Home" | "Away" | "Offline";
  lastActive: string;
}

export interface WeatherData {
  temp: number;
  condition: "Sunny" | "Cloudy" | "Rainy" | "Snowing" | "Stormy";
  humidity: number;
  windSpeed: number;
  forecast: Array<{
    day: string;
    temp: number;
    condition: "Sunny" | "Cloudy" | "Rainy" | "Snowing" | "Stormy";
  }>;
}

export interface AIInsight {
  energySaving: string[];
  automations: Array<{
    title: string;
    description: string;
    trigger: string;
    action: string;
  }>;
  performance: string[];
}
