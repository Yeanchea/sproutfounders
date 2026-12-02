import type {
  AccountChat,
  CommunityAccount,
  ForumPost,
  ForumTopic,
  FounderAgeGroup,
  MilestoneItem,
  ResourceItem,
  StartupCategory,
  StartupProject,
  StartupStage,
  StudyChapter,
  StudyLesson,
} from '../types';

export const STARTUP_CATEGORIES: StartupCategory[] = [
  'Eco & Sustainability',
  'Hardware & Tech',
  'Food & Crafts',
  'Community & EdTech',
];

export const STARTUP_STAGES: StartupStage[] = [
  'Idea Spark',
  'Prototype',
  'First Customers',
  'Pitch Ready',
];

export const FOUNDER_AGE_GROUPS: FounderAgeGroup[] = [
  'Ages 8-10',
  'Ages 11-13',
  'Ages 14-17',
];

export const FORUM_TOPICS: ForumTopic[] = [
  'Pricing & Money',
  'Building Prototypes',
  'Pitching',
  'Marketing & Customers',
];

export const BLUEPRINT_CONSTRAINTS = {
  startupTitleMin: 3,
  startupTitleMax: 80,
  startupTaglineMin: 6,
  startupTaglineMax: 140,
  startupDescriptionMin: 10,
  startupDescriptionMax: 1200,
  founderNameMin: 2,
  founderNameMax: 60,
  forumTitleMin: 5,
  forumTitleMax: 120,
  forumBodyMin: 10,
  forumBodyMax: 1500,
  messageBodyMin: 1,
  messageBodyMax: 1000,
  goalNoteMax: 300,
} as const;

export interface FounderProgressSummary {
  xp: number;
  level: number;
  levelTitle: string;
  currentLevelFloorXp: number;
  nextLevelXp: number;
  percentToNext: number;
  completedCount: number;
  totalCount: number;
  completionPercent: number;
}

const LEVEL_THRESHOLDS: { level: number; minXp: number; title: string }[] = [
  {level: 1, minXp: 0, title: 'Curious Explorer'},
  {level: 2, minXp: 150, title: 'Idea Builder'},
  {level: 3, minXp: 350, title: 'Prototype Maker'},
  {level: 4, minXp: 600, title: 'Market Pioneer'},
  {level: 5, minXp: 900, title: 'Pitch Captain'},
];

export function calculateFounderProgress(
  completedMilestoneIds: string[],
  milestones: MilestoneItem[],
): FounderProgressSummary {
  const completedSet = new Set(completedMilestoneIds);
  const completedMilestones = milestones.filter((m) => completedSet.has(m.id));
  const xp = completedMilestones.reduce((sum, m) => sum + m.xpReward, 0);

  let current = LEVEL_THRESHOLDS[0];
  let next: { level: number; minXp: number; title: string } | null =
    LEVEL_THRESHOLDS[1];

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i].minXp) {
      current = LEVEL_THRESHOLDS[i];
      next = LEVEL_THRESHOLDS[i + 1] ?? null;
    }
  }

  const nextLevelXp = next ? next.minXp : current.minXp + 300;
  const span = Math.max(1, nextLevelXp - current.minXp);
  const percentToNext = next
    ? Math.min(100, Math.round(((xp - current.minXp) / span) * 100))
    : 100;

  const totalCount = milestones.length;
  const completedCount = completedMilestones.length;
  const completionPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return {
    xp,
    level: current.level,
    levelTitle: current.title,
    currentLevelFloorXp: current.minXp,
    nextLevelXp,
    percentToNext,
    completedCount,
    totalCount,
    completionPercent,
  };
}

export function computeUnlockedBadges(params: {
  completedMilestoneIds: string[];
  milestones: MilestoneItem[];
  startupsLaunchedCount: number;
  forumPostsCount: number;
  offlineGuidesCount: number;
}): string[] {
  const {
    completedMilestoneIds,
    milestones,
    startupsLaunchedCount,
    forumPostsCount,
    offlineGuidesCount,
  } = params;

  const completedSet = new Set(completedMilestoneIds);
  const unlocked: string[] = [];

  if (completedSet.size >= 1) {
    unlocked.push('badge_first_spark');
  }

  const prototypeMilestones = milestones.filter((m) => m.stage === 'Prototype');
  if (
    prototypeMilestones.length > 0 &&
    prototypeMilestones.every((m) => completedSet.has(m.id))
  ) {
    unlocked.push('badge_prototype_maker');
  }

  const customerMilestones = milestones.filter(
    (m) => m.stage === 'First Customers',
  );
  if (
    customerMilestones.length > 0 &&
    customerMilestones.some((m) => completedSet.has(m.id))
  ) {
    unlocked.push('badge_customer_listener');
  }

  if (startupsLaunchedCount >= 1) {
    unlocked.push('badge_showcase_founder');
  }

  if (forumPostsCount >= 1 || offlineGuidesCount >= 2) {
    unlocked.push('badge_resource_scholar');
  }

  const progress = calculateFounderProgress(completedMilestoneIds, milestones);
  if (progress.completionPercent >= 75) {
    unlocked.push('badge_pitch_champion');
  }

  return unlocked;
}

function scoreTextMatch(haystack: string, tokens: string[]): number {
  const lower = haystack.toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (lower.startsWith(token)) score += 3;
    else if (lower.includes(token)) score += 1;
  }
  return score;
}

export function tokenizeQuery(query: string): string[] {
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 0);
}

export function searchAndFilterStartups(
  startups: StartupProject[],
  query: string,
  category: StartupCategory | 'All',
  stage: StartupStage | 'All',
): StartupProject[] {
  const tokens = tokenizeQuery(query);
  return startups
    .filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (stage !== 'All' && item.stage !== stage) return false;
      if (tokens.length === 0) return true;
      const combined = `${item.title} ${item.tagline} ${item.description} ${item.founderName} ${item.category} ${item.stage}`.toLowerCase();
      return tokens.every((t) => combined.includes(t));
    })
    .sort((a, b) => {
      if (tokens.length === 0) return b.cheersCount - a.cheersCount;
      const scoreA =
        scoreTextMatch(a.title, tokens) * 3 +
        scoreTextMatch(a.tagline, tokens) * 2 +
        scoreTextMatch(a.description, tokens);
      const scoreB =
        scoreTextMatch(b.title, tokens) * 3 +
        scoreTextMatch(b.tagline, tokens) * 2 +
        scoreTextMatch(b.description, tokens);
      return scoreB - scoreA || b.cheersCount - a.cheersCount;
    });
}

export function searchAndFilterResources(
  resources: ResourceItem[],
  query: string,
  kind: 'all' | 'guide' | 'template' | 'offline',
  offlineIds: Set<string>,
): ResourceItem[] {
  const tokens = tokenizeQuery(query);
  return resources
    .filter((item) => {
      if (kind === 'guide' && item.kind !== 'guide') return false;
      if (kind === 'template' && item.kind !== 'template') return false;
      if (kind === 'offline' && !offlineIds.has(item.id)) return false;
      if (tokens.length === 0) return true;
      const sectionText = item.sections
        .map((s) => `${s.heading} ${s.body} ${(s.checklist ?? []).join(' ')}`)
        .join(' ');
      const combined = `${item.title} ${item.summary} ${item.category} ${item.ageLevel} ${sectionText}`.toLowerCase();
      return tokens.every((t) => combined.includes(t));
    })
    .sort((a, b) => {
      if (tokens.length === 0) return 0;
      const scoreA =
        scoreTextMatch(a.title, tokens) * 3 + scoreTextMatch(a.summary, tokens);
      const scoreB =
        scoreTextMatch(b.title, tokens) * 3 + scoreTextMatch(b.summary, tokens);
      return scoreB - scoreA;
    });
}

export function searchAndFilterForum(
  posts: ForumPost[],
  query: string,
  topic: ForumTopic | 'All',
): ForumPost[] {
  const tokens = tokenizeQuery(query);
  return posts.filter((post) => {
    if (topic !== 'All' && post.topic !== topic) return false;
    if (tokens.length === 0) return true;
    const replyText = (post.replies ?? []).map((r) => r.body).join(' ');
    const combined = `${post.title} ${post.body} ${post.authorName} ${post.topic} ${replyText}`.toLowerCase();
    return tokens.every((t) => combined.includes(t));
  });
}

export function buildMarkdownResource(
  resource: ResourceItem,
  filledFields?: Record<string, string>,
): string {
  const lines: string[] = [
    `# ${resource.title}`,
    ``,
    `**Type:** ${resource.kind === 'guide' ? 'Business Guide' : 'Project Template'} · **Category:** ${resource.category} · **Recommended:** ${resource.ageLevel}`,
    ``,
    resource.summary,
    ``,
  ];

  if (resource.templateFields && resource.templateFields.length > 0) {
    lines.push(`## Your Project Worksheet`);
    lines.push(``);
    for (const field of resource.templateFields) {
      const value = filledFields?.[field.label]?.trim() || `[${field.placeholder}]`;
      lines.push(`- **${field.label}:** ${value}`);
    }
    lines.push(``);
  }

  for (const section of resource.sections) {
    lines.push(`## ${section.heading}`);
    lines.push(``);
    lines.push(section.body);
    lines.push(``);
    if (section.checklist && section.checklist.length > 0) {
      for (const step of section.checklist) {
        lines.push(`- [ ] ${step}`);
      }
      lines.push(``);
    }
  }

  lines.push(`---`);
  lines.push(`Exported from SproutFounders Offline Studio`);
  return lines.join('\n');
}

export function validateStartupPayload(input: {
  title: string;
  tagline: string;
  description: string;
  founderName: string;
  category: string;
  stage: string;
  founderAgeGroup: string;
}): string | null {
  const title = input.title.trim();
  const tagline = input.tagline.trim();
  const description = input.description.trim();
  const founderName = input.founderName.trim();

  if (
    founderName.length < BLUEPRINT_CONSTRAINTS.founderNameMin ||
    founderName.length > BLUEPRINT_CONSTRAINTS.founderNameMax
  ) {
    return `Founder name must be between ${BLUEPRINT_CONSTRAINTS.founderNameMin} and ${BLUEPRINT_CONSTRAINTS.founderNameMax} characters.`;
  }
  if (
    title.length < BLUEPRINT_CONSTRAINTS.startupTitleMin ||
    title.length > BLUEPRINT_CONSTRAINTS.startupTitleMax
  ) {
    return `Startup title must be between ${BLUEPRINT_CONSTRAINTS.startupTitleMin} and ${BLUEPRINT_CONSTRAINTS.startupTitleMax} characters.`;
  }
  if (
    tagline.length < BLUEPRINT_CONSTRAINTS.startupTaglineMin ||
    tagline.length > BLUEPRINT_CONSTRAINTS.startupTaglineMax
  ) {
    return `Tagline must be between ${BLUEPRINT_CONSTRAINTS.startupTaglineMin} and ${BLUEPRINT_CONSTRAINTS.startupTaglineMax} characters.`;
  }
  if (
    description.length < BLUEPRINT_CONSTRAINTS.startupDescriptionMin ||
    description.length > BLUEPRINT_CONSTRAINTS.startupDescriptionMax
  ) {
    return `Description must be between ${BLUEPRINT_CONSTRAINTS.startupDescriptionMin} and ${BLUEPRINT_CONSTRAINTS.startupDescriptionMax} characters.`;
  }
  if (!STARTUP_CATEGORIES.includes(input.category as StartupCategory)) {
    return 'Please select a valid category.';
  }
  if (!STARTUP_STAGES.includes(input.stage as StartupStage)) {
    return 'Please select a valid startup stage.';
  }
  if (!FOUNDER_AGE_GROUPS.includes(input.founderAgeGroup as FounderAgeGroup)) {
    return 'Please select a valid age group.';
  }
  return null;
}

export function validateForumPostPayload(input: {
  title: string;
  body: string;
  topic: string;
}): string | null {
  const title = input.title.trim();
  const body = input.body.trim();
  if (
    title.length < BLUEPRINT_CONSTRAINTS.forumTitleMin ||
    title.length > BLUEPRINT_CONSTRAINTS.forumTitleMax
  ) {
    return `Question title must be between ${BLUEPRINT_CONSTRAINTS.forumTitleMin} and ${BLUEPRINT_CONSTRAINTS.forumTitleMax} characters.`;
  }
  if (
    body.length < BLUEPRINT_CONSTRAINTS.forumBodyMin ||
    body.length > BLUEPRINT_CONSTRAINTS.forumBodyMax
  ) {
    return `Question details must be between ${BLUEPRINT_CONSTRAINTS.forumBodyMin} and ${BLUEPRINT_CONSTRAINTS.forumBodyMax} characters.`;
  }
  if (!FORUM_TOPICS.includes(input.topic as ForumTopic)) {
    return 'Please choose a valid forum topic.';
  }
  return null;
}

export function validateMessagePayload(body: string): string | null {
  const trimmed = body.trim();
  if (
    trimmed.length < BLUEPRINT_CONSTRAINTS.messageBodyMin ||
    trimmed.length > BLUEPRINT_CONSTRAINTS.messageBodyMax
  ) {
    return `Message must be between ${BLUEPRINT_CONSTRAINTS.messageBodyMin} and ${BLUEPRINT_CONSTRAINTS.messageBodyMax} characters.`;
  }
  return null;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function buildPrintableResourceHtml(
  resource: ResourceItem,
  filledFields?: Record<string, string>,
): string {
  const worksheetRows = (resource.templateFields ?? [])
    .map((field) => {
      const val = filledFields?.[field.label]?.trim() || field.placeholder;
      return `<div class="field"><div class="label">${escapeHtml(field.label)}</div><div class="value">${escapeHtml(val)}</div></div>`;
    })
    .join('');

  const sectionHtml = resource.sections
    .map((sec) => {
      const checklistHtml =
        sec.checklist && sec.checklist.length > 0
          ? `<ul>${sec.checklist.map((step) => `<li>☐ ${escapeHtml(step)}</li>`).join('')}</ul>`
          : '';
      return `<section><h2>${escapeHtml(sec.heading)}</h2><p>${escapeHtml(sec.body)}</p>${checklistHtml}</section>`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(resource.title)} — SproutFounders</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; max-width: 740px; margin: 40px auto; padding: 0 24px; line-height: 1.6; }
  .kicker { font-size: 12px; font-weight: 600; color: #2563eb; text-transform: uppercase; letter-spacing: 0.06em; }
  h1 { font-size: 28px; margin: 8px 0; }
  h2 { font-size: 18px; margin-top: 28px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
  .summary { color: #475569; margin-bottom: 24px; }
  .worksheet { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; margin: 20px 0; }
  .field { margin-bottom: 12px; }
  .label { font-size: 12px; font-weight: 700; color: #334155; }
  .value { margin-top: 4px; padding: 8px 10px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; }
  ul { padding-left: 18px; }
  li { margin: 6px 0; list-style: none; }
  footer { margin-top: 40px; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px; }
</style>
</head>
<body>
  <div class="kicker">SproutFounders · ${escapeHtml(resource.kind === 'guide' ? 'Business Guide' : 'Project Template')} · ${escapeHtml(resource.ageLevel)}</div>
  <h1>${escapeHtml(resource.title)}</h1>
  <p class="summary">${escapeHtml(resource.summary)}</p>
  ${worksheetRows ? `<div class="worksheet"><h2>Your Project Worksheet</h2>${worksheetRows}</div>` : ''}
  ${sectionHtml}
  <footer>Saved for offline access from SproutFounders Studio</footer>
</body>
</html>`;
}

export function mergeMilestoneIds(
  localIds: string[],
  cloudIds: string[],
): string[] {
  const merged = new Set<string>([...cloudIds, ...localIds]);
  return Array.from(merged).slice(0, 50);
}

export function buildAccountChatId(uidA: string, uidB: string): string {
  const cleanA = uidA.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 56);
  const cleanB = uidB.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 56);
  if (!cleanA || !cleanB || cleanA === cleanB) {
    throw new Error('Two distinct valid account IDs are required for live chat.');
  }
  const [first, second] = cleanA < cleanB ? [cleanA, cleanB] : [cleanB, cleanA];
  return `chat_${first}__${second}`;
}

export function getChatPartner(
  chat: AccountChat,
  currentUserId: string,
): { uid: string; name: string; role: 'student' | 'mentor' } {
  if (chat.participantAId === currentUserId) {
    return {
      uid: chat.participantBId,
      name: chat.participantBName,
      role: chat.participantBRole,
    };
  }
  return {
    uid: chat.participantAId,
    name: chat.participantAName,
    role: chat.participantARole,
  };
}

export function filterCommunityAccounts(
  accounts: CommunityAccount[],
  currentUserId: string | null,
  query: string,
): CommunityAccount[] {
  const tokens = tokenizeQuery(query);
  return accounts
    .filter((acc) => {
      if (currentUserId && acc.uid === currentUserId) return false;
      if (tokens.length === 0) return true;
      const combined = `${acc.displayName} ${acc.role} ${acc.bio ?? ''}`.toLowerCase();
      return tokens.every((t) => combined.includes(t));
    })
    .sort((a, b) => b.xp - a.xp || a.displayName.localeCompare(b.displayName));
}

export function validateAccountChatTopic(topic: string): string | null {
  const trimmed = topic.trim();
  if (trimmed.length < 2 || trimmed.length > 80) {
    return 'Chat topic must be between 2 and 80 characters.';
  }
  return null;
}

export function mergeLessonIds(
  localIds: string[],
  cloudIds: string[],
): string[] {
  const merged = new Set<string>([...cloudIds, ...localIds]);
  return Array.from(merged).slice(0, 60);
}

export function lessonMatchesQuery(
  chapter: StudyChapter,
  lesson: StudyLesson,
  tokens: string[],
): boolean {
  if (tokens.length === 0) return true;
  const keyTermsText = lesson.keyTerms
    .map((k) => `${k.term} ${k.explanation}`)
    .join(' ');
  const detailsText = lesson.details
    .map((d) => `${d.heading} ${d.explanation} ${d.actionStep}`)
    .join(' ');
  const combined = `${chapter.title} ${chapter.subtitle} ${lesson.lessonNumber} ${lesson.title} ${lesson.summary} ${lesson.coreDefinition.term} ${lesson.coreDefinition.meaning} ${lesson.coreDefinition.kidExample} ${keyTermsText} ${detailsText} ${lesson.kidScenario.ventureName} ${lesson.kidScenario.story}`.toLowerCase();
  return tokens.every((t) => combined.includes(t));
}

export function searchStudyCurriculum(
  chapters: StudyChapter[],
  query: string,
): StudyChapter[] {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return chapters;
  return chapters
    .map((chapter) => ({
      ...chapter,
      lessons: chapter.lessons.filter((lesson) =>
        lessonMatchesQuery(chapter, lesson, tokens),
      ),
    }))
    .filter((chapter) => chapter.lessons.length > 0);
}

export function countStudyLessonMatches(
  chapters: StudyChapter[],
  query: string,
): number {
  if (!query.trim()) return 0;
  return searchStudyCurriculum(chapters, query).reduce(
    (sum, chapter) => sum + chapter.lessons.length,
    0,
  );
}

export function calculateStudyProgress(
  completedLessonIds: string[],
  chapters: StudyChapter[],
): {
  completedCount: number;
  totalLessons: number;
  percent: number;
  completedChaptersCount: number;
  totalChapters: number;
} {
  const completedSet = new Set(completedLessonIds);
  let totalLessons = 0;
  let completedCount = 0;
  let completedChaptersCount = 0;

  for (const chapter of chapters) {
    totalLessons += chapter.lessons.length;
    const chapterDone = chapter.lessons.filter((l) =>
      completedSet.has(l.id),
    ).length;
    completedCount += chapterDone;
    if (chapter.lessons.length > 0 && chapterDone === chapter.lessons.length) {
      completedChaptersCount += 1;
    }
  }

  const percent =
    totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);

  return {
    completedCount,
    totalLessons,
    percent,
    completedChaptersCount,
    totalChapters: chapters.length,
  };
}

export interface StudyGlossaryEntry {
  id: string;
  term: string;
  definition: string;
  example?: string;
  isCore: boolean;
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  lessonId: string;
  lessonNumber: string;
  lessonTitle: string;
}

export function extractStudyGlossary(
  chapters: StudyChapter[],
  query: string,
): StudyGlossaryEntry[] {
  const tokens = tokenizeQuery(query);
  const entries: StudyGlossaryEntry[] = [];

  for (const chapter of chapters) {
    for (const lesson of chapter.lessons) {
      entries.push({
        id: `${lesson.id}__core`,
        term: lesson.coreDefinition.term,
        definition: lesson.coreDefinition.meaning,
        example: lesson.coreDefinition.kidExample,
        isCore: true,
        chapterId: chapter.id,
        chapterNumber: chapter.chapterNumber,
        chapterTitle: chapter.title,
        lessonId: lesson.id,
        lessonNumber: lesson.lessonNumber,
        lessonTitle: lesson.title,
      });
      for (const kt of lesson.keyTerms) {
        entries.push({
          id: `${lesson.id}__${kt.term}`,
          term: kt.term,
          definition: kt.explanation,
          isCore: false,
          chapterId: chapter.id,
          chapterNumber: chapter.chapterNumber,
          chapterTitle: chapter.title,
          lessonId: lesson.id,
          lessonNumber: lesson.lessonNumber,
          lessonTitle: lesson.title,
        });
      }
    }
  }

  return entries
    .filter((entry) => {
      if (tokens.length === 0) return true;
      const combined = `${entry.term} ${entry.definition} ${entry.example ?? ''} ${entry.chapterTitle} ${entry.lessonTitle}`.toLowerCase();
      return tokens.every((t) => combined.includes(t));
    })
    .sort((a, b) => a.term.localeCompare(b.term));
}

