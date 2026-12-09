'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const BASE_TITLE = 'FitTrack';

export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(s / 60);
  const seconds = s % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function playBeep(): void {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [0, 0.22, 0.44].forEach(offset => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offset + 0.18);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.2);
    });
    setTimeout(() => ctx.close(), 1000);
  } catch {
    // Sound is a bonus; the on-screen notification is the primary signal.
  }
}

export interface RestTimerState {
  running: boolean;
  finished: boolean;
  remaining: number;
  total: number;
  start: (seconds: number) => void;
  adjust: (deltaSeconds: number) => void;
  skip: () => void;
  dismiss: () => void;
}

// Timestamp-based countdown, so it stays accurate if the tab is throttled in the background.
export function useRestTimer(soundEnabled: boolean): RestTimerState {
  const [endAt, setEndAt] = useState<number | null>(null);
  const [total, setTotal] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [finished, setFinished] = useState(false);
  const soundRef = useRef(soundEnabled);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if (endAt === null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setEndAt(null);
        setFinished(true);
        if (soundRef.current) playBeep();
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [endAt]);

  useEffect(() => {
    if (endAt !== null) document.title = `${formatTime(remaining)} rest - ${BASE_TITLE}`;
    else if (finished) document.title = `Rest over - ${BASE_TITLE}`;
    else document.title = BASE_TITLE;
  }, [endAt, remaining, finished]);

  useEffect(() => {
    return () => {
      document.title = BASE_TITLE;
    };
  }, []);

  const start = useCallback((seconds: number) => {
    setTotal(seconds);
    setRemaining(seconds);
    setFinished(false);
    setEndAt(Date.now() + seconds * 1000);
  }, []);

  const adjust = useCallback(
    (delta: number) => {
      if (endAt === null) return;
      setTotal(t => Math.max(1, t + delta));
      setEndAt(endAt + delta * 1000);
    },
    [endAt]
  );

  const skip = useCallback(() => {
    setEndAt(null);
    setRemaining(0);
    setFinished(false);
  }, []);

  const dismiss = useCallback(() => setFinished(false), []);

  return { running: endAt !== null, finished, remaining, total, start, adjust, skip, dismiss };
}
