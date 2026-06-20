"use client";

import React, { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  Timer,
  Target,
  Calendar,
  BookOpen,
  BarChart3,
  Settings,
  LogOut,
  Zap,
  BrainCircuit,
  Workflow,
  Users,
  ShieldCheck,
  Bell,
  Plug,
  FilePieChart,
  Sparkles,
  GraduationCap,
  CreditCard,
  Lock,
  Star,
  Activity,
  Gift
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/context/LanguageContext";
import { useUser } from "@/firebase";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Logo } from "@/components/ui/logo";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const navGroups = [
  {
    title: "Core",
    items: [
      { href: "/dashboard", icon: LayoutDashboard, label: "dashboard" },
      { href: "/assistant", icon: GraduationCap, label: "ai_teacher", pro: true },
      { href: "/notifications", icon: Bell, label: "notifications", pro: true },
    ]
  },
  {
    title: "AI Mentorship",
    items: [
      { href: "/ai-studio", icon: Sparkles, label: "ai_studio", pro: true },
      { href: "/coach", icon: Zap, label: "ai_coach", pro: true },
      { href: "/workflows", icon: Workflow, label: "workflows", pro: true },
      { href: "/app-doctor", icon: BrainCircuit, label: "technical_teacher", pro: true },
    ]
  },
  {
    title: "Task Architecture",
    items: [
      { href: "/tasks", icon: CheckSquare, label: "task_list" },
      { href: "/calendar", icon: Calendar, label: "calendar" },
    ]
  },
  {
    title: "Deep Work",
    items: [
      { href: "/focus", icon: Timer, label: "focus" },
      { href: "/habit-tracker", icon: Activity, label: "habit_tracker" },
    ]
  },
  {
    title: "Knowledge",
    items: [
      { href: "/notes", icon: BookOpen, label: "notes_vault" },
      { href: "/goals", icon: Target, label: "goals" },
      { href: "/analytics", icon: BarChart3, label: "analytics", pro: true },
      { href: "/reports", icon: FilePieChart, label: "Reports", pro: true },
    ]
  },
  {
    title: "Monetization",
    items: [
      { href: "/referral", icon: Gift, label: "referrals" },
      { href: "/pricing", icon: CreditCard, label: "billing" },
    ]
  },
  {
    title: "Governance",
    items: [
      { href: "/team", icon: Users, label: "team_space" },
      { href: "/integrations", icon: Plug, label: "integrations" },
      { href: "/admin", icon: ShieldCheck, label: "admin_panel" },
    ]
  }
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const { profile, loading } = useUser();
  
  const [isPremiumDialogOpen, setIsPremiumDialogOpen] = useState(false);
  const [lockedItemName, setLockedItemName] = useState("");

  const isPremium = useMemo(() => {
    return profile?.plan?.toLowerCase().trim() === "pro" || profile?.isPremium === true;
  }, [profile?.plan, profile?.isPremium]);

  const handleLogout = useCallback(() => {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('primefocus_')) {
        localStorage.removeItem(key);
      }
    });
    sessionStorage.clear();
    router.push("/");
  }, [router]);

  const handleNavClick = (e: React.MouseEvent, item: any) => {
    if (item.pro && !isPremium && !loading) {
      e.preventDefault();
      setLockedItemName(safeTranslate(item.label));
      setIsPremiumDialogOpen(true);
    }
  };

  const safeTranslate = (key: string) => {
    const val = t(key);
    if (!val || val === key) {
      return key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    }
    return val;
  };

  return (
    <>
      <aside 
        className="w-64 border-r bg-card border-border h-screen sticky top-0 flex flex-col transition-all duration-300 overflow-hidden z-40"
        role="navigation"
        aria-label="Main Application Navigation"
      >
        <div className="p-6 shrink-0">
          <Logo />
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-2 px-1">
            {loading ? "Synchronizing..." : isPremium ? "Enterprise Pro" : "Standard Operator"}
          </p>
        </div>

        <ScrollArea className="flex-1 px-3">
          <div className="space-y-6 pb-6">
            {!isPremium && !loading && (
              <div className="px-3 mb-6">
                <Button 
                  asChild 
                  variant="outline" 
                  className="w-full h-11 rounded-xl border-amber-500/30 bg-amber-500/5 text-amber-500 font-bold text-[10px] uppercase tracking-widest hover:bg-amber-500 hover:text-white transition-all shadow-sm"
                >
                  <Link href="/pricing" aria-label="Upgrade to PrimeFocus AI Pro">
                    <Star size={12} className="fill-current" /> Upgrade to Pro
                  </Link>
                </Button>
              </div>
            )}

            {navGroups.map((group) => (
              <div key={group.title} className="space-y-1">
                <h3 className="px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2 opacity-60">
                  {group.title}
                </h3>
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  const label = safeTranslate(item.label);
                  
                  if (loading) {
                    return (
                      <div key={item.href} className="px-3 py-2.5 flex items-center gap-3">
                        <Skeleton className="h-4 w-4 rounded" />
                        <Skeleton className="h-3 w-24 rounded" />
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item)}
                      aria-label={`Navigate to ${label}${item.pro ? ' (Pro Feature)' : ''}`}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group relative",
                        isActive
                          ? "bg-primary/10 text-primary shadow-sm"
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                      )}
                    >
                      <item.icon
                        size={18}
                        className={cn(
                          "transition-transform group-hover:scale-110",
                          isActive ? "text-primary" : "text-muted-foreground"
                        )}
                      />
                      <span className="flex-1 truncate">{label}</span>
                      
                      {item.pro && !isPremium && (
                        <span className="text-[10px] bg-yellow-500 text-black px-1.5 py-0.5 rounded font-black uppercase shadow-sm ml-auto">
                          PRO
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border bg-card/50 shrink-0">
          <div className="flex items-center gap-3 px-2 py-2 mb-3 rounded-xl bg-muted/30">
            <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center shrink-0 shadow-md">
              <Zap size={14} className="text-primary" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-bold truncate">{profile?.displayName || "Operator"}</p>
              <p className="text-[9px] text-muted-foreground truncate uppercase tracking-tighter">
                {profile?.username || "prime_operator"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/settings"
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                pathname === "/settings" ? "bg-primary/10 text-primary" : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
              )}
            >
              <Settings size={14} />
              {safeTranslate("settings")}
            </Link>
            <button
              onClick={handleLogout}
              className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl text-[10px] font-bold uppercase tracking-widest bg-destructive/10 text-destructive hover:bg-destructive/20 transition-all"
            >
              <LogOut size={14} />
              {safeTranslate("logout")}
            </button>
          </div>
        </div>
      </aside>

      <Dialog open={isPremiumDialogOpen} onOpenChange={setIsPremiumDialogOpen}>
        <DialogContent className="rounded-[2.5rem] border-border bg-card max-sm p-0 overflow-hidden shadow-2xl">
          <div className="p-8 space-y-6 text-center">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/10 text-amber-500 flex items-center justify-center shadow-xl ring-4 ring-amber-500/5 mx-auto">
              <Lock size={32} />
            </div>
            <div className="space-y-2">
              <DialogTitle className="text-2xl font-headline font-bold">Premium Feature</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
                The <span className="text-amber-500 font-bold">{lockedItemName}</span> module and all neural tools are reserved for PrimeFocus Pro members.
              </DialogDescription>
            </div>
            <DialogFooter className="flex flex-col gap-2 sm:flex-col items-stretch">
              <Button 
                className="w-full h-12 rounded-xl premium-gradient border-0 text-white font-bold shadow-lg"
                onClick={() => {
                  setIsPremiumDialogOpen(false);
                  router.push("/pricing");
                }}
              >
                Upgrade to Pro <Star className="ml-2 fill-current" size={14} />
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => setIsPremiumDialogOpen(false)} 
                className="h-10 rounded-xl text-muted-foreground font-bold uppercase tracking-widest text-[10px]"
              >
                Maybe Later
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}