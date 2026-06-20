"use client";

import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: number;
}

/**
 * PrimeFocus AI Official Logo Component
 * Guaranteed consistency across all application touchpoints.
 */
export function Logo({ className, iconOnly = false, size = 24 }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div 
        className="rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/20"
        style={{ width: size + 16, height: size + 16 }}
      >
        <Zap className="text-white fill-current" size={size} />
      </div>
      {!iconOnly && (
        <span className="font-headline font-bold text-xl tracking-tight text-foreground">
          PrimeFocus AI
        </span>
      )}
    </div>
  );
}