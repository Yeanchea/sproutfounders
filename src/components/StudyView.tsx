import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  Search,
  Sparkles,
} from 'lucide-react';
import type { StudyChapter, StudyChapterAccent, StudyLesson } from '../types';
import {
  calculateStudyProgress,
  extractStudyGlossary,
  searchStudyCurriculum,
} from '../utils/founderLogic';

interface StudyViewProps {
  chapters: StudyChapter[];
  completedLessonIds: string[];
  searchQuery: string;
  onToggleLessonComplete: (lessonId: string) => void;
}

type StudySubView = 'chapters' | 'glossary';

const CHAPTER_THEME: Record<
  StudyChapterAccent,
  {
    strip: string;
    label: string;
    activeCard: string;
    softSurface: string;
    buttonBg: string;
  }
> = {
  amber: {
    strip: 'from-amber-400 to-orange-500',
    label: 'text-amber-700 dark:text-amber-400',
    activeCard: 'border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30',
    softSurface: 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200 dark:border-amber-800/70',
    buttonBg: 'bg-amber-600 hover:bg-amber-500 text-white',
  },
  cobalt: {
    strip: 'from-sky-500 to-indigo-600',
    label: 'text-blue-700 dark:text-sky-400',
    activeCard: 'border-blue-300 dark:border-blue-700 bg-sky-50/70 dark:bg-blue-950/35',
    softSurface: 'bg-sky-50/70 dark:bg-sky-950/25 border-sky-200 dark:border-sky-800/70',
    buttonBg: 'bg-blue-600 hover:bg-blue-500 text-white',
  },
  emerald: {
    strip: 'from-emerald-400 to-teal-500',
    label: 'text-emerald-700 dark:text-emerald-400',
    activeCard: 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30',
    softSurface: 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/70',
    buttonBg: 'bg-emerald-600 hover:bg-emerald-500 text-white',
  },
  violet: {
    strip: 'from-violet-500 to-indigo-500',
    label: 'text-violet-700 dark:text-violet-400',
    activeCard: 'border-violet-300 dark:border-violet-700 bg-violet-50/70 dark:bg-violet-950/30',
    softSurface: 'bg-violet-50/70 dark:bg-violet-950/25 border-violet-200 dark:border-violet-800/70',
    buttonBg: 'bg-violet-600 hover:bg-violet-500 text-white',
  },
  rose: {
    strip: 'from-rose-500 to-pink-500',
    label: 'text-rose-700 dark:text-rose-400',
    activeCard: 'border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/30',
    softSurface: 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200 dark:border-rose-800/70',
    buttonBg: 'bg-rose-600 hover:bg-rose-500 text-white',
  },
};

export const StudyView: React.FC<StudyViewProps> = ({
  chapters,
  completedLessonIds,
  searchQuery,
  onToggleLessonComplete,
}) => {
  const [subView, setSubView] = useState<StudySubView>('chapters');
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [glossaryChapterFilter, setGlossaryChapterFilter] = useState<string>('all');

  const filteredChapters = useMemo(
    () => searchStudyCurriculum(chapters, searchQuery),
    [chapters, searchQuery],
  );

  const flatLessons = useMemo(
    () =>
      filteredChapters.flatMap((chapter) =>
        chapter.lessons.map((lesson) => ({ chapter, lesson })),
      ),
    [filteredChapters],
  );

  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    chapters[0]?.id ?? '',
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    chapters[0]?.lessons[0]?.id ?? '',
  );
  const [expandedChapterIds, setExpandedChapterIds] = useState<Set<string>>(
    () => new Set(chapters[0] ? [chapters[0].id] : []),
  );

  // Selected quiz answer index per lessonId
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  // Keep selected lesson synced when global search filters chapters
  useEffect(() => {
    if (flatLessons.length === 0) return;
    const stillVisible = flatLessons.some(
      (entry) => entry.lesson.id === selectedLessonId,
    );
    if (!stillVisible) {
      setSelectedChapterId(flatLessons[0].chapter.id);
      setSelectedLessonId(flatLessons[0].lesson.id);
      setExpandedChapterIds(new Set([flatLessons[0].chapter.id]));
    }
  }, [flatLessons, selectedLessonId]);

  const activeEntry =
    flatLessons.find((entry) => entry.lesson.id === selectedLessonId) ??
    flatLessons[0] ??
    null;

  const activeIndex = activeEntry
    ? flatLessons.findIndex((e) => e.lesson.id === activeEntry.lesson.id)
    : -1;
  const prevEntry = activeIndex > 0 ? flatLessons[activeIndex - 1] : null;
  const nextEntry =
    activeIndex >= 0 && activeIndex < flatLessons.length - 1
      ? flatLessons[activeIndex + 1]
      : null;

  const completedSet = useMemo(
    () => new Set(completedLessonIds),
    [completedLessonIds],
  );
  const studyProgress = useMemo(
    () => calculateStudyProgress(completedLessonIds, chapters),
    [completedLessonIds, chapters],
  );

  const allGlossaryEntries = useMemo(
    () =>
      extractStudyGlossary(chapters, glossaryQuery || searchQuery).filter(
        (item) =>
          glossaryChapterFilter === 'all' ||
          item.chapterId === glossaryChapterFilter,
      ),
    [chapters, glossaryQuery, searchQuery, glossaryChapterFilter],
  );

  const selectLesson = (chapter: StudyChapter, lesson: StudyLesson) => {
    setSelectedChapterId(chapter.id);
    setSelectedLessonId(lesson.id);
    setExpandedChapterIds((prev) => new Set([...prev, chapter.id]));
  };

  const toggleChapterExpand = (chapterId: string) => {
    setExpandedChapterIds((prev) => {
      const next = new Set(prev);
      if (next.has(chapterId)) next.delete(chapterId);
      else next.add(chapterId);
      return next;
    });
  };

  const handleOpenLessonFromGlossary = (chapterId: string, lessonId: string) => {
    setSelectedChapterId(chapterId);
    setSelectedLessonId(lessonId);
    setExpandedChapterIds((prev) => new Set([...prev, chapterId]));
    setSubView('chapters');
  };

  return (
    <div className="space-y-6">
      {/* Header + Sub-View Switcher */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Founder Study Academy
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Explore {chapters.length} guided entrepreneurship chapters filled with bite-sized lessons, clear kid-friendly definitions, real startup examples, and quick concept checks.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Study workspace mode"
          className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 self-start gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'chapters'}
            onClick={() => setSubView('chapters')}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subView === 'chapters'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Chapters &amp; Lessons ({studyProgress.totalLessons})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'glossary'}
            onClick={() => setSubView('glossary')}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subView === 'glossary'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Definitions Glossary ({extractStudyGlossary(chapters, '').length})
          </button>
        </div>
      </div>

      {/* Study Mastery Strip */}
      <section
        aria-label="Study Progress Summary"
        className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-400 via-violet-500 to-emerald-500"
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pt-1">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Curriculum Mastery ·{' '}
                <span className="font-mono tabular-nums text-violet-700 dark:text-violet-300">
                  {studyProgress.completedCount}/{studyProgress.totalLessons}
                </span>{' '}
                lessons finished
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span className="font-mono tabular-nums font-semibold">
                  {studyProgress.completedChaptersCount}/{studyProgress.totalChapters}
                </span>{' '}
                chapters completed · Saved automatically offline and across synced devices
              </p>
            </div>
          </div>

          <div className="w-full sm:w-64 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
              <span>Overall Progress</span>
              <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                {studyProgress.percent}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 via-indigo-500 to-emerald-500"
                initial={false}
                animate={{ width: `${studyProgress.percent}%` }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        </div>
      </section>

      {subView === 'chapters' ? (
        filteredChapters.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
            <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
              No chapters or lessons matched &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Try searching for a concept like &ldquo;profit&rdquo;, &ldquo;prototype&rdquo;, &ldquo;customer&rdquo;, or &ldquo;pitch&rdquo;.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Zone: Chapters & Lesson Selector */}
            <aside
              aria-label="Study Chapters and Lessons"
              className="lg:col-span-4 space-y-3"
            >
              {filteredChapters.map((chapter) => {
                const theme = CHAPTER_THEME[chapter.accent];
                const isExpanded =
                  expandedChapterIds.has(chapter.id) ||
                  searchQuery.trim().length > 0;
                const chapterDoneCount = chapter.lessons.filter((l) =>
                  completedSet.has(l.id),
                ).length;
                const isChapterComplete =
                  chapter.lessons.length > 0 &&
                  chapterDoneCount === chapter.lessons.length;

                return (
                  <div
                    key={chapter.id}
                    className={`relative overflow-hidden rounded-2xl border transition-colors ${
                      selectedChapterId === chapter.id
                        ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`h-1 w-full bg-gradient-to-r ${theme.strip}`}
                    />
                    <button
                      type="button"
                      onClick={() => toggleChapterExpand(chapter.id)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-start justify-between gap-3 p-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className={`font-semibold ${theme.label}`}>
                            Chapter {chapter.chapterNumber}
                          </span>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                            ·
                          </span>
                          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {chapterDoneCount}/{chapter.lessons.length} done
                          </span>
                          {isChapterComplete && (
                            <>
                              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                                ·
                              </span>
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Mastered
                              </span>
                            </>
                          )}
                        </div>
                        <h2 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white leading-snug">
                          {chapter.title}
                        </h2>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {chapter.subtitle}
                        </p>
                      </div>
                      <span className="mt-1 shrink-0 text-slate-400">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                          className="border-t border-slate-100 dark:border-slate-800 p-2 space-y-1"
                        >
                          {chapter.lessons.map((lesson) => {
                            const isSelected =
                              activeEntry?.lesson.id === lesson.id;
                            const isDone = completedSet.has(lesson.id);

                            return (
                              <button
                                key={lesson.id}
                                type="button"
                                onClick={() => selectLesson(chapter, lesson)}
                                aria-current={isSelected ? 'true' : undefined}
                                className={`flex w-full items-start justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                                  isSelected
                                    ? theme.activeCard
                                    : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                                    <span className="font-mono font-semibold tabular-nums">
                                      Lesson {lesson.lessonNumber}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{lesson.coreDefinition.term}</span>
                                  </div>
                                  <p className="mt-0.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                                    {lesson.title}
                                  </p>
                                </div>
                                <span
                                  className={`mt-0.5 inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold ${
                                    isDone
                                      ? 'text-emerald-700 dark:text-emerald-400'
                                      : 'text-slate-400 dark:text-slate-500'
                                  }`}
                                >
                                  {isDone ? (
                                    <>
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      Done
                                    </>
                                  ) : (
                                    <span>{lesson.readMinutes}m</span>
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </aside>

            {/* Right Zone: Active Lesson Reader */}
            <section
              aria-label="Lesson Details and Definitions"
              className="lg:col-span-8"
            >
              {activeEntry && (
                <AnimatePresence mode="wait">
                  <motion.article
                    key={activeEntry.lesson.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                  >
                    <div
                      aria-hidden="true"
                      className={`h-1.5 w-full bg-gradient-to-r ${
                        CHAPTER_THEME[activeEntry.chapter.accent].strip
                      }`}
                    />

                    <div className="p-6 sm:p-8 space-y-7">
                      {/* Lesson Header */}
                      <header className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`font-semibold ${
                              CHAPTER_THEME[activeEntry.chapter.accent].label
                            }`}
                          >
                            Chapter {activeEntry.chapter.chapterNumber}:{' '}
                            {activeEntry.chapter.title}
                          </span>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                            ·
                          </span>
                          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            Lesson {activeEntry.lesson.lessonNumber}
                          </span>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                            ·
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {activeEntry.lesson.readMinutes} min read
                          </span>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                            ·
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {activeEntry.lesson.ageLevel}
                          </span>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                              {activeEntry.lesson.title}
                            </h2>
                            <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                              {activeEntry.lesson.summary}
                            </p>
                          </div>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() =>
                              onToggleLessonComplete(activeEntry.lesson.id)
                            }
                            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              completedSet.has(activeEntry.lesson.id)
                                ? 'border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                                : CHAPTER_THEME[activeEntry.chapter.accent]
                                    .buttonBg
                            }`}
                          >
                            {completedSet.has(activeEntry.lesson.id) ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                Lesson Completed
                              </>
                            ) : (
                              <>
                                <Check className="w-4 h-4" />
                                Mark Lesson Complete
                              </>
                            )}
                          </motion.button>
                        </div>
                      </header>

                      {/* Core Definition Spotlight */}
                      <section
                        aria-label="Core Definition"
                        className={`rounded-2xl border p-5 sm:p-6 ${
                          CHAPTER_THEME[activeEntry.chapter.accent].softSurface
                        }`}
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                          <BookOpenCheck className="w-4 h-4" />
                          <span>Core Definition</span>
                        </div>
                        <h3 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
                          {activeEntry.lesson.coreDefinition.term}
                        </h3>
                        <p className="mt-1.5 text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                          {activeEntry.lesson.coreDefinition.meaning}
                        </p>
                        <div className="mt-4 rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            Kid Example:{' '}
                          </span>
                          {activeEntry.lesson.coreDefinition.kidExample}
                        </div>
                      </section>

                      {/* Key Terms & Mini Definitions */}
                      <section aria-label="Key Definitions in This Lesson" className="space-y-3">
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Key Definitions to Know
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {activeEntry.lesson.keyTerms.map((item) => (
                            <div
                              key={item.term}
                              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4"
                            >
                              <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                                {item.term}
                              </p>
                              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                {item.explanation}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* Detailed Lesson Breakdown */}
                      <section aria-label="Lesson Details" className="space-y-4">
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Lesson Details &amp; Real Action Steps
                        </h3>
                        <div className="space-y-4">
                          {activeEntry.lesson.details.map((detail, index) => (
                            <div
                              key={detail.heading}
                              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-5 space-y-3"
                            >
                              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                                <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500 mr-2">
                                  0{index + 1}.
                                </span>
                                {detail.heading}
                              </h4>
                              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                {detail.explanation}
                              </p>
                              <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 px-3.5 py-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 border border-slate-100 dark:border-slate-800">
                                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-semibold text-slate-900 dark:text-white">
                                    Try This Today:{' '}
                                  </span>
                                  {detail.actionStep}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* Kid Founder Case Study */}
                      <section
                        aria-label="Real Kid Venture Story"
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5"
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-sky-400">
                          <Compass className="w-4 h-4" />
                          <span>
                            Young Founder Spotlight ·{' '}
                            {activeEntry.lesson.kidScenario.ventureName}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {activeEntry.lesson.kidScenario.story}
                        </p>
                      </section>

                      {/* Quick Concept Check */}
                      <section
                        aria-label="Quick Concept Check"
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-5 space-y-3"
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold text-violet-700 dark:text-violet-400">
                          <HelpCircle className="w-4 h-4" />
                          <span>Quick Check</span>
                        </div>
                        <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {activeEntry.lesson.quickCheck.question}
                        </p>

                        <div className="space-y-2">
                          {activeEntry.lesson.quickCheck.options.map(
                            (option, optionIdx) => {
                              const selectedIdx =
                                quizAnswers[activeEntry.lesson.id];
                              const isPicked = selectedIdx === optionIdx;
                              const isCorrectOption =
                                optionIdx ===
                                activeEntry.lesson.quickCheck.correctIndex;
                              const hasAnswered = selectedIdx !== undefined;

                              let optionClass =
                                'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-violet-400';
                              if (hasAnswered && isPicked && isCorrectOption) {
                                optionClass =
                                  'border-emerald-400 dark:border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100';
                              } else if (
                                hasAnswered &&
                                isPicked &&
                                !isCorrectOption
                              ) {
                                optionClass =
                                  'border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-100';
                              } else if (hasAnswered && isCorrectOption) {
                                optionClass =
                                  'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20 text-slate-900 dark:text-slate-100';
                              }

                              return (
                                <button
                                  key={option}
                                  type="button"
                                  onClick={() =>
                                    setQuizAnswers((prev) => ({
                                      ...prev,
                                      [activeEntry.lesson.id]: optionIdx,
                                    }))
                                  }
                                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-xs sm:text-sm font-medium transition-colors ${optionClass}`}
                                >
                                  <span>{option}</span>
                                  {hasAnswered && isPicked && (
                                    <span className="shrink-0 font-semibold">
                                      {isCorrectOption ? 'Correct!' : 'Try again'}
                                    </span>
                                  )}
                                </button>
                              );
                            },
                          )}
                        </div>

                        {quizAnswers[activeEntry.lesson.id] !== undefined && (
                          <div
                            role="status"
                            className={`rounded-xl border px-4 py-3 text-xs sm:text-sm ${
                              quizAnswers[activeEntry.lesson.id] ===
                              activeEntry.lesson.quickCheck.correctIndex
                                ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
                                : 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-100'
                            }`}
                          >
                            <span className="font-semibold">
                              {quizAnswers[activeEntry.lesson.id] ===
                              activeEntry.lesson.quickCheck.correctIndex
                                ? 'Nice thinking! '
                                : 'Good clue: '}
                            </span>
                            {activeEntry.lesson.quickCheck.explanation}
                          </div>
                        )}
                      </section>

                      {/* Footer Lesson Stepper */}
                      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-5">
                        <button
                          type="button"
                          disabled={!prevEntry}
                          onClick={() =>
                            prevEntry &&
                            selectLesson(prevEntry.chapter, prevEntry.lesson)
                          }
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          Previous Lesson
                        </button>

                        <button
                          type="button"
                          disabled={!nextEntry}
                          onClick={() =>
                            nextEntry &&
                            selectLesson(nextEntry.chapter, nextEntry.lesson)
                          }
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 px-4 py-2 text-xs sm:text-sm font-semibold text-white dark:text-slate-900 hover:bg-violet-600 dark:hover:bg-violet-300 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
                        >
                          Next Lesson
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </footer>
                    </div>
                  </motion.article>
                </AnimatePresence>
              )}
            </section>
          </div>
        )
      ) : (
        /* Definitions Glossary View */
        <section aria-label="Entrepreneurship Definitions Glossary" className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="relative flex-1 max-w-md">
              <label htmlFor="study-glossary-search" className="sr-only">
                Filter entrepreneurship definitions
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500"
              />
              <input
                id="study-glossary-search"
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Search definitions (e.g. Profit, Prototype, Pitch)..."
                className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => setGlossaryChapterFilter('all')}
                className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  glossaryChapterFilter === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                All Chapters
              </button>
              {chapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setGlossaryChapterFilter(ch.id)}
                  className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    glossaryChapterFilter === ch.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Ch. {ch.chapterNumber}
                </button>
              ))}
            </div>
          </div>

          {allGlossaryEntries.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
              <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                No definitions matched your filter
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Clear the search or select All Chapters to browse all terms.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allGlossaryEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                        Chapter {entry.chapterNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        Lesson {entry.lessonNumber}
                      </span>
                      {entry.isCore && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                            <Sparkles className="w-3 h-3" />
                            Core Term
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {entry.term}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {entry.definition}
                    </p>
                    {entry.example && (
                      <p className="mt-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 p-3 text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          Example:{' '}
                        </span>
                        {entry.example}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleOpenLessonFromGlossary(
                        entry.chapterId,
                        entry.lessonId,
                      )
                    }
                    className="inline-flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                  >
                    <span className="truncate">Open: {entry.lessonTitle}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
