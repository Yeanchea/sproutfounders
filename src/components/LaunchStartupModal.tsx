import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import type {
  FounderAgeGroup,
  StartupCategory,
  StartupStage,
} from '../types';
import {
  BLUEPRINT_CONSTRAINTS,
  FOUNDER_AGE_GROUPS,
  STARTUP_CATEGORIES,
  STARTUP_STAGES,
  validateStartupPayload,
} from '../utils/founderLogic';

interface LaunchStartupModalProps {
  defaultFounderName: string;
  onClose: () => void;
  onSubmit: (input: {
    founderName: string;
    founderAgeGroup: FounderAgeGroup;
    title: string;
    tagline: string;
    description: string;
    category: StartupCategory;
    stage: StartupStage;
  }) => Promise<void>;
}

export const LaunchStartupModal: React.FC<LaunchStartupModalProps> = ({
  defaultFounderName,
  onClose,
  onSubmit,
}) => {
  const [founderName, setFounderName] = useState(defaultFounderName);
  const [founderAgeGroup, setFounderAgeGroup] =
    useState<FounderAgeGroup>('Ages 11-13');
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<StartupCategory>(
    'Eco & Sustainability',
  );
  const [stage, setStage] = useState<StartupStage>('Idea Spark');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateStartupPayload({
      founderName,
      founderAgeGroup,
      title,
      tagline,
      description,
      category,
      stage,
    });
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        founderName: founderName.trim(),
        founderAgeGroup,
        title: title.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        category,
        stage,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save startup project.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="launch-startup-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-2xl"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 rounded-t-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-amber-400"
        />
        <div className="flex items-start justify-between gap-4 pt-1">
          <div>
            <h2
              id="launch-startup-heading"
              className="font-display text-2xl font-bold text-slate-900 dark:text-white"
            >
              Launch Your Startup
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Share your idea or prototype with young founders and mentors.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close launch modal"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="launch-founder-name"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Founder First Name / Nickname
              </label>
              <input
                id="launch-founder-name"
                type="text"
                required
                maxLength={BLUEPRINT_CONSTRAINTS.founderNameMax}
                value={founderName}
                onChange={(e) => setFounderName(e.target.value)}
                placeholder="e.g. Maya C."
                className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="launch-age-group"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Age Group
              </label>
              <select
                id="launch-age-group"
                value={founderAgeGroup}
                onChange={(e) =>
                  setFounderAgeGroup(e.target.value as FounderAgeGroup)
                }
                className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
              >
                {FOUNDER_AGE_GROUPS.map((age) => (
                  <option key={age} value={age}>
                    {age}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="launch-startup-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              Startup Name
            </label>
            <input
              id="launch-startup-title"
              type="text"
              required
              maxLength={BLUEPRINT_CONSTRAINTS.startupTitleMax}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Solar Pencil Case"
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="launch-startup-tagline"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              One-Line Pitch
            </label>
            <input
              id="launch-startup-tagline"
              type="text"
              required
              maxLength={BLUEPRINT_CONSTRAINTS.startupTaglineMax}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. Recycled fabric case with a built-in mini calculator powered by light."
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="launch-category"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Category
              </label>
              <select
                id="launch-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as StartupCategory)
                }
                className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
              >
                {STARTUP_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="launch-stage"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Current Stage
              </label>
              <select
                id="launch-stage"
                value={stage}
                onChange={(e) => setStage(e.target.value as StartupStage)}
                className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
              >
                {STARTUP_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="launch-description"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              How It Works &amp; Who It Helps
            </label>
            <textarea
              id="launch-description"
              rows={4}
              required
              maxLength={BLUEPRINT_CONSTRAINTS.startupDescriptionMax}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell the community what problem you noticed, what materials you used, and what you are testing next..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.96 }}
              disabled={submitting}
              className="min-h-[42px] rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-2 text-sm font-semibold text-white hover:from-blue-500 hover:to-violet-500 disabled:opacity-60"
            >
              {submitting ? 'Publishing...' : 'Publish to Showcase'}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};
