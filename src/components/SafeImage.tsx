import React, { useState } from 'react';
import { Lightbulb, Cpu, Leaf, Palette } from 'lucide-react';
import type { StartupCategory } from '../types';

interface SafeImageProps {
  src?: string;
  alt: string;
  title: string;
  category?: StartupCategory;
  className?: string;
}

const CATEGORY_STYLES: Record<
  StartupCategory,
  { bg: string; iconBg: string; icon: React.ReactNode }
> = {
  'Eco & Sustainability': {
    bg: 'from-emerald-100 via-teal-50 to-lime-100 dark:from-emerald-950/80 dark:via-teal-900/60 dark:to-emerald-900/50 text-emerald-800 dark:text-emerald-200',
    iconBg: 'bg-white/90 dark:bg-emerald-900/70 text-emerald-600 dark:text-emerald-300',
    icon: <Leaf className="w-8 h-8" />,
  },
  'Hardware & Tech': {
    bg: 'from-sky-100 via-blue-50 to-indigo-100 dark:from-blue-950/80 dark:via-indigo-900/60 dark:to-sky-900/50 text-blue-800 dark:text-blue-200',
    iconBg: 'bg-white/90 dark:bg-blue-900/70 text-blue-600 dark:text-blue-300',
    icon: <Cpu className="w-8 h-8" />,
  },
  'Food & Crafts': {
    bg: 'from-amber-100 via-orange-50 to-yellow-100 dark:from-amber-950/80 dark:via-orange-900/60 dark:to-amber-900/50 text-amber-800 dark:text-amber-200',
    iconBg: 'bg-white/90 dark:bg-amber-900/70 text-amber-600 dark:text-amber-300',
    icon: <Palette className="w-8 h-8" />,
  },
  'Community & EdTech': {
    bg: 'from-rose-100 via-pink-50 to-fuchsia-100 dark:from-rose-950/80 dark:via-pink-900/60 dark:to-purple-900/50 text-rose-800 dark:text-rose-200',
    iconBg: 'bg-white/90 dark:bg-rose-900/70 text-rose-600 dark:text-rose-300',
    icon: <Lightbulb className="w-8 h-8" />,
  },
};

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  title,
  category = 'Community & EdTech',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  const resolvedSrc = src?.startsWith('/src/assets/') ? `.${src}` : src;

  if (!resolvedSrc || failed) {
    const theme = CATEGORY_STYLES[category];
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden flex flex-col items-center justify-center gap-2.5 bg-gradient-to-br ${theme.bg} p-4 text-center ${className}`}
      >
        <div className={`rounded-2xl p-3.5 shadow-sm transition-transform duration-200 ${theme.iconBg}`}>
          {theme.icon}
        </div>
        <span className="font-display text-sm font-bold line-clamp-1 px-3">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
