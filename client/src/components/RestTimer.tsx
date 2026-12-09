'use client';

import { useState } from 'react';
import { BellRing, Minus, Play, Plus, RotateCcw, Settings2, SkipForward, Timer, X } from 'lucide-react';
import { clampRest, MAX_REST, type Settings } from '@/lib/settings';
import { formatTime, type RestTimerState } from '@/lib/useRestTimer';

const QUICK_PRESETS = [60, 90, 120, 180, 240, 300];
const RING_RADIUS = 28;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface Props {
  timer: RestTimerState;
  settings: Settings;
  onSettingsChange: (settings: Settings) => void;
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-1 py-1.5 text-left text-sm font-medium text-slate-700"
    >
      {label}
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
          checked ? 'bg-indigo-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
            checked ? 'translate-x-5' : ''
          }`}
        />
      </span>
    </button>
  );
}

export default function RestTimer({ timer, settings, onSettingsChange }: Props) {
  const [open, setOpen] = useState(false);
  const { running, finished, remaining, total } = timer;

  const minutes = Math.floor(settings.restSeconds / 60);
  const seconds = settings.restSeconds % 60;

  const progress = running && total > 0 ? Math.min(1, remaining / total) : 1;
  const low = running && remaining <= 10;
  const ringColor = finished ? '#10b981' : low ? '#f59e0b' : '#6366f1';

  const setRest = (value: number) => onSettingsChange({ ...settings, restSeconds: clampRest(value) });

  return (
    <>
      {finished && (
        <div
          role="alert"
          className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4"
        >
          <div className="anim-drop-in pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl bg-linear-to-r from-emerald-500 to-teal-500 p-4 text-white shadow-xl shadow-emerald-500/30">
            <span className="anim-ring-pulse flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20">
              <BellRing className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-tight">Rest complete</p>
              <p className="text-sm text-emerald-50">Time for your next set.</p>
            </div>
            <button
              onClick={() => timer.start(settings.restSeconds)}
              className="btn rounded-lg bg-white/20 px-3 py-2 text-white hover:bg-white/30"
              aria-label="Restart rest timer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              onClick={timer.dismiss}
              className="btn rounded-lg bg-white px-3 py-2 text-emerald-700 hover:bg-emerald-50"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="fixed bottom-[4.75rem] left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 md:bottom-6">
        {open && (
          <div className="card anim-pop-in mb-2 p-4 shadow-lg shadow-slate-900/10">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Rest timer settings</h3>
              <button
                onClick={() => setOpen(false)}
                className="btn btn-ghost rounded-lg p-1.5"
                aria-label="Close settings"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="label">Rest duration</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_PRESETS.map(value => (
                <button
                  key={value}
                  onClick={() => setRest(value)}
                  className={`chip ${settings.restSeconds === value ? 'chip-active' : ''}`}
                >
                  {formatTime(value)}
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <div className="flex-1">
                <label className="label" htmlFor="rest-min">
                  Minutes
                </label>
                <input
                  id="rest-min"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={Math.floor(MAX_REST / 60)}
                  value={minutes}
                  onChange={e => setRest((parseInt(e.target.value) || 0) * 60 + seconds)}
                  className="field"
                />
              </div>
              <div className="flex-1">
                <label className="label" htmlFor="rest-sec">
                  Seconds
                </label>
                <input
                  id="rest-sec"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={59}
                  value={seconds}
                  onChange={e =>
                    setRest(minutes * 60 + Math.min(59, Math.max(0, parseInt(e.target.value) || 0)))
                  }
                  className="field"
                />
              </div>
            </div>

            <div className="mt-3 border-t border-slate-100 pt-2">
              <Toggle
                label="Start automatically after each set"
                checked={settings.autoStart}
                onChange={value => onSettingsChange({ ...settings, autoStart: value })}
              />
              <Toggle
                label="Play a sound when time is up"
                checked={settings.sound}
                onChange={value => onSettingsChange({ ...settings, sound: value })}
              />
            </div>
          </div>
        )}

        <div className="card flex items-center gap-3 p-3 shadow-lg shadow-slate-900/10">
          <div className={`relative h-16 w-16 shrink-0 rounded-full ${finished ? 'anim-ring-pulse' : ''}`}>
            <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
              <circle cx="32" cy="32" r={RING_RADIUS} fill="none" stroke="#e2e8f0" strokeWidth="5" />
              <circle
                cx="32"
                cy="32"
                r={RING_RADIUS}
                fill="none"
                stroke={ringColor}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={RING_CIRCUMFERENCE * (1 - progress)}
                style={{ transition: 'stroke-dashoffset 0.3s linear, stroke 0.3s' }}
              />
            </svg>
            <span
              role="timer"
              className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums text-slate-900"
            >
              {running ? formatTime(remaining) : finished ? '0:00' : formatTime(settings.restSeconds)}
            </span>
          </div>

          <div className="hidden min-w-0 flex-1 sm:block">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <Timer className="h-4 w-4 text-indigo-600" />
              Rest timer
            </p>
            <p className="truncate text-xs text-slate-500">
              {running
                ? 'Resting...'
                : finished
                  ? 'Rest complete'
                  : settings.autoStart
                    ? 'Starts after each set'
                    : 'Manual start'}
            </p>
          </div>

          {running ? (
            <div className="ml-auto flex items-center gap-1 sm:ml-0">
              <button
                onClick={() => timer.adjust(-30)}
                className="btn btn-secondary rounded-lg p-2"
                aria-label="Subtract 30 seconds"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                onClick={() => timer.adjust(30)}
                className="btn btn-secondary rounded-lg p-2"
                aria-label="Add 30 seconds"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button onClick={timer.skip} className="btn btn-primary rounded-lg px-3 py-2">
                <SkipForward className="h-4 w-4" />
                Skip
              </button>
            </div>
          ) : (
            <button
              onClick={() => timer.start(settings.restSeconds)}
              className="btn btn-primary ml-auto rounded-lg px-3 py-2 sm:ml-0"
            >
              <Play className="h-4 w-4" />
              Start
            </button>
          )}

          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label="Rest timer settings"
            className={`btn rounded-lg p-2 ${open ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Settings2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
}
