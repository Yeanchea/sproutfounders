import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  FileSpreadsheet,
  Download,
  HardDriveDownload,
  Check,
  X,
  CheckSquare,
} from 'lucide-react';
import type { ResourceItem } from '../types';
import {
  buildMarkdownResource,
  buildPrintableResourceHtml,
  searchAndFilterResources,
} from '../utils/founderLogic';

interface ResourcesViewProps {
  resources: ResourceItem[];
  searchQuery: string;
  offlineIds: Set<string>;
  templateDrafts: Record<string, Record<string, string>>;
  onToggleOffline: (resource: ResourceItem) => void;
  onSaveAllOffline: () => void;
  onSaveDraft: (resourceId: string, fields: Record<string, string>) => void;
  initialFilter?: 'all' | 'guide' | 'template' | 'offline';
}

export const ResourcesView: React.FC<ResourcesViewProps> = ({
  resources,
  searchQuery,
  offlineIds,
  templateDrafts,
  onToggleOffline,
  onSaveAllOffline,
  onSaveDraft,
  initialFilter = 'all',
}) => {
  const [kindFilter, setKindFilter] = useState<
    'all' | 'guide' | 'template' | 'offline'
  >(initialFilter);
  const [activeResource, setActiveResource] = useState<ResourceItem | null>(
    null,
  );
  const [localDraftFields, setLocalDraftFields] = useState<
    Record<string, string>
  >({});
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const filteredResources = searchAndFilterResources(
    resources,
    searchQuery,
    kindFilter,
    offlineIds,
  );

  const openResourceModal = (item: ResourceItem) => {
    setActiveResource(item);
    setLocalDraftFields(templateDrafts[item.id] ?? {});
  };

  const handleDownloadMarkdown = (
    item: ResourceItem,
    fields?: Record<string, string>,
  ) => {
    const markdown = buildMarkdownResource(item, fields ?? templateDrafts[item.id]);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadNotice(`Downloaded "${item.title}" (.md)`);
    window.setTimeout(() => setDownloadNotice(null), 3000);
  };

  const handleDownloadPrintableHtml = (
    item: ResourceItem,
    fields?: Record<string, string>,
  ) => {
    const html = buildPrintableResourceHtml(item, fields ?? templateDrafts[item.id]);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadNotice(`Downloaded printable "${item.title}" (.html)`);
    window.setTimeout(() => setDownloadNotice(null), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Resource Library &amp; Project Templates
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Download step-by-step business guides and interactive worksheets. Save materials offline so you can prepare your pitch anywhere—even without Wi-Fi.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={onSaveAllOffline}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:from-emerald-500 hover:to-teal-500 transition-colors whitespace-nowrap shrink-0"
        >
          <HardDriveDownload className="w-4 h-4" />
          Save All Offline ({offlineIds.size}/{resources.length})
        </motion.button>
      </div>

      <AnimatePresence>
        {downloadNotice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            role="status"
            className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-200"
          >
            {downloadNotice}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter library resources"
        className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 p-1.5 border border-slate-200/70 dark:border-slate-800"
      >
        {(
          [
            { id: 'all', label: 'All Materials' },
            { id: 'guide', label: 'Business Guides' },
            { id: 'template', label: 'Project Templates' },
            { id: 'offline', label: `Saved Offline (${offlineIds.size})` },
          ] as const
        ).map((tab) => {
          const active = kindFilter === tab.id;
          return (
            <motion.button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              whileTap={{ scale: 0.96 }}
              onClick={() => setKindFilter(tab.id)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </motion.button>
          );
        })}
      </div>

      {filteredResources.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center"
        >
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No resources in this view
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {kindFilter === 'offline'
              ? 'Save any guide or template offline to access it without internet.'
              : 'Try adjusting your search keywords or switching tabs.'}
          </p>
          <button
            type="button"
            onClick={() => setKindFilter('all')}
            className="mt-4 min-h-[40px] rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Show All Materials
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map((item, idx) => {
            const isSavedOffline = offlineIds.has(item.id);
            const isGuide = item.kind === 'guide';
            return (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: Math.min(idx * 0.04, 0.24),
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -4 }}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:shadow-md transition-shadow"
              >
                <div>
                  <div
                    aria-hidden="true"
                    className={`h-1.5 w-full bg-gradient-to-r ${
                      isGuide
                        ? 'from-sky-500 to-indigo-500'
                        : 'from-amber-400 to-orange-500'
                    }`}
                  />
                  <div className="p-5 sm:p-6 pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          isGuide
                            ? 'text-blue-700 dark:text-sky-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {isGuide ? (
                          <BookOpen className="w-4 h-4" />
                        ) : (
                          <FileSpreadsheet className="w-4 h-4" />
                        )}
                        {isGuide ? 'Business Guide' : 'Project Template'}
                      </span>
                      <span className="tabular-nums">
                        {item.category} · {item.readMinutes} min
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.summary}
                    </p>
                    <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                      Recommended: {item.ageLevel}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5 border-t border-slate-100 dark:border-slate-800 p-5 sm:p-6 pt-4">
                  <div className="flex items-center gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => openResourceModal(item)}
                      className={`flex-1 min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-colors ${
                        isGuide
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500'
                          : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500'
                      }`}
                    >
                      {item.kind === 'template' ? 'Open Worksheet' : 'Read Guide'}
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => handleDownloadMarkdown(item)}
                      aria-label={`Download ${item.title}`}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </motion.button>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onToggleOffline(item)}
                    className={`w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isSavedOffline
                        ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {isSavedOffline ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Saved for Offline Access
                      </>
                    ) : (
                      <>
                        <HardDriveDownload className="w-3.5 h-3.5" />
                        Save Offline
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Animated Guide Reader & Template Worksheet Modal */}
      <AnimatePresence>
        {activeResource && (
          <motion.div
            key="resource-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="resource-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          >
            <motion.div
              key={activeResource.id}
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-blue-600 dark:text-sky-400">
                    {activeResource.kind === 'guide'
                      ? 'Business Guide'
                      : 'Interactive Project Template'}{' '}
                    · {activeResource.category} · {activeResource.ageLevel}
                  </p>
                  <h2
                    id="resource-modal-title"
                    className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white"
                  >
                    {activeResource.title}
                  </h2>
                </div>

                <button
                  type="button"
                  aria-label="Close resource viewer"
                  onClick={() => setActiveResource(null)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeResource.summary}
              </p>

              {/* Editable Template Fields */}
              {activeResource.templateFields &&
                activeResource.templateFields.length > 0 && (
                  <div className="mt-6 space-y-4 rounded-2xl border border-amber-200/80 dark:border-slate-800 bg-amber-50/50 dark:bg-slate-950/70 p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        Fill Out Your Worksheet (Auto-saved Offline)
                      </h3>
                    </div>

                    {activeResource.templateFields.map((field) => (
                      <div key={field.label}>
                        <label
                          htmlFor={`tpl-${field.label}`}
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                        >
                          {field.label}
                        </label>
                        <input
                          id={`tpl-${field.label}`}
                          type="text"
                          value={localDraftFields[field.label] ?? ''}
                          onChange={(e) => {
                            const updated = {
                              ...localDraftFields,
                              [field.label]: e.target.value,
                            };
                            setLocalDraftFields(updated);
                            onSaveDraft(activeResource.id, updated);
                          }}
                          placeholder={field.placeholder}
                          className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}

              {/* Guide / Template Sections */}
              <div className="mt-6 space-y-5">
                {activeResource.sections.map((section) => (
                  <div
                    key={section.heading}
                    className="border-t border-slate-100 dark:border-slate-800 pt-4"
                  >
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {section.heading}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {section.body}
                    </p>
                    {section.checklist && section.checklist.length > 0 && (
                      <ul className="mt-3 space-y-2">
                        {section.checklist.map((step) => (
                          <li
                            key={step}
                            className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                          >
                            <CheckSquare className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onToggleOffline(activeResource)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 px-4 py-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/50"
                >
                  <HardDriveDownload className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  {offlineIds.has(activeResource.id)
                    ? 'Saved Offline'
                    : 'Save Offline'}
                </motion.button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() =>
                      handleDownloadPrintableHtml(activeResource, localDraftFields)
                    }
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Download className="w-4 h-4" />
                    Printable (.html)
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() =>
                      handleDownloadMarkdown(activeResource, localDraftFields)
                    }
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:from-blue-500 hover:to-indigo-500"
                  >
                    <Download className="w-4 h-4" />
                    Worksheet (.md)
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
