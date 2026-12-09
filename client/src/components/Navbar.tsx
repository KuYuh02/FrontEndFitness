'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CirclePlus, Dumbbell, LayoutDashboard, TrendingUp } from 'lucide-react';

const LINKS = [
  { href: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { href: '/workouts/log', label: 'Log', Icon: CirclePlus },
  { href: '/progress', label: 'Progress', Icon: TrendingUp },
];

export default function Navbar() {
  const pathname = (usePathname() || '/').replace(/\/$/, '') || '/';
  const isActive = (href: string) => pathname === href;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/70 backdrop-blur-lg">
        <nav className="mx-auto flex h-16 w-full max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/30 transition duration-200 group-hover:rotate-[-8deg] group-active:scale-90">
              <Dumbbell className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">FitTrack</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {LINKS.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition duration-150 active:scale-95 ${
                  isActive(href)
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-3">
          {LINKS.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? 'page' : undefined}
              className={`flex flex-col items-center gap-1 py-2.5 text-xs font-semibold transition active:scale-90 ${
                isActive(href) ? 'text-indigo-600' : 'text-slate-500'
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
