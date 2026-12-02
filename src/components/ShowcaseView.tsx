import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Heart,
  ArrowRight,
  Compass,
  BookOpen,
  Trophy,
  MessageSquare,
  X,
  CheckCircle2,
} from 'lucide-react';
import { HERO_WORKSHOP_IMAGE } from '../data/seedData';
import type {
  AppTab,
  StartupCategory,
  StartupProject,
  StartupStage,
} from '../types';
import {
  STARTUP_CATEGORIES,
  STARTUP_STAGES,
  searchAndFilterStartups,
} from '../utils/founderLogic';
import { SafeImage } from './SafeImage';

interface ShowcaseViewProps {
  startups: StartupProject[];
  searchQuery: string;
  cheeredIds: Set<string>;
  currentOwnerId: string;
  onCheerStartup: (startup: StartupProject) => void;
  onUpdateStartupStage: (startup: StartupProject, nextStage: StartupStage) => void;
  onOpenLaunchModal: () => void;
  onNavigateTab: (tab: AppTab) => void;
  onOpenStartupMentorHelp: (startupTitle: string) => void;
  onMessageFounderAccount?: (
    founderUid: string,
    founderName: string,
    startupTitle: string,
  ) => void;
  founderLevel: number;
  founderLevelTitle: string;
  resourcesCount: number;
  mentorsCount: number;
}

const CATEGORY_THEME: Record<
  StartupCategory,
  { strip: string; label: string }
> = {
  'Eco & Sustainability': {
    strip: 'from-emerald-400 to-teal-500',
    label: 'text-emerald-700 dark:text-emerald-400',
  },
  'Hardware & Tech': {
    strip: 'from-sky-500 to-indigo-600',
    label: 'text-blue-700 dark:text-sky-400',
  },
  'Food & Crafts': {
    strip: 'from-amber-400 to-orange-500',
    label: 'text-amber-700 dark:text-amber-400',
  },
  'Community & EdTech': {
    strip: 'from-rose-500 to-pink-500',
    label: 'text-rose-700 dark:text-rose-400',
  },
};

export const ShowcaseView: React.FC<ShowcaseViewProps> = ({
  startups,
  searchQuery,
  cheeredIds,
  currentOwnerId,
  onCheerStartup,
  onUpdateStartupStage,
  onOpenLaunchModal,
  onNavigateTab,
  onOpenStartupMentorHelp,
  onMessageFounderAccount,
  founderLevel,
  founderLevelTitle,
  resourcesCount,
  mentorsCount,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    StartupCategory | 'All'
  >('All');
  const [selectedStage, setSelectedStage] = useState<StartupStage | 'All'>(
    'All',
  );
  const [activeStartup, setActiveStartup] = useState<StartupProject | null>(
    null,
  );

  const filteredStartups = searchAndFilterStartups(
    startups,
    searchQuery,
    selectedCategory,
    selectedStage,
  );

  return (
    <div className="space-y-10">
      {/* Hero Spotlight (Balanced 2-column stretch) */}
      <section
        aria-labelledby="hero-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      >
        <div className="lg:col-span-7 relative overflow-hidden flex flex-col justify-between rounded-2xl border border-sky-200/80 dark:border-slate-800 bg-gradient-to-br from-sky-50/90 via-white to-amber-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/60 p-6 sm:p-8 lg:p-10">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-sky-500 via-emerald-400 to-amber-400"
          />

          {/* Gentle geometric studio accents */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-amber-300/25 dark:bg-amber-500/12"
          />
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.85, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute right-14 bottom-4 h-20 w-20 rounded-2xl rotate-12 bg-emerald-300/25 dark:bg-emerald-500/12"
          />

          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-sky-400">
              Youth Entrepreneurship Studio
            </p>
            <h1
              id="hero-heading"
              className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12]"
            >
              Turn curious ideas into real projects.
            </h1>
            <p className="mt-4 max-w-xl text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              Explore kid-built startups, download offline-ready business templates, track your founder milestones, and get practical feedback from verified mentors.
            </p>
          </div>

          <div className="relative mt-7 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={onOpenLaunchModal}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-blue-500 hover:to-violet-500 transition-colors whitespace-nowrap"
            >
              Launch Your Startup
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigateTab('resources')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/60 px-5 py-2.5 text-sm font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors whitespace-nowrap"
            >
              Browse Templates
            </motion.button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-[240px] lg:min-h-[320px]"
        >
          <SafeImage
            src={HERO_WORKSHOP_IMAGE}
            alt="Young founders collaborating around a wooden workbench with product sketches and prototypes"
            title="Young Founders Maker Table"
            category="Community & EdTech"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-transparent p-5 pt-10">
            <p className="text-xs font-medium text-amber-300">
              Maker Studio · Ages 8–17 · Prototype to Pitch
            </p>
            <p className="mt-1 font-display text-base font-semibold text-white">
              Weekly student builds synced across desktop, tablet, and phone
            </p>
          </div>
        </motion.div>
      </section>

      {/* 4-Column Colorful Studio Summary Strip */}
      <section
        aria-label="Studio Highlights"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <motion.button
          type="button"
          whileHover={{ y: -3, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.16 }}
          onClick={() => onNavigateTab('showcase')}
          className="text-left rounded-2xl border border-sky-200/80 dark:border-sky-900/70 bg-gradient-to-br from-sky-50/90 to-white dark:from-sky-950/40 dark:to-slate-900 p-4 sm:p-5 hover:border-sky-400 dark:hover:border-sky-700 transition-colors"
        >
          <div className="flex items-center justify-between text-sky-700 dark:text-sky-300">
            <span className="text-xs font-semibold">Student Startups</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-900/70 text-sky-600 dark:text-sky-300">
              <Compass className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {startups.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            Live community showcase
          </p>
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ y: -3, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.16 }}
          onClick={() => onNavigateTab('resources')}
          className="text-left rounded-2xl border border-emerald-200/80 dark:border-emerald-900/70 bg-gradient-to-br from-emerald-50/90 to-white dark:from-emerald-950/40 dark:to-slate-900 p-4 sm:p-5 hover:border-emerald-400 dark:hover:border-emerald-700 transition-colors"
        >
          <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-300">
            <span className="text-xs font-semibold">Offline Library</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/70 text-emerald-600 dark:text-emerald-300">
              <BookOpen className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {resourcesCount}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            Guides &amp; printable templates
          </p>
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ y: -3, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.16 }}
          onClick={() => onNavigateTab('tracker')}
          className="text-left rounded-2xl border border-amber-200/80 dark:border-amber-900/70 bg-gradient-to-br from-amber-50/90 to-white dark:from-amber-950/40 dark:to-slate-900 p-4 sm:p-5 hover:border-amber-400 dark:hover:border-amber-700 transition-colors"
        >
          <div className="flex items-center justify-between text-amber-700 dark:text-amber-300">
            <span className="text-xs font-semibold">Your Progress</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-900/70 text-amber-600 dark:text-amber-300">
              <Trophy className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            Level {founderLevel}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 truncate">
            {founderLevelTitle}
          </p>
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ y: -3, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.16 }}
          onClick={() => onNavigateTab('mentorship')}
          className="text-left rounded-2xl border border-rose-200/80 dark:border-rose-900/70 bg-gradient-to-br from-rose-50/90 to-white dark:from-rose-950/40 dark:to-slate-900 p-4 sm:p-5 hover:border-rose-400 dark:hover:border-rose-700 transition-colors"
        >
          <div className="flex items-center justify-between text-rose-700 dark:text-rose-300">
            <span className="text-xs font-semibold">Verified Mentors</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 dark:bg-rose-900/70 text-rose-600 dark:text-rose-300">
              <MessageSquare className="w-4 h-4" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {mentorsCount}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            Forum Q&amp;A &amp; 1-on-1 chat
          </p>
        </motion.button>
      </section>

      {/* Startup Showcase Directory */}
      <section aria-labelledby="showcase-heading" className="space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              id="showcase-heading"
              className="font-display text-2xl font-bold text-slate-900 dark:text-white"
            >
              Student Startup Showcase
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              See how young builders test prototypes, price products, and help their neighborhoods.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="stage-filter" className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap">
              Stage:
            </label>
            <select
              id="stage-filter"
              value={selectedStage}
              onChange={(e) =>
                setSelectedStage(e.target.value as StartupStage | 'All')
              }
              className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            >
              <option value="All">All Stages</option>
              {STARTUP_STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interactive Category Segmented Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter startups by category"
          className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 p-1.5 border border-slate-200/70 dark:border-slate-800"
        >
          {(['All', ...STARTUP_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <motion.button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                whileTap={{ scale: 0.96 }}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </motion.button>
            );
          })}
        </div>

        {filteredStartups.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center"
          >
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              No startups match those filters
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Try clearing your search or switching categories—or be the first to launch in this space!
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedStage('All');
                }}
                className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={onOpenLaunchModal}
                className="min-h-[40px] rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Launch Startup
              </button>
            </div>
          </motion.div>
        ) : (
          <div
            data-testid="startup-showcase-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredStartups.map((startup, idx) => {
              const hasCheered = cheeredIds.has(startup.id);
              const catTheme = CATEGORY_THEME[startup.category];
              return (
                <motion.article
                  key={startup.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.22,
                    delay: Math.min(idx * 0.04, 0.24),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ y: -4 }}
                  className="relative flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                >
                  <div
                    aria-hidden="true"
                    className={`h-1 w-full bg-gradient-to-r ${catTheme.strip}`}
                  />
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <SafeImage
                      src={startup.imageUrl}
                      alt={`${startup.title} student startup prototype`}
                      title={startup.title}
                      category={startup.category}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className={`font-semibold ${catTheme.label}`}>
                          {startup.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{startup.founderAgeGroup}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {startup.stage}
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                        {startup.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        {startup.tagline}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate max-w-[130px]">
                        By {startup.founderName}
                      </span>

                      <div className="flex items-center gap-2">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.9 }}
                          onClick={() => onCheerStartup(startup)}
                          aria-label={`Cheer ${startup.title}`}
                          aria-pressed={hasCheered}
                          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            hasCheered
                              ? 'border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-rose-300 hover:bg-rose-50/50 dark:hover:bg-rose-950/30'
                          }`}
                        >
                          <motion.span
                            animate={
                              hasCheered
                                ? { scale: [1, 1.4, 0.92, 1] }
                                : { scale: 1 }
                            }
                            transition={{ duration: 0.32 }}
                            className="inline-flex"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${hasCheered ? 'fill-current text-rose-600 dark:text-rose-400' : ''}`}
                            />
                          </motion.span>
                          <span className="font-mono tabular-nums">
                            {startup.cheersCount}
                          </span>
                        </motion.button>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setActiveStartup(startup)}
                          className="inline-flex min-h-[38px] items-center rounded-xl bg-slate-900 dark:bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-white dark:text-slate-900 hover:bg-blue-600 dark:hover:bg-sky-300 transition-colors whitespace-nowrap"
                        >
                          Details
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* Animated Startup Detail Modal */}
      <AnimatePresence>
        {activeStartup && (
          <motion.div
            key="startup-detail-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="startup-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          >
            <motion.div
              key={activeStartup.id}
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <SafeImage
                  src={activeStartup.imageUrl}
                  alt={activeStartup.title}
                  title={activeStartup.title}
                  category={activeStartup.category}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  aria-label="Close startup details"
                  onClick={() => setActiveStartup(null)}
                  className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-white shadow-md hover:bg-white dark:hover:bg-slate-900"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className={`font-semibold ${CATEGORY_THEME[activeStartup.category].label}`}>
                    {activeStartup.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeStartup.founderAgeGroup}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Stage: {activeStartup.stage}
                  </span>
                </div>

                <h2
                  id="startup-modal-title"
                  className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white"
                >
                  {activeStartup.title}
                </h2>
                <p className="mt-1 text-sm font-medium text-blue-600 dark:text-blue-400">
                  Founded by {activeStartup.founderName}
                </p>

                <p className="mt-4 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeStartup.description}
                </p>

                {activeStartup.ownerId === currentOwnerId && (
                  <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
                    <label
                      htmlFor="owner-stage-select"
                      className="text-xs font-semibold text-emerald-900 dark:text-emerald-200"
                    >
                      Update Your Startup Stage:
                    </label>
                    <select
                      id="owner-stage-select"
                      value={activeStartup.stage}
                      onChange={(e) => {
                        const nextStage = e.target.value as StartupStage;
                        onUpdateStartupStage(activeStartup, nextStage);
                        setActiveStartup({ ...activeStartup, stage: nextStage });
                      }}
                      className="min-h-[38px] rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
                    >
                      {STARTUP_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => onCheerStartup(activeStartup)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/60 dark:bg-rose-950/30 px-4 py-2 text-sm font-semibold text-rose-800 dark:text-rose-200 hover:bg-rose-100/70 dark:hover:bg-rose-900/40"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        cheeredIds.has(activeStartup.id)
                          ? 'fill-rose-600 text-rose-600'
                          : ''
                      }`}
                    />
                    Cheer Project ({activeStartup.cheersCount})
                  </motion.button>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {onMessageFounderAccount &&
                      !activeStartup.isSeeded &&
                      activeStartup.ownerId !== currentOwnerId &&
                      activeStartup.ownerId !== 'guest_founder' && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => {
                            const { ownerId, founderName, title } = activeStartup;
                            setActiveStartup(null);
                            onMessageFounderAccount(ownerId, founderName, title);
                          }}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-4 py-2.5 text-sm font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/60"
                        >
                          <MessageSquare className="w-4 h-4" />
                          Chat with {activeStartup.founderName}
                        </motion.button>
                      )}

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        const title = activeStartup.title;
                        setActiveStartup(null);
                        onOpenStartupMentorHelp(title);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-blue-500 hover:to-indigo-500"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Ask a Mentor About This Idea
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
