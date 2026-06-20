"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "ur";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRtl: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    dashboard: "Dashboard",
    tasks: "Tasks",
    focus: "Focus Timer",
    goals: "Goals",
    calendar: "Calendar",
    notes: "Knowledge Vault",
    analytics: "Analytics",
    settings: "Settings",
    welcome: "Welcome back",
    premium: "Premium",
    upgrade: "Upgrade to Pro",
    logout: "Logout",
    today_tasks: "Today's Tasks",
    focus_session: "Current Focus Session",
    upcoming_goals: "Upcoming Goals",
    productivity_score: "Productivity Score",
    quick_actions: "Quick Actions",
    start_session: "Start Focus Session",
    add_task: "Add New Task",
    ai_coach: "AI Productivity Coach",
    ai_teacher: "AI Teacher",
    technical_teacher: "Technical Teacher",
    notifications: "Notifications",
    ai_studio: "AI Studio",
    workflows: "Workflows",
    task_list: "Task List",
    habit_tracker: "Habit Tracker",
    notes_vault: "Notes Vault",
    billing: "Billing & Plans",
    team_space: "Team Space",
    integrations: "Integrations",
    admin_panel: "Admin Panel",
    referrals: "Referrals & Rewards"
  },
  ur: {
    dashboard: "ڈیش بورڈ",
    tasks: "کام",
    focus: "فوکس ٹائمر",
    goals: "اہداف",
    calendar: "کیلنڈر",
    notes: "علمی تجوری",
    analytics: "تجزیات",
    settings: "ترتیبات",
    welcome: "خوش آمدید",
    premium: "پریمیم",
    upgrade: "پرو میں اپ گریڈ کریں",
    logout: "لاگ آؤٹ",
    today_tasks: "آج کے کام",
    focus_session: "موجودہ فوکس سیشن",
    upcoming_goals: "آنے والے اہداف",
    productivity_score: "پیداواری اسکور",
    quick_actions: "فوری اقدامات",
    start_session: "سیشن شروع کریں",
    add_task: "نیا کام شامل کریں",
    ai_coach: "مصنوعی ذہانت کا کوچ",
    ai_teacher: "مصنوعی ذہانت کا استاد",
    technical_teacher: "تکنیکی استاد",
    notifications: "اطلاعات",
    ai_studio: "اے آئی اسٹوڈیو",
    workflows: "ورک فلوز",
    task_list: "کام کی فہرست",
    habit_tracker: "عادت ٹریکر",
    notes_vault: "نوٹس والٹ",
    billing: "بلنگ",
    team_space: "ٹیم کی جگہ",
    integrations: "انضمام",
    admin_panel: "ایڈمن پینل",
    referrals: "حوالہ جات اور انعامات"
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("primefocus_language") as Language;
    if (saved && (saved === "en" || saved === "ur")) {
      setLanguage(saved);
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.dir = language === "ur" ? "rtl" : "ltr";
    document.documentElement.lang = language;
    localStorage.setItem("primefocus_language", language);
  }, [language, mounted]);

  const t = (key: string) => {
    return translations[language]?.[key] || key;
  };

  const isRtl = language === "ur";

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRtl }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      language: "en" as Language,
      setLanguage: () => {},
      t: (key: string) => key,
      isRtl: false
    };
  }
  return context;
};
