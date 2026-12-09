'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CirclePlus, Sparkles, Trophy } from 'lucide-react';
import { getMuscleBalance, getTotals, getWeeklyTrend, type Metric } from '@/lib/analytics';
import { getHistory, getPRs, loadSampleData, type HistoryEntry, type PR } from '@/lib/storage';

type Tab = 'overview' | 'records';
type Range = 28 | 84 | null;

const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: '1px solid #e2e8f0',
  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
  fontSize: 13,
};

function Segmented<T extends string | number | null>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-xl bg-slate-100 p-1">
      {options.map(option => (
        <button
          key={String(option.value)}
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={`cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold transition duration-150 active:scale-95 ${
            value === option.value
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default function Progress() {
  const [ready, setReady] = useState(false);
  const [version, setVersion] = useState(0);
  const [tab, setTab] = useState<Tab>('overview');
  const [metric, setMetric] = useState<Metric>('sets');
  const [range, setRange] = useState<Range>(28);
  const [selected, setSelected] = useState<PR | null>(null);

  useEffect(() => {
    setReady(true);
  }, []);

  const totals = useMemo(() => (ready ? getTotals() : null), [ready, version]);
  const balance = useMemo(() => (ready ? getMuscleBalance(range, metric) : []), [ready, version, range, metric]);
  const weekly = useMemo(() => (ready ? getWeeklyTrend(12) : []), [ready, version]);
  const prs = useMemo(() => (ready ? getPRs() : []), [ready, version]);
  const history = useMemo<HistoryEntry[]>(
    () =>
      selected
        ? getHistory(selected.exercise_name).map(e => ({
            ...e,
            date: new Date(e.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          }))
        : [],
    [selected, version]
  );

  const hasData = (totals?.workouts ?? 0) > 0;
  const muscleGroups = [...new Set(prs.map(pr => pr.muscle_group))];
  const metricLabel = metric === 'sets' ? 'sets' : 'volume (lbs)';
  const rangeLabel = range === 28 ? '4 weeks' : '12 weeks';

  const handleLoadSample = () => {
    try {
      loadSampleData();
      setVersion(v => v + 1);
    } catch (err) {
      console.error('Failed to load sample data', err);
    }
  };

  return (
    <main className="page max-w-4xl">
      <header className="anim-fade-up flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">Progress</h1>
          <p className="page-subtitle">See how your training is balanced and where you are improving.</p>
        </div>
        <Segmented
          label="View"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'overview', label: 'Overview' },
            { value: 'records', label: 'Records' },
          ]}
        />
      </header>

      {ready && !hasData && (
        <div className="card anim-fade-up mt-8 p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Sparkles className="h-6 w-6" />
          </span>
          <p className="mt-4 font-semibold text-slate-900">Nothing to chart yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Log a few workouts and your progress charts will appear here.
          </p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <Link href="/workouts/log" className="btn btn-primary">
              <CirclePlus className="h-4 w-4" />
              Log a workout
            </Link>
            <button onClick={handleLoadSample} className="btn btn-secondary">
              Load sample data
            </button>
          </div>
        </div>
      )}

      {hasData && tab === 'overview' && (
        <div className="mt-8 space-y-5">
          <section className="card anim-fade-up p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Muscle balance</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Training load per muscle group
                  {range !== null ? ', compared with the period before' : ', all time'}.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Segmented
                  label="Metric"
                  value={metric}
                  onChange={setMetric}
                  options={[
                    { value: 'sets' as Metric, label: 'Sets' },
                    { value: 'volume' as Metric, label: 'Volume' },
                  ]}
                />
                <Segmented
                  label="Range"
                  value={range}
                  onChange={setRange}
                  options={[
                    { value: 28 as Range, label: '4 wks' },
                    { value: 84 as Range, label: '12 wks' },
                    { value: null as Range, label: 'All' },
                  ]}
                />
              </div>
            </div>

            <div className="mt-2 h-96">
              <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 320 }}>
                <RadarChart data={balance} outerRadius="78%">
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="group" tick={{ fill: '#475569', fontSize: 13, fontWeight: 600 }} />
                  <PolarRadiusAxis angle={90} tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} />
                  {range !== null && (
                    <Radar
                      name={`Previous ${rangeLabel}`}
                      dataKey="previous"
                      stroke="#94a3b8"
                      fill="#94a3b8"
                      fillOpacity={0.15}
                      strokeDasharray="5 4"
                    />
                  )}
                  <Radar
                    name={range === null ? 'All time' : `Last ${rangeLabel}`}
                    dataKey="current"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fill="#6366f1"
                    fillOpacity={0.35}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 13 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="card anim-fade-up p-5 sm:p-6" style={{ animationDelay: '0.08s' }}>
            <h2 className="text-lg font-semibold text-slate-900">Weekly trend</h2>
            <p className="mt-1 text-sm text-slate-500">Total {metricLabel} per week over the last 12 weeks.</p>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 320 }}>
                <AreaChart data={weekly} margin={{ left: -10, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Area
                    type="monotone"
                    dataKey={metric}
                    name={metric === 'sets' ? 'Sets' : 'Volume (lbs)'}
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    fill="url(#trendFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}

      {hasData && tab === 'records' && (
        <div className="mt-8 space-y-6">
          {selected && history.length > 0 && (
            <section key={selected.exercise_name} className="card anim-pop-in p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-slate-900">{selected.exercise_name}</h2>
              <p className="mt-1 text-sm text-slate-500">Weight over time</p>
              <div className="mt-4 h-60">
                <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 320 }}>
                  <LineChart data={history} margin={{ left: -10, right: 8, top: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                    <YAxis unit=" lbs" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Line
                      type="monotone"
                      dataKey="weight"
                      name="Weight (lbs)"
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#6366f1' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          {!selected && (
            <p className="text-sm text-slate-500">Select an exercise to see its weight history.</p>
          )}

          {muscleGroups.map(group => (
            <section key={group}>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{group}</h2>
              <div className="stagger space-y-2">
                {prs
                  .filter(pr => pr.muscle_group === group)
                  .map(pr => {
                    const active = selected?.exercise_name === pr.exercise_name;
                    return (
                      <button
                        key={pr.exercise_name}
                        onClick={() => setSelected(pr)}
                        aria-pressed={active}
                        className={`card card-hover flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left active:scale-[0.99] ${
                          active ? 'border-indigo-500 ring-2 ring-indigo-500/20' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                            <Trophy className="h-5 w-5" />
                          </span>
                          <div>
                            <p className="font-semibold text-slate-900">{pr.exercise_name}</p>
                            <p className="text-xs text-slate-500">
                              {pr.reps} reps - {new Date(pr.achieved_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <p className="text-xl font-bold tabular-nums text-indigo-600">
                          {pr.weight} <span className="text-sm font-semibold text-slate-400">lbs</span>
                        </p>
                      </button>
                    );
                  })}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
