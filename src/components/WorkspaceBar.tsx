import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  X,
  Sun,
  Moon,
  WifiOff,
  Cloud,
  HardDriveDownload,
  LogIn,
  LogOut,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { AppTab } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface WorkspaceBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  totalSearchHits: number;
  searchBreakdown: {
    showcase: number;
    study: number;
    resources: number;
    mentorship: number;
  };
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isOnline: boolean;
  offlineSavedCount: number;
  onJumpOfflineLibrary: () => void;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const WorkspaceBar: React.FC<WorkspaceBarProps> = ({
  searchQuery,
  onSearchChange,
  totalSearchHits,
  searchBreakdown,
  activeTab,
  onSelectTab,
  isDark,
  onToggleTheme,
  isOnline,
  offlineSavedCount,
  onJumpOfflineLibrary,
  user,
  authLoading,
  onSignIn,
  onSignOut,
}) => {
  const hasSearch = searchQuery.trim().length > 0;

  return (
    <section
      aria-label="Workspace Tools"
      className="border-b border-slate-200/80 dark:border-slate-800 bg-gradient-to-r from-sky-50/70 via-white to-amber-50/50 dark:from-slate-900/90 dark:via-slate-900/80 dark:to-indigo-950/40"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        {/* Global Robust Search */}
        <div className="relative flex-1 max-w-xl">
          <label htmlFor="global-studio-search" className="sr-only">
            Search startups, templates, guides, mentors, or forum questions
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500 dark:text-sky-400"
          />
          <input
            id="global-studio-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search startups, templates, guides, or mentors..."
            className={`w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-10 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-shadow ${
              hasSearch ? 'pr-24' : 'pr-4'
            }`}
          />
          {hasSearch && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <span className="font-mono text-xs tabular-nums text-blue-600 dark:text-sky-400 font-semibold">
                {totalSearchHits} found
              </span>
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Utility Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto pb-0.5 lg:pb-0">
          {!isOnline && (
            <div className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-200 whitespace-nowrap shrink-0">
              <WifiOff className="w-3.5 h-3.5" />
              Offline
            </div>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onJumpOfflineLibrary}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/80 dark:bg-emerald-950/40 px-3 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 transition-colors whitespace-nowrap shrink-0"
          >
            <HardDriveDownload className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Offline</span>
            <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
              {offlineSavedCount}
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-amber-200/80 dark:border-indigo-800/80 bg-amber-50/70 dark:bg-indigo-950/50 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-amber-100/70 dark:hover:bg-indigo-900/60 transition-colors whitespace-nowrap shrink-0"
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span>Dark</span>
              </>
            )}
          </motion.button>

          <PWAInstallButton />

          {user ? (
            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                <Cloud className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span className="max-w-[120px] truncate">
                  {user.displayName || 'Founder'}
                </span>
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={onSignOut}
                disabled={authLoading}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </motion.button>
            </div>
          ) : (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onSignIn}
              disabled={authLoading}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              {authLoading ? 'Connecting...' : 'Sync Devices'}
            </motion.button>
          )}
        </div>
      </div>

      {/* Cross-Tab Search Breakdown */}
      <AnimatePresence initial={false}>
        {hasSearch && (
          <motion.div
            key="search-breakdown"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 border-t border-slate-200/70 dark:border-slate-800/70 px-4 py-2 text-xs sm:px-6 lg:px-8"
          >
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              Matches by section:
            </span>
            {(
              [
                {
                  id: 'showcase',
                  label: 'Startups',
                  count: searchBreakdown.showcase,
                  activeClass: 'bg-blue-600 text-white',
                },
                {
                  id: 'study',
                  label: 'Study Lessons',
                  count: searchBreakdown.study,
                  activeClass: 'bg-violet-600 text-white',
                },
                {
                  id: 'resources',
                  label: 'Guides & Templates',
                  count: searchBreakdown.resources,
                  activeClass: 'bg-emerald-600 text-white',
                },
                {
                  id: 'mentorship',
                  label: 'Forum Q&A',
                  count: searchBreakdown.mentorship,
                  activeClass: 'bg-rose-600 text-white',
                },
              ] as const
            ).map((item) => (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => onSelectTab(item.id)}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                  activeTab === item.id
                    ? item.activeClass
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400'
                }`}
              >
                {item.label} <span className="font-mono tabular-nums">({item.count})</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
