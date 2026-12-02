import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAccountChatId,
  buildMarkdownResource,
  buildPrintableResourceHtml,
  calculateFounderProgress,
  calculateStudyProgress,
  computeUnlockedBadges,
  countStudyLessonMatches,
  extractStudyGlossary,
  filterCommunityAccounts,
  getChatPartner,
  mergeLessonIds,
  mergeMilestoneIds,
  searchAndFilterForum,
  searchAndFilterResources,
  searchAndFilterStartups,
  searchStudyCurriculum,
  validateAccountChatTopic,
  validateForumPostPayload,
  validateMessagePayload,
  validateStartupPayload,
} from './founderLogic';
import { STUDY_CHAPTERS } from '../data/studyChapters';
import type {
  AccountChat,
  CommunityAccount,
  ForumPost,
  MilestoneItem,
  ResourceItem,
  StartupProject,
} from '../types';

const SAMPLE_MILESTONES: MilestoneItem[] = [
  {
    id: 'm1',
    stage: 'Idea Spark',
    title: 'Spot a real problem',
    description: 'Write down 3 everyday problems.',
    xpReward: 100,
    skillArea: 'Discovery',
  },
  {
    id: 'm2',
    stage: 'Prototype',
    title: 'Sketch version 1',
    description: 'Draw a quick paper model.',
    xpReward: 150,
    skillArea: 'Design',
  },
  {
    id: 'm3',
    stage: 'First Customers',
    title: 'Talk to 3 users',
    description: 'Ask open questions.',
    xpReward: 200,
    skillArea: 'Research',
  },
  {
    id: 'm4',
    stage: 'Pitch Ready',
    title: 'Practice 60s pitch',
    description: 'Record a 1-minute story.',
    xpReward: 200,
    skillArea: 'Communication',
  },
];

test('calculateFounderProgress computes XP, level, and percentages', () => {
  const empty = calculateFounderProgress([], SAMPLE_MILESTONES);
  assert.equal(empty.xp, 0);
  assert.equal(empty.level, 1);
  assert.equal(empty.completionPercent, 0);

  const mid = calculateFounderProgress(['m1', 'm2'], SAMPLE_MILESTONES);
  assert.equal(mid.xp, 250);
  assert.equal(mid.level, 2);
  assert.equal(mid.levelTitle, 'Idea Builder');
  assert.equal(mid.completedCount, 2);
  assert.equal(mid.completionPercent, 50);
});

test('computeUnlockedBadges unlocks stage and activity badges accurately', () => {
  const badges = computeUnlockedBadges({
    completedMilestoneIds: ['m1', 'm2', 'm3'],
    milestones: SAMPLE_MILESTONES,
    startupsLaunchedCount: 1,
    forumPostsCount: 1,
    offlineGuidesCount: 2,
  });

  assert.ok(badges.includes('badge_first_spark'));
  assert.ok(badges.includes('badge_prototype_maker'));
  assert.ok(badges.includes('badge_customer_listener'));
  assert.ok(badges.includes('badge_showcase_founder'));
  assert.ok(badges.includes('badge_resource_scholar'));
  assert.ok(badges.includes('badge_pitch_champion'));
});

test('searchAndFilterStartups ranks title matches and filters by category/stage', () => {
  const items: StartupProject[] = [
    {
      id: 's1',
      ownerId: 'u1',
      founderName: 'Maya',
      founderAgeGroup: 'Ages 11-13',
      title: 'SunPack Mini',
      tagline: 'Solar backpack charger for field trips',
      description: 'Uses a lightweight flexible panel.',
      category: 'Eco & Sustainability',
      stage: 'Prototype',
      cheersCount: 10,
      visibility: 'public',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
    {
      id: 's2',
      ownerId: 'u2',
      founderName: 'Leo',
      founderAgeGroup: 'Ages 8-10',
      title: 'Woof & Oat',
      tagline: 'Baked peanut butter dog biscuits',
      description: 'Solar-dried oats in recyclable boxes.',
      category: 'Food & Crafts',
      stage: 'First Customers',
      cheersCount: 25,
      visibility: 'public',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
  ];

  const solarMatches = searchAndFilterStartups(items, 'solar', 'All', 'All');
  assert.equal(solarMatches.length, 2);
  assert.equal(solarMatches[0].id, 's1'); // Title/tagline match outranks description-only match

  const ecoOnly = searchAndFilterStartups(items, '', 'Eco & Sustainability', 'All');
  assert.equal(ecoOnly.length, 1);
  assert.equal(ecoOnly[0].id, 's1');
});

test('searchAndFilterResources filters offline items and exports markdown with filled fields', () => {
  const resources: ResourceItem[] = [
    {
      id: 'r1',
      title: 'One-Page Kid Business Canvas',
      summary: 'Plan problem, solution, and pricing in 15 minutes.',
      kind: 'template',
      category: 'Planning',
      ageLevel: 'Ages 8-17',
      readMinutes: 10,
      sections: [{ heading: 'Pricing', body: 'Keep costs simple.' }],
      templateFields: [{ label: 'Startup Name', placeholder: 'e.g. SunPack' }],
    },
    {
      id: 'r2',
      title: 'Customer Interview Playbook',
      summary: 'Five questions to test your prototype.',
      kind: 'guide',
      category: 'Research',
      ageLevel: 'Ages 10-16',
      readMinutes: 6,
      sections: [{ heading: 'Listen First', body: 'Do not pitch yet.', checklist: ['Ask why'] }],
    },
  ];

  const offlineSet = new Set(['r2']);
  const offlineResults = searchAndFilterResources(resources, '', 'offline', offlineSet);
  assert.equal(offlineResults.length, 1);
  assert.equal(offlineResults[0].id, 'r2');

  const md = buildMarkdownResource(resources[0], { 'Startup Name': 'HydroPod' });
  assert.ok(md.includes('# One-Page Kid Business Canvas'));
  assert.ok(md.includes('HydroPod'));
});

test('searchAndFilterForum matches posts and replies', () => {
  const posts: ForumPost[] = [
    {
      id: 'p1',
      authorId: 'u1',
      authorName: 'Sam',
      authorRole: 'student',
      title: 'How much should I charge for handmade bookmarks?',
      body: 'Materials cost $1.20 each.',
      topic: 'Pricing & Money',
      status: 'answered',
      repliesCount: 1,
      visibility: 'public',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      replies: [
        {
          id: 'rep1',
          postId: 'p1',
          authorId: 'm1',
          authorName: 'Elena Vance',
          authorRole: 'mentor',
          body: 'Try testing $4 or 3 for $10 at your school fair.',
          createdAt: '2026-01-01T01:00:00Z',
        },
      ],
    },
  ];

  const matched = searchAndFilterForum(posts, 'bookmarks fair', 'Pricing & Money');
  assert.equal(matched.length, 1);
  const miss = searchAndFilterForum(posts, 'robotics', 'All');
  assert.equal(miss.length, 0);
});

test('blueprint validation helpers reject empty or out-of-bounds payloads', () => {
  assert.ok(
    validateStartupPayload({
      title: 'Hi',
      tagline: 'Short',
      description: 'Too short',
      founderName: 'A',
      category: 'Eco & Sustainability',
      stage: 'Idea Spark',
      founderAgeGroup: 'Ages 8-10',
    }) !== null,
  );

  assert.equal(
    validateStartupPayload({
      title: 'HydroPod Bottle',
      tagline: 'Modular snack pod and insulated water bottle',
      description: 'Built for students who forget afternoon snacks after soccer practice.',
      founderName: 'Maya Lin',
      category: 'Eco & Sustainability',
      stage: 'Prototype',
      founderAgeGroup: 'Ages 11-13',
    }),
    null,
  );

  assert.ok(validateForumPostPayload({ title: 'Hi', body: 'short', topic: 'Pitching' }) !== null);
  assert.ok(validateMessagePayload('   ') !== null);
  assert.equal(validateMessagePayload('Can you review my pitch deck?'), null);
});

test('buildPrintableResourceHtml escapes unsafe HTML and includes worksheet values', () => {
  const html = buildPrintableResourceHtml(
    {
      id: 'r1',
      title: 'Pitch <Deck> & Guide',
      summary: 'A safe summary.',
      kind: 'template',
      category: 'Pitching',
      ageLevel: 'Ages 10-17',
      readMinutes: 5,
      sections: [{ heading: 'Hook', body: 'Start strong.', checklist: ['Practice 2x'] }],
      templateFields: [{ label: 'Opening Hook', placeholder: 'Say hello' }],
    },
    { 'Opening Hook': '<script>alert(1)</script>HydroPod' },
  );

  assert.ok(html.includes('Pitch &lt;Deck&gt; &amp; Guide'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;HydroPod'));
  assert.ok(html.includes('Practice 2x'));
});

test('mergeMilestoneIds deduplicates local and cloud milestone IDs', () => {
  const merged = mergeMilestoneIds(['m1', 'm2'], ['m2', 'm3']);
  assert.deepEqual(merged.sort(), ['m1', 'm2', 'm3']);
});

test('buildAccountChatId generates deterministic symmetric chat IDs and rejects self-chat', () => {
  assert.equal(
    buildAccountChatId('user_bob', 'user_alice'),
    buildAccountChatId('user_alice', 'user_bob'),
  );
  assert.equal(
    buildAccountChatId('user_bob', 'user_alice'),
    'chat_user_alice__user_bob',
  );
  assert.throws(() => buildAccountChatId('user_alice', 'user_alice'));
});

test('getChatPartner resolves the opposite participant for either signed-in account', () => {
  const chat: AccountChat = {
    id: 'chat_alice__bob',
    participantAId: 'alice',
    participantAName: 'Alice Kim',
    participantARole: 'student',
    participantBId: 'bob',
    participantBName: 'Bob Chen',
    participantBRole: 'mentor',
    topic: 'Pitch deck review',
    lastMessage: 'Hello!',
    lastSenderId: 'alice',
    status: 'active',
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
  };

  assert.deepEqual(getChatPartner(chat, 'alice'), {
    uid: 'bob',
    name: 'Bob Chen',
    role: 'mentor',
  });
  assert.deepEqual(getChatPartner(chat, 'bob'), {
    uid: 'alice',
    name: 'Alice Kim',
    role: 'student',
  });
});

test('filterCommunityAccounts excludes current user and filters by query', () => {
  const accounts: CommunityAccount[] = [
    {
      uid: 'alice',
      displayName: 'Alice Kim',
      role: 'student',
      xp: 300,
      visibility: 'public',
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
    },
    {
      uid: 'bob',
      displayName: 'Bob Chen',
      role: 'mentor',
      bio: 'Hardware and solar kits',
      xp: 450,
      visibility: 'public',
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
    },
    {
      uid: 'cara',
      displayName: 'Cara Diaz',
      role: 'student',
      xp: 150,
      visibility: 'public',
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
    },
  ];

  const others = filterCommunityAccounts(accounts, 'alice', '');
  assert.equal(others.length, 2);
  assert.equal(others[0].uid, 'bob');
  assert.equal(filterCommunityAccounts(accounts, 'alice', 'solar').length, 1);
  assert.ok(validateAccountChatTopic('x') !== null);
  assert.equal(validateAccountChatTopic('Prototype Feedback'), null);
});

test('STUDY_CHAPTERS has multiple chapters with lessons, definitions, and details', () => {
  assert.ok(STUDY_CHAPTERS.length >= 5);
  for (const chapter of STUDY_CHAPTERS) {
    assert.ok(chapter.lessons.length >= 3);
    for (const lesson of chapter.lessons) {
      assert.ok(lesson.coreDefinition.term.length > 0);
      assert.ok(lesson.coreDefinition.meaning.length > 0);
      assert.ok(lesson.keyTerms.length >= 2);
      assert.ok(lesson.details.length >= 2);
      assert.ok(lesson.quickCheck.options.length >= 2);
    }
  }
});

test('searchStudyCurriculum and extractStudyGlossary match definitions and lesson details', () => {
  const matched = searchStudyCurriculum(STUDY_CHAPTERS, 'Profit Margin');
  assert.ok(matched.length >= 1);
  assert.ok(countStudyLessonMatches(STUDY_CHAPTERS, 'Profit Margin') >= 1);
  assert.equal(countStudyLessonMatches(STUDY_CHAPTERS, ''), 0);

  const glossary = extractStudyGlossary(STUDY_CHAPTERS, 'Prototype');
  assert.ok(glossary.some((entry) => entry.term === 'Prototype'));
});

test('calculateStudyProgress and mergeLessonIds compute chapter mastery accurately', () => {
  const ch1Ids = STUDY_CHAPTERS[0].lessons.map((l) => l.id);
  const merged = mergeLessonIds(ch1Ids, [ch1Ids[0], 'les_2_version_one']);
  const progress = calculateStudyProgress(merged, STUDY_CHAPTERS);

  assert.equal(progress.completedCount, ch1Ids.length + 1);
  assert.equal(progress.completedChaptersCount, 1);
  assert.equal(progress.totalChapters, STUDY_CHAPTERS.length);
  assert.ok(progress.percent > 0 && progress.percent < 100);
});

