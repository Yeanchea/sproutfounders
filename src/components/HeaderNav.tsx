import React from 'react';
import { motion } from 'motion/react';
import {
  Rocket,
  GraduationCap,
  BookOpen,
  Trophy,
  MessageSquare,
  Plus,
} from 'lucide-react';
import type { AppTab } from '../types';

interface HeaderNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenLaunchModal: () => void;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  icon: React.ReactNode;
  activeText: string;
  underlineColor: string;
  mobileBg: string;
}[] = [
  {
    id: 'showcase',
    label: 'Showcase',
    icon: <Rocket className="w-5 h-5" />,
    activeText: 'text-blue-600 dark:text-blue-400',
    underlineColor: 'bg-gradient-to-r from-sky-500 to-blue-600',
    mobileBg: 'bg-blue-50 dark:bg-blue-950/60',
  },
  {
    id: 'study',
    label: 'Study',
    icon: <GraduationCap className="w-5 h-5" />,
    activeText: 'text-violet-600 dark:text-violet-400',
    underlineColor: 'bg-gradient-to-r from-violet-500 to-indigo-500',
    mobileBg: 'bg-violet-50 dark:bg-violet-950/60',
  },
  {
    id: 'resources',
    label: 'Resources',
    icon: <BookOpen className="w-5 h-5" />,
    activeText: 'text-emerald-600 dark:text-emerald-400',
    underlineColor: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    mobileBg: 'bg-emerald-50 dark:bg-emerald-950/60',
  },
  {
    id: 'tracker',
    label: 'Tracker',
    icon: <Trophy className="w-5 h-5" />,
    activeText: 'text-amber-600 dark:text-amber-400',
    underlineColor: 'bg-gradient-to-r from-amber-500 to-orange-500',
    mobileBg: 'bg-amber-50 dark:bg-amber-950/60',
  },
  {
    id: 'mentorship',
    label: 'Mentorship',
    icon: <MessageSquare className="w-5 h-5" />,
    activeText: 'text-rose-600 dark:text-rose-400',
    underlineColor: 'bg-gradient-to-r from-rose-500 to-pink-500',
    mobileBg: 'bg-rose-50 dark:bg-rose-950/60',
  },
];

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenLaunchModal,
}) => {
  return (
    <>
      <header className="sticky top-0 z-30 h-14 md:h-16 border-b border-slate-200/90 dark:border-slate-800 bg-white/92 dark:bg-slate-950/92 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelectTab('showcase')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight bg-gradient-to-r from-blue-600 via-emerald-600 to-amber-500 dark:from-sky-400 dark:via-emerald-400 dark:to-amber-400 bg-clip-text text-transparent whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
          >
            SproutFounders
          </motion.button>

          {/* Zone 2: 4 Single-line Text Navigation Links (Desktop & Tablet) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
                    isActive
                      ? `${item.activeText} font-semibold`
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-[13px] h-[3px] rounded-full ${item.underlineColor}`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15 }}
            onClick={onOpenLaunchModal}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:from-blue-500 hover:to-violet-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Plus className="w-4 h-4" />
            Launch Startup
          </motion.button>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Thumb Zone, total sticky height 56+64 = 120px < 15% of 844px) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md"
      >
        <div className="grid h-full grid-cols-5 items-center px-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? `${item.activeText} font-semibold`
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className={`absolute inset-1 rounded-xl -z-10 ${item.mobileBg}`}
                  />
                )}
                {item.icon}
                <span>{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
