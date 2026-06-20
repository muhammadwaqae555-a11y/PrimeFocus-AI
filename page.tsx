"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Zap, CheckCircle, Timer, BarChart3, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useUser } from "@/firebase";

export default function LandingPage() {
  const { user } = useUser();
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    // Dynamically resolve the current year to prevent hardcoding and satisfy system date requirements
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <nav className="border-b border-border/50 backdrop-blur-md sticky top-0 z-50 bg-background/80">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Zap className="text-white fill-current" size={18} />
            </div>
            <span className="font-headline font-bold text-xl tracking-tight">PrimeFocus AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Button asChild className="rounded-full px-6 premium-gradient border-0">
              <Link href="/dashboard">
                Enter Workspace
              </Link>
            </Button>
          </div>
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="py-24 px-6 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 blur-[120px] rounded-full -z-10" />
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold uppercase tracking-widest"
            >
              <Zap size={14} /> Focus Smarter. Achieve Faster.
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-6xl md:text-7xl font-headline font-bold leading-tight"
            >
              The AI-Powered Workspace for <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Deep Productivity.</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
            >
              PrimeFocus AI combines intelligent task management, deep-focus timers, and enterprise analytics to help you master your time and crush your goals.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Button size="lg" asChild className="rounded-full px-8 py-7 text-lg group premium-gradient border-0 shadow-xl">
                <Link href="/dashboard">
                  Start Your Journey <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full px-8 py-7 text-lg border-border/50">
                View Features
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 px-6 bg-muted/20 border-y border-border/50">
          <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={CheckCircle}
              title="Smart Task Hub"
              description="Intelligent task lifecycle management with subtasks, drag-and-drop, and automated categorization."
            />
            <FeatureCard 
              icon={Timer}
              title="Focus Flow Timer"
              description="Advanced Pomodoro system with persistent sessions, history tracking, and focus streaks."
            />
            <FeatureCard 
              icon={BarChart3}
              title="Global Analytics"
              description="Deep dive into your productivity patterns with interactive charts and weekly insights."
            />
          </div>
        </section>
      </main>

      <footer className="py-12 px-6 border-t border-border/50 bg-background">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Zap className="text-primary" size={20} />
            <span className="font-headline font-bold">PrimeFocus AI</span>
          </div>
          <div className="flex gap-8 text-sm text-muted-foreground">
            <Link href="/privacy" className="hover:text-primary">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-primary">Terms of Service</Link>
            <Link href="/help" className="hover:text-primary">Help Center</Link>
          </div>
          <p className="text-sm text-muted-foreground">
            © {currentYear || new Date().getFullYear()} PrimeFocus AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <div className="p-8 rounded-2xl border bg-background/50 hover:border-primary/50 transition-colors space-y-4 group">
      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
        <Icon size={24} />
      </div>
      <h3 className="text-xl font-headline font-bold">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
