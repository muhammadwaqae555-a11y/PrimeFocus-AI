
"use client";

import { ReactNode, useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import { Toaster } from "@/components/ui/toaster";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@/firebase";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, RefreshCcw, WifiOff, CloudOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/hooks/use-notifications";

const PUBLIC_ROUTES = ["/", "/terms", "/privacy", "/login", "/signup", "/forgot-password", "/setup-profile"];

function LayoutContent({ children }: { children: ReactNode }) {
  const { profile, loading, error, retry } = useUser();
  const { themeClass } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [isOffline, setIsOffline] = useState(false);
  
  // Initialize smart notification system
  useNotifications();
  
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname || "");

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    setIsOffline(!navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!loading) {
      if (!profile && !isPublicRoute) {
        router.push("/setup-profile");
      } else if (profile && (pathname === "/login" || pathname === "/setup-profile")) {
        router.push("/dashboard");
      }
    }
  }, [profile, loading, isPublicRoute, router, pathname]);

  if (error && !isPublicRoute && !profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6 text-center gap-6">
        <div className="w-16 h-16 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
          <AlertCircle size={32} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold font-headline text-foreground">Neural Path Blocked</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">{error}</p>
        </div>
        <Button onClick={retry} className="rounded-xl px-8 h-12 premium-gradient border-0 shadow-lg text-white font-bold">
          <RefreshCcw className="mr-2" size={18} /> Reconnect Path
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("min-h-screen transition-all duration-500 flex flex-col", themeClass)}>
      <AnimatePresence>
        {isOffline && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-amber-500 text-white py-2 px-4 flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-widest z-[100]"
          >
            <WifiOff size={14} />
            Neural Link Unstable: High-Resilience Offline Mode Active
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex overflow-hidden">
        {!isPublicRoute && profile && <Sidebar />}
        <main className="flex-1 overflow-x-hidden overflow-y-auto relative bg-background/20">
          <AnimatePresence mode="wait">
            <motion.div 
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="p-6 md:p-8 max-w-7xl mx-auto w-full min-h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export function AppWrapper({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <div className="w-10 h-10 rounded-xl bg-primary/20" />
          <div className="h-2 w-24 bg-muted rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <LayoutContent>{children}</LayoutContent>
      <Toaster />
    </div>
  );
}
