
"use client";

import { useEffect, useRef, useCallback } from 'react';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where, orderBy, addDoc, updateDoc, doc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';

export function useNotifications() {
  const { profile } = useUser();
  const db = useFirestore();
  const audioCtxRef = useRef<AudioContext | null>(null);

  const remindersQuery = profile?.id && db ? query(
    collection(db, "users", profile.id, "reminders"),
    where("completed", "==", false),
    orderBy("dueAt", "asc")
  ) : null;

  const { data: activeReminders } = useCollection(remindersQuery);

  const playAlertSound = useCallback(() => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current && AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
      
      if ("vibrate" in navigator) {
        navigator.vibrate([100, 50, 100]);
      }
    } catch (e) {
      console.warn("Notification audio blocked:", e);
    }
  }, []);

  const triggerAlert = useCallback(async (reminder: any) => {
    if (!profile?.id || !db) return;

    // Trigger Browser Notification
    if (Notification.permission === "granted") {
      new Notification("PrimeFocus Reminder", {
        body: reminder.title,
        icon: "/favicon.ico"
      });
    }

    playAlertSound();

    // Create a system notification
    await addDoc(collection(db, "users", profile.id, "notifications"), {
      title: reminder.title,
      desc: `Neural reminder triggered for: ${reminder.targetType || 'General'}`,
      type: 'reminder',
      read: false,
      createdAt: serverTimestamp()
    });

    // Handle recurrence or mark as completed
    const reminderRef = doc(db, "users", profile.id, "reminders", reminder.id);
    if (reminder.recurring && reminder.recurring !== 'none') {
      const nextDue = new Date(reminder.dueAt);
      if (reminder.recurring === 'daily') nextDue.setDate(nextDue.getDate() + 1);
      if (reminder.recurring === 'weekly') nextDue.setDate(nextDue.getDate() + 7);
      if (reminder.recurring === 'monthly') nextDue.setMonth(nextDue.getMonth() + 1);
      
      updateDoc(reminderRef, {
        dueAt: nextDue.toISOString(),
        updatedAt: serverTimestamp()
      });
    } else {
      updateDoc(reminderRef, { completed: true });
    }

    toast({ title: "Reminder", description: reminder.title });
  }, [profile, db, playAlertSound]);

  useEffect(() => {
    if (!activeReminders || activeReminders.length === 0) return;

    const interval = setInterval(() => {
      const now = new Date();
      activeReminders.forEach((r: any) => {
        const dueAt = new Date(r.dueAt);
        const snoozedUntil = r.snoozedUntil ? new Date(r.snoozedUntil) : null;
        
        const isTime = now >= dueAt;
        const isNotSnoozed = !snoozedUntil || now >= snoozedUntil;

        if (isTime && isNotSnoozed) {
          triggerAlert(r);
        }
      });
    }, 30000); // Check every 30s

    return () => clearInterval(interval);
  }, [activeReminders, triggerAlert]);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission();
      }
    }
  }, []);

  return { activeReminders };
}
