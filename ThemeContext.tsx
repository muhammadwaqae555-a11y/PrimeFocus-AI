"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type ThemeType = 
  | "midnight" | "pure-dark" | "neon-blue" | "cyberpunk" | "ninja" | "mafia"
  | "ocean" | "emerald" | "royal" | "sunset" | "forest" | "rose" 
  | "clean-white";

export type DisplayMode = "light" | "dark" | "glass" | "ninja" | "hacker" | "professional" | "minimal";

interface ThemeSettings {
  theme: ThemeType;
  mode: DisplayMode;
  accentColor: string;
  fontFamily: "inter" | "space-grotesk" | "mono";
  borderRadius: "none" | "sm" | "md" | "lg" | "full";
  animationSpeed: "none" | "slow" | "normal" | "fast";
  enableGlass: boolean;
  enableGlow: boolean;
  enableSound: boolean;
}

const defaultSettings: ThemeSettings = {
  theme: "midnight",
  mode: "dark",
  accentColor: "243 75% 59%",
  fontFamily: "space-grotesk",
  borderRadius: "lg",
  animationSpeed: "normal",
  enableGlass: true,
  enableGlow: false,
  enableSound: true,
};

export const THEME_MAP: Record<ThemeType, string> = {
  "midnight": "bg-[#0b0f19] text-white",
  "pure-dark": "bg-black text-white",
  "neon-blue": "bg-[#050816] text-cyan-300",
  "cyberpunk": "bg-[#120458] text-pink-400",
  "ninja": "bg-black text-red-600",
  "mafia": "bg-[#0a0a0a] text-yellow-500",
  "ocean": "bg-[#001f3f] text-blue-200",
  "emerald": "bg-[#06281e] text-emerald-300",
  "royal": "bg-[#1a0033] text-purple-300",
  "sunset": "bg-[#2b0b00] text-orange-300",
  "forest": "bg-[#0b2e13] text-green-200",
  "rose": "bg-[#2a0a12] text-pink-300",
  "clean-white": "bg-white text-black"
};

interface ThemeContextType {
  settings: ThemeSettings;
  updateSettings: (newSettings: Partial<ThemeSettings>) => void;
  resetToDefaults: () => void;
  themeClass: string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(defaultSettings);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const saved = localStorage.getItem("primefocus_appearance");
    if (saved) {
      try {
        setSettings({ ...defaultSettings, ...JSON.parse(saved) });
      } catch (e) {
        console.error("Failed to load theme settings", e);
      }
    }
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    const root = document.documentElement;
    
    // Cleanup previous theme classes
    const currentClasses = Array.from(root.classList);
    const themeClasses = currentClasses.filter(c => c.startsWith("theme-"));
    root.classList.remove(...themeClasses);
    
    // Apply new theme class for HSL variables
    if (settings.theme !== "clean-white") {
      root.classList.add(`theme-${settings.theme}`);
    }

    // Set standard data attributes
    root.setAttribute("data-mode", settings.mode);
    root.setAttribute("data-radius", settings.borderRadius);
    root.setAttribute("data-font", settings.fontFamily);
    
    // Toggle dark mode class
    const lightModes: DisplayMode[] = ["light", "minimal", "professional"];
    if (lightModes.includes(settings.mode) || settings.theme === "clean-white") {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    } else {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    }

    localStorage.setItem("primefocus_appearance", JSON.stringify(settings));
  }, [settings, isMounted]);

  const updateSettings = (newSettings: Partial<ThemeSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const resetToDefaults = () => {
    setSettings(defaultSettings);
  };

  const themeClass = THEME_MAP[settings.theme] || THEME_MAP["clean-white"];

  return (
    <ThemeContext.Provider value={{ settings, updateSettings, resetToDefaults, themeClass }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}