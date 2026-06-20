"use client";

import { AppWrapper } from "@/components/layout/AppWrapper";

export default function Template({ children }: { children: React.ReactNode }) {
  return <AppWrapper>{children}</AppWrapper>;
}