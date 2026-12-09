import Link from 'next/link';

export default function Home() {
  return (
    <main className="max-w-2xl mx-auto p-6 py-16 text-center">
      <h1 className="text-4xl font-bold mb-4">FitTrack</h1>
      <p className="text-gray-600 mb-8">
        Log your workouts, track personal records, and chart your progress over time. No account
        needed. Your data stays in your browser, and you can export a backup file any time.
      </p>
      <Link
        href="/dashboard"
        className="inline-block bg-blue-600 text-white rounded px-6 py-3 font-semibold hover:bg-blue-700"
      >
        Open Dashboard
      </Link>
    </main>
  );
}
