'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { Download, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { exportData, importData, clearAll } from '@/lib/storage';

const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

export default function BackupPanel({ onChange }: { onChange: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const modeRef = useRef<'merge' | 'replace'>('merge');
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const handleExport = () => {
    try {
      const blob = new Blob([exportData()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fittrack-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setMessage({ type: 'ok', text: 'Backup downloaded.' });
    } catch {
      setMessage({ type: 'error', text: 'Could not create the backup file.' });
    }
  };

  const startImport = (mode: 'merge' | 'replace') => {
    if (
      mode === 'replace' &&
      !confirm('Replace ALL data in this browser with the contents of the backup file?')
    ) {
      return;
    }
    modeRef.current = mode;
    fileRef.current?.click();
  };

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setMessage({ type: 'error', text: 'That file is too large to be a FitTrack backup.' });
      return;
    }
    try {
      const result = importData(await file.text(), modeRef.current);
      setMessage({
        type: 'ok',
        text:
          modeRef.current === 'replace'
            ? `Restored ${result.added} workout(s).`
            : `Imported ${result.added} workout(s); ${result.skipped} already existed.`,
      });
      onChange();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Import failed.',
      });
    }
  };

  const handleClear = () => {
    if (!confirm('Delete ALL workouts and custom exercises in this browser? Export a backup first.')) {
      return;
    }
    clearAll();
    setMessage({ type: 'ok', text: 'All data deleted.' });
    onChange();
  };

  return (
    <section className="card mt-10 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Backup and restore</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            Your workouts are stored only in this browser. Clearing browser data will erase them,
            and they will not appear on other devices. Export a backup file to keep them safe or
            move them to another device.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button onClick={handleExport} className="btn btn-primary">
          <Download className="h-4 w-4" />
          Export backup
        </button>
        <button onClick={() => startImport('merge')} className="btn btn-secondary">
          <Upload className="h-4 w-4" />
          Import (merge)
        </button>
        <button onClick={() => startImport('replace')} className="btn btn-secondary">
          <Upload className="h-4 w-4" />
          Import (replace all)
        </button>
        <button onClick={handleClear} className="btn btn-danger">
          <Trash2 className="h-4 w-4" />
          Delete all data
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        onChange={handleFile}
        className="hidden"
      />

      {message && (
        <p
          role="status"
          className={`anim-pop-in mt-4 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
            message.type === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}
