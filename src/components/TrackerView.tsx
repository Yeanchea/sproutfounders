import React from 'react';
import { motion } from 'motion/react';
import {
  Sprout,
  Compass,
  Wrench,
  Users,
  Megaphone,
  Trophy,
  Check,
  Lock,
} from 'lucide-react';
import type { BadgeDefinition, MilestoneItem, StartupStage } from '../types';
import {
  BLUEPRINT_CONSTRAINTS,
  STARTUP_STAGES,
  calculateFounderProgress,
} from '../utils/founderLogic';

interface TrackerViewProps {
  milestones: MilestoneItem[];
  badges: BadgeDefinition[];
  completedMilestoneIds: string[];
  earnedBadgeIds: string[];
  activeGoalNote: string;
  onToggleMilestone: (milestoneId: string) => void;
  onGoalNoteChange: (note: string) => void;
}

const BADGE_ICON_MAP: Record<BadgeDefinition['iconName'], React.ReactNode> = {
  sprout: <Sprout className="w-5 h-5" />,
  compass: <Compass className="w-5 h-5" />,
  wrench: <Wrench className="w-5 h-5" />,
  users: <Users className="w-5 h-5" />,
  megaphone: <Megaphone className="w-5 h-5" />,
  trophy: <Trophy className="w-5 h-5" />,
};

const BADGE_ACCENT_STYLES: Record<BadgeDefinition['accent'], string> = {
  cobalt:
    'bg-gradient-to-br from-sky-50 to-blue-100/80 dark:from-blue-950/70 dark:to-indigo-950/60 text-blue-800 dark:text-blue-200',
  emerald:
    'bg-gradient-to-br from-emerald-50 to-teal-100/80 dark:from-emerald-950/70 dark:to-teal-950/60 text-emerald-800 dark:text-emerald-200',
  amber:
    'bg-gradient-to-br from-amber-50 to-orange-100/80 dark:from-amber-950/70 dark:to-orange-950/60 text-amber-800 dark:text-amber-200',
  rose:
    'bg-gradient-to-br from-rose-50 to-pink-100/80 dark:from-rose-950/70 dark:to-pink-950/60 text-rose-800 dark:text-rose-200',
};

const STAGE_THEME: Record<
  StartupStage,
  { strip: string; titleAccent: string; checkBg: string }
> = {
  'Idea Spark': {
    strip: 'from-amber-400 to-orange-500',
    titleAccent: 'text-amber-700 dark:text-amber-400',
    checkBg: 'border-amber-500 bg-amber-500 text-white',
  },
  Prototype: {
    strip: 'from-sky-500 to-indigo-600',
    titleAccent: 'text-blue-700 dark:text-sky-400',
    checkBg: 'border-blue-600 bg-blue-600 text-white',
  },
  'First Customers': {
    strip: 'from-emerald-400 to-teal-500',
    titleAccent: 'text-emerald-700 dark:text-emerald-400',
    checkBg: 'border-emerald-600 bg-emerald-600 text-white',
  },
  'Pitch Ready': {
    strip: 'from-rose-500 to-violet-600',
    titleAccent: 'text-rose-700 dark:text-rose-400',
    checkBg: 'border-rose-600 bg-rose-600 text-white',
  },
};

export const TrackerView: React.FC<TrackerViewProps> = ({
  milestones,
  badges,
  completedMilestoneIds,
  earnedBadgeIds,
  activeGoalNote,
  onToggleMilestone,
  onGoalNoteChange,
}) => {
  const summary = calculateFounderProgress(completedMilestoneIds, milestones);
  const completedSet = new Set(completedMilestoneIds);
  const earnedSet = new Set(earnedBadgeIds);

  const circleRadius = 36;
  const circumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset =
    circumference - (summary.completionPercent / 100) * circumference;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Founder Progress Tracker
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Check off developmental milestones as you build your venture to earn XP, level up, and unlock founder badges across all your devices.
        </p>
      </div>

      {/* Top Grid: Level Ring & XP + Weekly Goal Note + Badges Vault */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Level & Goal Card */}
        <section
          aria-label="Founder Level Summary"
          className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-6"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-500"
          />

          <div className="flex items-center gap-5 pt-1">
            <div className="relative h-24 w-24 shrink-0">
              <svg
                className="h-24 w-24 -rotate-90"
                viewBox="0 0 88 88"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="trackerRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0ea5e9" />
                    <stop offset="50%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                </defs>
                <circle
                  cx="44"
                  cy="44"
                  r={circleRadius}
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  className="text-slate-100 dark:text-slate-800"
                />
                <motion.circle
                  cx="44"
                  cy="44"
                  r={circleRadius}
                  stroke="url(#trackerRingGrad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  initial={false}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {summary.completionPercent}%
                </span>
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Level {summary.level}
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                {summary.levelTitle}
              </h2>
              <p className="mt-1 font-mono text-sm tabular-nums text-slate-600 dark:text-slate-300">
                {summary.xp} XP · {summary.completedCount}/{summary.totalCount}{' '}
                milestones
              </p>

              <div className="mt-3">
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
                  <span>Next level progress</span>
                  <span>
                    {summary.xp}/{summary.nextLevelXp} XP
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: summary.percentToNext / 100 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-sky-500 via-emerald-500 to-amber-400"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
            <label
              htmlFor="active-goal-note"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              This Week&apos;s Founder Goal
            </label>
            <input
              id="active-goal-note"
              type="text"
              maxLength={BLUEPRINT_CONSTRAINTS.goalNoteMax}
              value={activeGoalNote}
              onChange={(e) => onGoalNoteChange(e.target.value)}
              placeholder="e.g. Interview 3 classmates about my snack pod..."
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </section>

        {/* Gamified Badges Vault */}
        <section
          aria-labelledby="badges-heading"
          className="lg:col-span-7 relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-blue-500 via-violet-500 to-rose-500"
          />
          <div className="flex items-center justify-between gap-4 pt-1">
            <h2
              id="badges-heading"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              Gamified Founder Badges
            </h2>
            <span className="font-mono text-xs font-semibold tabular-nums text-blue-600 dark:text-sky-400">
              {earnedSet.size}/{badges.length} Unlocked
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {badges.map((badge) => {
              const unlocked = earnedSet.has(badge.id);
              return (
                <motion.div
                  key={badge.id}
                  data-testid={`badge-${badge.id}`}
                  data-unlocked={unlocked ? 'true' : 'false'}
                  initial={false}
                  animate={
                    unlocked
                      ? { scale: [1, 1.03, 1], opacity: 1 }
                      : { scale: 1, opacity: 0.86 }
                  }
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex items-start gap-3.5 rounded-xl p-3.5 transition-colors ${
                    unlocked
                      ? BADGE_ACCENT_STYLES[badge.accent]
                      : 'bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      unlocked
                        ? 'bg-white/95 dark:bg-slate-900/90 shadow-xs'
                        : 'bg-slate-200/70 dark:bg-slate-800'
                    }`}
                  >
                    {unlocked ? (
                      BADGE_ICON_MAP[badge.iconName]
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold truncate">
                        {badge.title}
                      </h3>
                      <span className="text-[11px] font-semibold whitespace-nowrap">
                        {unlocked ? 'Unlocked' : 'Locked'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs opacity-90 leading-snug">
                      {unlocked ? badge.description : badge.criteriaLabel}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Stage-Grouped Developmental Milestones */}
      <section aria-labelledby="milestones-heading" className="space-y-5">
        <h2
          id="milestones-heading"
          className="font-display text-xl font-bold text-slate-900 dark:text-white"
        >
          Developmental Milestones Roadmap
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {STARTUP_STAGES.map((stage, idx) => {
            const stageItems = milestones.filter((m) => m.stage === stage);
            const stageCompleted = stageItems.filter((m) =>
              completedSet.has(m.id),
            ).length;
            const stageTheme = STAGE_THEME[stage];

            return (
              <motion.div
                key={stage}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.05 }}
                className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
              >
                <div
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${stageTheme.strip}`}
                />
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pt-1 pb-3.5">
                  <h3 className={`font-display text-base font-bold ${stageTheme.titleAccent}`}>
                    0{idx + 1}. {stage}
                  </h3>
                  <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-400">
                    {stageCompleted}/{stageItems.length}
                  </span>
                </div>

                <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                  {stageItems.map((item) => {
                    const checked = completedSet.has(item.id);
                    return (
                      <li key={item.id} className="py-3 first:pt-1 last:pb-0">
                        <motion.button
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          whileTap={{ scale: 0.985 }}
                          onClick={() => onToggleMilestone(item.id)}
                          className="w-full min-h-[48px] flex items-start gap-3.5 text-left rounded-xl p-2 -mx-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
                        >
                          <motion.span
                            aria-hidden="true"
                            animate={checked ? { scale: [1, 1.22, 1] } : { scale: 1 }}
                            transition={{ duration: 0.22 }}
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                              checked
                                ? stageTheme.checkBg
                                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950'
                            }`}
                          >
                            {checked && <Check className="w-4 h-4" />}
                          </motion.span>

                          <span className="flex-1 min-w-0">
                            <span
                              className={`block text-sm font-semibold transition-colors ${
                                checked
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {item.title}
                            </span>
                            <span className="mt-0.5 block text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                              {item.description}
                            </span>
                            <span className={`mt-1 inline-block font-mono text-[11px] font-semibold tabular-nums ${stageTheme.titleAccent}`}>
                              {item.skillArea} · +{item.xpReward} XP
                            </span>
                          </span>
                        </motion.button>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
