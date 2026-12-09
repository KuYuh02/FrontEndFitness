'use client';

import { useRef, useState, type ChangeEvent } from 'react';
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
    <section className="mt-10 border rounded-lg p-4 bg-gray-50">
      <h2 className="text-lg font-semibold mb-1">Backup and restore</h2>
      <p className="text-sm text-gray-600 mb-4">
        Your workouts are stored only in this browser. Clearing browser data will erase them, and
        they will not appear on other devices. Export a backup file to keep them safe or move them
        to another device.
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleExport}
          className="bg-blue-600 text-white rounded px-4 py-2 text-sm font-medium hover:bg-blue-700"
        >
          Export backup
        </button>
        <button
          onClick={() => startImport('merge')}
          className="bg-white border rounded px-4 py-2 text-sm font-medium hover:bg-gray-100"
        >
          Import (merge)
        </button>
        <button
          onClick={() => startImport('replace')}
          className="bg-white border rounded px-4 py-2 text-sm font-medium hover:bg-gray-100"
        >
          Import (replace all)
        </button>
        <button
          onClick={handleClear}
          className="bg-white border border-red-300 text-red-600 rounded px-4 py-2 text-sm font-medium hover:bg-red-50"
        >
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
          className={`mt-3 text-sm ${message.type === 'ok' ? 'text-green-700' : 'text-red-700'}`}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}
