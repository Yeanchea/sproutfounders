import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  signInWithGoogle,
  signOutAccount,
  testConnection,
} from './firebase';
import {
  FOUNDER_MILESTONES,
  GAMIFIED_BADGES,
  RESOURCE_LIBRARY,
  SEEDED_FORUM_POSTS,
  SEEDED_MENTOR_THREADS,
  SEEDED_STARTUPS,
  VERIFIED_MENTORS,
} from './data/seedData';
import { STUDY_CHAPTERS } from './data/studyChapters';
import type {
  AccountChat,
  AccountChatMessage,
  AppTab,
  CommunityAccount,
  ForumPost,
  ForumReply,
  ForumTopic,
  FounderAgeGroup,
  MentorMessage,
  MentorThread,
  MentorshipSubTab,
  ResourceItem,
  StartupCategory,
  StartupProject,
  StartupStage,
  VerifiedMentor,
} from './types';
import {
  buildAccountChatId,
  calculateFounderProgress,
  computeUnlockedBadges,
  countStudyLessonMatches,
  mergeLessonIds,
  mergeMilestoneIds,
  searchAndFilterForum,
  searchAndFilterResources,
  searchAndFilterStartups,
} from './utils/founderLogic';
import {
  loadAllTemplateDrafts,
  loadLocalProgress,
  loadOfflineResourceIds,
  removeResourceOffline,
  saveLocalProgress,
  saveResourceOffline,
  saveTemplateDraft,
} from './utils/offlineLibrary';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeaderNav } from './components/HeaderNav';
import { WorkspaceBar } from './components/WorkspaceBar';
import { ShowcaseView } from './components/ShowcaseView';
import { StudyView } from './components/StudyView';
import { ResourcesView } from './components/ResourcesView';
import { TrackerView } from './components/TrackerView';
import { MentorshipView } from './components/MentorshipView';
import { LaunchStartupModal } from './components/LaunchStartupModal';

const LOCAL_STARTUPS_KEY = 'sf_local_startups';
const LOCAL_FORUM_KEY = 'sf_local_forum';
const LOCAL_THREADS_KEY = 'sf_local_threads';
const LOCAL_CHEERS_KEY = 'sf_local_cheers';

function readJsonLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function makeCleanId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

function toIsoTimestamp(value: unknown): string {
  if (typeof value === 'string') return value;
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

const TAB_ORDER: AppTab[] = [
  'showcase',
  'study',
  'resources',
  'tracker',
  'mentorship',
];

export default function App() {
  const isOnline = useOnlineStatus();

  const [activeTab, setActiveTab] = useState<AppTab>('showcase');
  const [tabDirection, setTabDirection] = useState<number>(1);

  const navigateToTab = (nextTab: AppTab) => {
    const prevIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(nextTab);
    setTabDirection(nextIdx >= prevIdx ? 1 : -1);
    if (nextTab !== 'resources') setResourcesInitialFilter('all');
    if (nextTab !== 'mentorship') {
      setMentorshipInitialSubTab('forum');
      setPreselectedAccountChatId(null);
    }
    setActiveTab(nextTab);
  };
  const [resourcesInitialFilter, setResourcesInitialFilter] = useState<
    'all' | 'guide' | 'template' | 'offline'
  >('all');
  const [mentorshipInitialSubTab, setMentorshipInitialSubTab] =
    useState<MentorshipSubTab>('forum');
  const [preselectedStartupTitle, setPreselectedStartupTitle] = useState<
    string | null
  >(null);
  const [preselectedAccountChatId, setPreselectedAccountChatId] = useState<
    string | null
  >(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('sf_theme') === 'dark';
  });
  const [showLaunchModal, setShowLaunchModal] = useState(false);

  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  // Domain state (merged Firestore + local cache + curated seeds)
  const [cloudStartups, setCloudStartups] = useState<StartupProject[]>([]);
  const [localStartups, setLocalStartups] = useState<StartupProject[]>(() =>
    readJsonLocal<StartupProject[]>(LOCAL_STARTUPS_KEY, []),
  );
  const [cheeredIds, setCheeredIds] = useState<Set<string>>(
    () => new Set(readJsonLocal<string[]>(LOCAL_CHEERS_KEY, [])),
  );

  const [completedMilestoneIds, setCompletedMilestoneIds] = useState<string[]>([
    'ms_spot_problem',
  ]);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [activeGoalNote, setActiveGoalNote] = useState('');

  const [offlineIds, setOfflineIds] = useState<Set<string>>(new Set());
  const [templateDrafts, setTemplateDrafts] = useState<
    Record<string, Record<string, string>>
  >({});

  const [cloudForumPosts, setCloudForumPosts] = useState<ForumPost[]>([]);
  const [localForumPosts, setLocalForumPosts] = useState<ForumPost[]>(() =>
    readJsonLocal<ForumPost[]>(LOCAL_FORUM_KEY, []),
  );
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [cloudRepliesByPostId, setCloudRepliesByPostId] = useState<
    Record<string, ForumReply[]>
  >({});

  const [cloudThreads, setCloudThreads] = useState<MentorThread[]>([]);
  const [localThreads, setLocalThreads] = useState<MentorThread[]>(() =>
    readJsonLocal<MentorThread[]>(LOCAL_THREADS_KEY, SEEDED_MENTOR_THREADS),
  );
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [cloudMessagesByThreadId, setCloudMessagesByThreadId] = useState<
    Record<string, MentorMessage[]>
  >({});

  const [communityAccounts, setCommunityAccounts] = useState<CommunityAccount[]>(
    [],
  );
  const [cloudAccountChatsA, setCloudAccountChatsA] = useState<AccountChat[]>(
    [],
  );
  const [cloudAccountChatsB, setCloudAccountChatsB] = useState<AccountChat[]>(
    [],
  );
  const [activeAccountChatId, setActiveAccountChatId] = useState<string | null>(
    null,
  );
  const [cloudAccountMessagesByChatId, setCloudAccountMessagesByChatId] =
    useState<Record<string, AccountChatMessage[]>>({});

  const latestMilestonesRef = useRef<string[]>(completedMilestoneIds);
  const latestLessonsRef = useRef<string[]>(completedLessonIds);
  const latestGoalNoteRef = useRef<string>(activeGoalNote);
  const syncedProgressUidRef = useRef<string | null>(null);

  useEffect(() => {
    latestMilestonesRef.current = completedMilestoneIds;
  }, [completedMilestoneIds]);

  useEffect(() => {
    latestLessonsRef.current = completedLessonIds;
  }, [completedLessonIds]);

  useEffect(() => {
    latestGoalNoteRef.current = activeGoalNote;
  }, [activeGoalNote]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('sf_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Load offline IndexedDB state & test Firestore connection on boot
  useEffect(() => {
    testConnection();
    loadOfflineResourceIds().then(setOfflineIds);
    loadAllTemplateDrafts().then(setTemplateDrafts);
    loadLocalProgress().then((saved) => {
      if (saved) {
        setCompletedMilestoneIds(saved.completedMilestoneIds);
        if (Array.isArray(saved.completedLessonIds)) {
          setCompletedLessonIds(saved.completedLessonIds);
        }
        setActiveGoalNote(saved.activeGoalNote || '');
      }
    });
  }, []);

  // Auth listener & user doc bootstrap
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser && nextUser.emailVerified) {
        try {
          const rawName = (nextUser.displayName || 'Young Founder').trim();
          const safeDisplayName =
            rawName.length >= 2 ? rawName.slice(0, 60) : 'Young Founder';
          const userRef = doc(db, 'users', nextUser.uid);
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            await setDoc(userRef, {
              uid: nextUser.uid,
              displayName: safeDisplayName,
              role: 'student',
              xp: 0,
              visibility: 'public',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else if (snap.data()?.visibility !== 'public') {
            await updateDoc(userRef, {
              visibility: 'public',
              displayName: safeDisplayName,
              updatedAt: serverTimestamp(),
            });
          }

          if (nextUser.email) {
            const privRef = doc(db, 'users_private', nextUser.uid);
            const privSnap = await getDoc(privRef);
            if (!privSnap.exists()) {
              await setDoc(privRef, {
                uid: nextUser.uid,
                email: nextUser.email.slice(0, 160),
                createdAt: serverTimestamp(),
              });
            }
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${nextUser.uid}`);
        }
      }
    });

    return () => unsub();
  }, []);

  // Public Firestore listeners (startups & forum posts)
  useEffect(() => {
    if (!authReady) return;
    const startupsQuery = query(
      collection(db, 'startups'),
      where('visibility', '==', 'public'),
    );
    const unsubStartups = onSnapshot(
      startupsQuery,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => d.data() as StartupProject);
        setCloudStartups(docs);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'startups'),
    );

    const forumQuery = query(
      collection(db, 'forum_posts'),
      where('visibility', '==', 'public'),
    );
    const unsubForum = onSnapshot(
      forumQuery,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => d.data() as ForumPost);
        setCloudForumPosts(docs);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'forum_posts'),
    );

    return () => {
      unsubStartups();
      unsubForum();
    };
  }, [authReady]);

  // Authenticated private & live account-chat sync listeners
  useEffect(() => {
    if (!authReady || !user) {
      setCloudThreads([]);
      setCloudMessagesByThreadId({});
      setCommunityAccounts([]);
      setCloudAccountChatsA([]);
      setCloudAccountChatsB([]);
      setCloudAccountMessagesByChatId({});
      syncedProgressUidRef.current = null;
      return;
    }

    const progressRef = doc(db, 'founder_progress', user.uid);
    const unsubProgress = onSnapshot(
      progressRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as {
            completedMilestoneIds?: string[];
            completedLessonIds?: string[];
            activeGoalNote?: string;
          };
          const cloudIds = Array.isArray(data.completedMilestoneIds)
            ? data.completedMilestoneIds
            : [];
          const cloudLessonIds = Array.isArray(data.completedLessonIds)
            ? data.completedLessonIds
            : [];
          const isFirstSyncForUser = syncedProgressUidRef.current !== user.uid;
          syncedProgressUidRef.current = user.uid;

          if (isFirstSyncForUser) {
            const merged = mergeMilestoneIds(
              latestMilestonesRef.current,
              cloudIds,
            );
            const mergedLessons = mergeLessonIds(
              latestLessonsRef.current,
              cloudLessonIds,
            );
            setCompletedMilestoneIds(merged);
            setCompletedLessonIds(mergedLessons);
            const resolvedNote =
              typeof data.activeGoalNote === 'string' &&
              data.activeGoalNote.trim().length > 0
                ? data.activeGoalNote
                : latestGoalNoteRef.current;
            setActiveGoalNote(resolvedNote);

            if (
              (merged.length > cloudIds.length ||
                mergedLessons.length > cloudLessonIds.length) &&
              user.emailVerified
            ) {
              void persistProgress(merged, resolvedNote, mergedLessons);
            }
          } else {
            setCompletedMilestoneIds(cloudIds);
            setCompletedLessonIds(cloudLessonIds);
            if (typeof data.activeGoalNote === 'string') {
              setActiveGoalNote(data.activeGoalNote);
            }
          }
        } else if (
          user.emailVerified &&
          syncedProgressUidRef.current !== user.uid
        ) {
          syncedProgressUidRef.current = user.uid;
          if (
            latestMilestonesRef.current.length > 0 ||
            latestLessonsRef.current.length > 0 ||
            latestGoalNoteRef.current.trim().length > 0
          ) {
            void persistProgress(
              latestMilestonesRef.current,
              latestGoalNoteRef.current,
              latestLessonsRef.current,
            );
          }
        }
      },
      (err) =>
        handleFirestoreError(
          err,
          OperationType.GET,
          `founder_progress/${user.uid}`,
        ),
    );

    const threadsQuery = query(
      collection(db, 'mentor_threads'),
      where('studentId', '==', user.uid),
    );
    const unsubThreads = onSnapshot(
      threadsQuery,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => d.data() as MentorThread);
        setCloudThreads(docs);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'mentor_threads'),
    );

    const accountsQuery = query(
      collection(db, 'users'),
      where('visibility', '==', 'public'),
    );
    const unsubAccounts = onSnapshot(
      accountsQuery,
      (snapshot) => {
        const accounts = snapshot.docs.map((d) => {
          const raw = d.data() as Omit<
            CommunityAccount,
            'createdAt' | 'updatedAt'
          > & {
            createdAt?: unknown;
            updatedAt?: unknown;
          };
          return {
            ...raw,
            createdAt: toIsoTimestamp(raw.createdAt),
            updatedAt: toIsoTimestamp(raw.updatedAt),
          };
        });
        setCommunityAccounts(accounts);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users'),
    );

    const chatsQueryA = query(
      collection(db, 'account_chats'),
      where('participantAId', '==', user.uid),
    );
    const unsubChatsA = onSnapshot(
      chatsQueryA,
      (snapshot) => {
        const chats = snapshot.docs.map((d) => {
          const raw = d.data() as Omit<
            AccountChat,
            'createdAt' | 'updatedAt'
          > & {
            createdAt?: unknown;
            updatedAt?: unknown;
          };
          return {
            ...raw,
            createdAt: toIsoTimestamp(raw.createdAt),
            updatedAt: toIsoTimestamp(raw.updatedAt),
          };
        });
        setCloudAccountChatsA(chats);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'account_chats'),
    );

    const chatsQueryB = query(
      collection(db, 'account_chats'),
      where('participantBId', '==', user.uid),
    );
    const unsubChatsB = onSnapshot(
      chatsQueryB,
      (snapshot) => {
        const chats = snapshot.docs.map((d) => {
          const raw = d.data() as Omit<
            AccountChat,
            'createdAt' | 'updatedAt'
          > & {
            createdAt?: unknown;
            updatedAt?: unknown;
          };
          return {
            ...raw,
            createdAt: toIsoTimestamp(raw.createdAt),
            updatedAt: toIsoTimestamp(raw.updatedAt),
          };
        });
        setCloudAccountChatsB(chats);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'account_chats'),
    );

    return () => {
      unsubProgress();
      unsubThreads();
      unsubAccounts();
      unsubChatsA();
      unsubChatsB();
    };
  }, [authReady, user]);

  // Real-time subcollection listener for expanded cloud forum post replies
  useEffect(() => {
    if (!authReady || !activePostId) return;
    const isCloudPost = cloudForumPosts.some((p) => p.id === activePostId);
    if (!isCloudPost) return;

    const repliesRef = collection(db, 'forum_posts', activePostId, 'replies');
    const unsub = onSnapshot(
      repliesRef,
      (snapshot) => {
        const replies = snapshot.docs
          .map((d) => {
            const raw = d.data() as Omit<ForumReply, 'createdAt'> & {
              createdAt?: unknown;
            };
            return {
              ...raw,
              createdAt: toIsoTimestamp(raw.createdAt),
            };
          })
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

        setCloudRepliesByPostId((prev) => ({
          ...prev,
          [activePostId]: replies,
        }));
      },
      (err) =>
        handleFirestoreError(
          err,
          OperationType.LIST,
          `forum_posts/${activePostId}/replies`,
        ),
    );

    return () => unsub();
  }, [authReady, activePostId, cloudForumPosts]);

  // Real-time subcollection listener for active cloud mentor thread messages
  useEffect(() => {
    if (!authReady || !user || !activeThreadId) return;
    const isCloudThread = cloudThreads.some((t) => t.id === activeThreadId);
    if (!isCloudThread) return;

    const messagesRef = collection(
      db,
      'mentor_threads',
      activeThreadId,
      'messages',
    );
    const unsub = onSnapshot(
      messagesRef,
      (snapshot) => {
        const messages = snapshot.docs
          .map((d) => {
            const raw = d.data() as Omit<MentorMessage, 'createdAt'> & {
              createdAt?: unknown;
            };
            return {
              ...raw,
              createdAt: toIsoTimestamp(raw.createdAt),
            };
          })
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

        setCloudMessagesByThreadId((prev) => ({
          ...prev,
          [activeThreadId]: messages,
        }));
      },
      (err) =>
        handleFirestoreError(
          err,
          OperationType.LIST,
          `mentor_threads/${activeThreadId}/messages`,
        ),
    );

    return () => unsub();
  }, [authReady, user, activeThreadId, cloudThreads]);

  // Real-time subcollection listener for active account-to-account live chat messages
  useEffect(() => {
    if (!authReady || !user || !activeAccountChatId) return;
    const isMemberChat =
      cloudAccountChatsA.some((c) => c.id === activeAccountChatId) ||
      cloudAccountChatsB.some((c) => c.id === activeAccountChatId);
    if (!isMemberChat) return;

    const messagesRef = collection(
      db,
      'account_chats',
      activeAccountChatId,
      'messages',
    );
    const unsub = onSnapshot(
      messagesRef,
      (snapshot) => {
        const messages = snapshot.docs
          .map((d) => {
            const raw = d.data() as Omit<AccountChatMessage, 'createdAt'> & {
              createdAt?: unknown;
            };
            return {
              ...raw,
              createdAt: toIsoTimestamp(raw.createdAt),
            };
          })
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

        setCloudAccountMessagesByChatId((prev) => ({
          ...prev,
          [activeAccountChatId]: messages,
        }));
      },
      (err) =>
        handleFirestoreError(
          err,
          OperationType.LIST,
          `account_chats/${activeAccountChatId}/messages`,
        ),
    );

    return () => unsub();
  }, [
    authReady,
    user,
    activeAccountChatId,
    cloudAccountChatsA,
    cloudAccountChatsB,
  ]);

  // Merged datasets (cloud + local + seeded)
  const allStartups = useMemo(() => {
    const byId = new Map<string, StartupProject>();
    for (const s of SEEDED_STARTUPS) byId.set(s.id, s);
    for (const s of localStartups) byId.set(s.id, s);
    for (const s of cloudStartups) byId.set(s.id, s);
    return Array.from(byId.values());
  }, [cloudStartups, localStartups]);

  const allForumPosts = useMemo(() => {
    const byId = new Map<string, ForumPost>();
    for (const p of SEEDED_FORUM_POSTS) byId.set(p.id, p);
    for (const p of localForumPosts) byId.set(p.id, p);
    for (const p of cloudForumPosts) {
      const existing = byId.get(p.id);
      const cloudReplies = cloudRepliesByPostId[p.id] ?? [];
      const replyMap = new Map<string, ForumReply>();
      for (const r of existing?.replies ?? []) replyMap.set(r.id, r);
      for (const r of cloudReplies) replyMap.set(r.id, r);
      const mergedReplies = Array.from(replyMap.values()).sort((a, b) =>
        a.createdAt.localeCompare(b.createdAt),
      );
      byId.set(p.id, {
        ...p,
        replies: mergedReplies,
        repliesCount: Math.max(p.repliesCount, mergedReplies.length),
      });
    }
    return Array.from(byId.values());
  }, [cloudForumPosts, localForumPosts, cloudRepliesByPostId]);

  const allThreads = useMemo(() => {
    const byId = new Map<string, MentorThread>();
    for (const t of localThreads) byId.set(t.id, t);
    for (const t of cloudThreads) {
      const localMatch = byId.get(t.id);
      const cloudMsgs = cloudMessagesByThreadId[t.id] ?? [];
      const msgMap = new Map<string, MentorMessage>();
      for (const m of localMatch?.messages ?? []) msgMap.set(m.id, m);
      for (const m of cloudMsgs) msgMap.set(m.id, m);
      const mergedMsgs = Array.from(msgMap.values()).sort((a, b) =>
        a.createdAt.localeCompare(b.createdAt),
      );
      byId.set(t.id, {
        ...t,
        messages: mergedMsgs,
      });
    }
    return Array.from(byId.values());
  }, [cloudThreads, localThreads, cloudMessagesByThreadId]);

  const allAccountChats = useMemo(() => {
    const byId = new Map<string, AccountChat>();
    for (const chat of [...cloudAccountChatsA, ...cloudAccountChatsB]) {
      byId.set(chat.id, {
        ...chat,
        messages: cloudAccountMessagesByChatId[chat.id] ?? [],
      });
    }
    return Array.from(byId.values()).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
  }, [cloudAccountChatsA, cloudAccountChatsB, cloudAccountMessagesByChatId]);

  const progressSummary = useMemo(
    () => calculateFounderProgress(completedMilestoneIds, FOUNDER_MILESTONES),
    [completedMilestoneIds],
  );

  const earnedBadgeIds = useMemo(
    () =>
      computeUnlockedBadges({
        completedMilestoneIds,
        milestones: FOUNDER_MILESTONES,
        startupsLaunchedCount: localStartups.length + cloudStartups.length,
        forumPostsCount: localForumPosts.length,
        offlineGuidesCount: offlineIds.size,
      }),
    [
      completedMilestoneIds,
      localStartups.length,
      cloudStartups.length,
      localForumPosts.length,
      offlineIds.size,
    ],
  );

  // Live global search breakdown & total count
  const searchBreakdown = useMemo(() => {
    if (!searchQuery.trim()) {
      return { showcase: 0, study: 0, resources: 0, mentorship: 0 };
    }
    return {
      showcase: searchAndFilterStartups(
        allStartups,
        searchQuery,
        'All',
        'All',
      ).length,
      study: countStudyLessonMatches(STUDY_CHAPTERS, searchQuery),
      resources: searchAndFilterResources(
        RESOURCE_LIBRARY,
        searchQuery,
        'all',
        offlineIds,
      ).length,
      mentorship: searchAndFilterForum(allForumPosts, searchQuery, 'All').length,
    };
  }, [searchQuery, allStartups, offlineIds, allForumPosts]);

  const totalSearchHits =
    searchBreakdown.showcase +
    searchBreakdown.study +
    searchBreakdown.resources +
    searchBreakdown.mentorship;

  // Persist progress helper (local + Firestore sync)
  const persistProgress = async (
    nextCompleted: string[],
    nextGoalNote: string,
    nextCompletedLessons: string[] = completedLessonIds,
  ) => {
    const nextSummary = calculateFounderProgress(nextCompleted, FOUNDER_MILESTONES);
    const nextBadges = computeUnlockedBadges({
      completedMilestoneIds: nextCompleted,
      milestones: FOUNDER_MILESTONES,
      startupsLaunchedCount: localStartups.length + cloudStartups.length,
      forumPostsCount: localForumPosts.length,
      offlineGuidesCount: offlineIds.size,
    });

    await saveLocalProgress({
      completedMilestoneIds: nextCompleted,
      earnedBadgeIds: nextBadges,
      completedLessonIds: nextCompletedLessons.slice(0, 60),
      xp: nextSummary.xp,
      activeGoalNote: nextGoalNote,
      updatedAt: new Date().toISOString(),
    });

    if (user && user.emailVerified) {
      const progressRef = doc(db, 'founder_progress', user.uid);
      try {
        const existing = await getDoc(progressRef);
        if (!existing.exists()) {
          await setDoc(progressRef, {
            uid: user.uid,
            completedMilestoneIds: nextCompleted.slice(0, 50),
            earnedBadgeIds: nextBadges.slice(0, 20),
            completedLessonIds: nextCompletedLessons.slice(0, 60),
            xp: nextSummary.xp,
            activeGoalNote: nextGoalNote.slice(0, 300),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(progressRef, {
            completedMilestoneIds: nextCompleted.slice(0, 50),
            earnedBadgeIds: nextBadges.slice(0, 20),
            completedLessonIds: nextCompletedLessons.slice(0, 60),
            xp: nextSummary.xp,
            activeGoalNote: nextGoalNote.slice(0, 300),
            updatedAt: serverTimestamp(),
          });
        }

        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          await updateDoc(userRef, {
            xp: nextSummary.xp,
            visibility: 'public',
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.WRITE,
          `founder_progress/${user.uid}`,
        );
      }
    }
  };

  const handleToggleMilestone = (milestoneId: string) => {
    const set = new Set(completedMilestoneIds);
    if (set.has(milestoneId)) set.delete(milestoneId);
    else set.add(milestoneId);
    const nextCompleted = Array.from(set);
    setCompletedMilestoneIds(nextCompleted);
    void persistProgress(nextCompleted, activeGoalNote, completedLessonIds);
  };

  const handleToggleLessonComplete = (lessonId: string) => {
    const set = new Set(completedLessonIds);
    if (set.has(lessonId)) set.delete(lessonId);
    else set.add(lessonId);
    const nextLessons = Array.from(set).slice(0, 60);
    setCompletedLessonIds(nextLessons);
    void persistProgress(completedMilestoneIds, activeGoalNote, nextLessons);
  };

  const handleGoalNoteChange = (note: string) => {
    setActiveGoalNote(note);
    void persistProgress(completedMilestoneIds, note, completedLessonIds);
  };

  // Launch Startup
  const handleLaunchStartup = async (input: {
    founderName: string;
    founderAgeGroup: FounderAgeGroup;
    title: string;
    tagline: string;
    description: string;
    category: StartupCategory;
    stage: StartupStage;
  }) => {
    const id = makeCleanId('startup');
    const now = new Date().toISOString();
    const newProject: StartupProject = {
      id,
      ownerId: user?.uid ?? 'guest_founder',
      founderName: input.founderName,
      founderAgeGroup: input.founderAgeGroup,
      title: input.title,
      tagline: input.tagline,
      description: input.description,
      category: input.category,
      stage: input.stage,
      cheersCount: 0,
      visibility: 'public',
      createdAt: now,
      updatedAt: now,
    };

    const nextLocal = [newProject, ...localStartups];
    setLocalStartups(nextLocal);
    localStorage.setItem(LOCAL_STARTUPS_KEY, JSON.stringify(nextLocal));
    navigateToTab('showcase');

    if (user && user.emailVerified) {
      try {
        await setDoc(doc(db, 'startups', id), {
          id,
          ownerId: user.uid,
          founderName: input.founderName,
          founderAgeGroup: input.founderAgeGroup,
          title: input.title,
          tagline: input.tagline,
          description: input.description,
          category: input.category,
          stage: input.stage,
          cheersCount: 0,
          visibility: 'public',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `startups/${id}`);
      }
    }
  };

  // Cheer Startup
  const handleCheerStartup = async (startup: StartupProject) => {
    if (cheeredIds.has(startup.id)) return;
    const nextCheered = new Set(cheeredIds);
    nextCheered.add(startup.id);
    setCheeredIds(nextCheered);
    localStorage.setItem(LOCAL_CHEERS_KEY, JSON.stringify([...nextCheered]));

    const updated: StartupProject = {
      ...startup,
      cheersCount: startup.cheersCount + 1,
      updatedAt: new Date().toISOString(),
    };

    setLocalStartups((prev) => {
      const exists = prev.some((p) => p.id === startup.id);
      const next = exists
        ? prev.map((p) => (p.id === startup.id ? updated : p))
        : [updated, ...prev];
      localStorage.setItem(LOCAL_STARTUPS_KEY, JSON.stringify(next));
      return next;
    });

    if (user && user.emailVerified && !startup.isSeeded) {
      try {
        await updateDoc(doc(db, 'startups', startup.id), {
          cheersCount: startup.cheersCount + 1,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `startups/${startup.id}`,
        );
      }
    }
  };

  // Update Startup Stage (owner only)
  const handleUpdateStartupStage = async (
    startup: StartupProject,
    nextStage: StartupStage,
  ) => {
    const updated: StartupProject = {
      ...startup,
      stage: nextStage,
      updatedAt: new Date().toISOString(),
    };

    setLocalStartups((prev) => {
      const exists = prev.some((p) => p.id === startup.id);
      const next = exists
        ? prev.map((p) => (p.id === startup.id ? updated : p))
        : [updated, ...prev];
      localStorage.setItem(LOCAL_STARTUPS_KEY, JSON.stringify(next));
      return next;
    });

    if (
      user &&
      user.emailVerified &&
      !startup.isSeeded &&
      startup.ownerId === user.uid
    ) {
      try {
        await updateDoc(doc(db, 'startups', startup.id), {
          stage: nextStage,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `startups/${startup.id}`,
        );
      }
    }
  };

  // Offline Resource Library handlers
  const handleToggleOffline = async (resource: ResourceItem) => {
    const next = new Set(offlineIds);
    if (next.has(resource.id)) {
      next.delete(resource.id);
      await removeResourceOffline(resource.id);
    } else {
      next.add(resource.id);
      await saveResourceOffline(resource);
    }
    setOfflineIds(next);
  };

  const handleSaveAllOffline = async () => {
    const next = new Set(offlineIds);
    for (const item of RESOURCE_LIBRARY) {
      next.add(item.id);
      await saveResourceOffline(item);
    }
    setOfflineIds(next);
  };

  const handleSaveDraft = async (
    resourceId: string,
    fields: Record<string, string>,
  ) => {
    setTemplateDrafts((prev) => ({ ...prev, [resourceId]: fields }));
    await saveTemplateDraft(resourceId, fields);
  };

  // Forum handlers
  const handleCreatePost = async (input: {
    title: string;
    body: string;
    topic: ForumTopic;
  }) => {
    const id = makeCleanId('post');
    const now = new Date().toISOString();
    const authorName = (user?.displayName || 'Young Founder').slice(0, 60);
    const post: ForumPost = {
      id,
      authorId: user?.uid ?? 'guest_founder',
      authorName,
      authorRole: 'student',
      title: input.title,
      body: input.body,
      topic: input.topic,
      status: 'open',
      repliesCount: 0,
      visibility: 'public',
      createdAt: now,
      updatedAt: now,
      replies: [],
    };

    const next = [post, ...localForumPosts];
    setLocalForumPosts(next);
    localStorage.setItem(LOCAL_FORUM_KEY, JSON.stringify(next));

    if (user && user.emailVerified) {
      try {
        await setDoc(doc(db, 'forum_posts', id), {
          id,
          authorId: user.uid,
          authorName,
          authorRole: 'student',
          title: input.title,
          body: input.body,
          topic: input.topic,
          status: 'open',
          repliesCount: 0,
          visibility: 'public',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `forum_posts/${id}`);
      }
    }
  };

  const handleAddReply = async (postId: string, body: string) => {
    const replyId = makeCleanId('reply');
    const authorName = (user?.displayName || 'Young Founder').slice(0, 60);
    const newReply: ForumReply = {
      id: replyId,
      postId,
      authorId: user?.uid ?? 'guest_founder',
      authorName,
      authorRole: 'student',
      body,
      createdAt: new Date().toISOString(),
    };

    setLocalForumPosts((prev) => {
      const target =
        prev.find((p) => p.id === postId) ??
        SEEDED_FORUM_POSTS.find((p) => p.id === postId);
      if (!target) return prev;
      const updatedPost: ForumPost = {
        ...target,
        repliesCount: (target.replies?.length ?? target.repliesCount) + 1,
        replies: [...(target.replies ?? []), newReply],
      };
      const exists = prev.some((p) => p.id === postId);
      const next = exists
        ? prev.map((p) => (p.id === postId ? updatedPost : p))
        : [updatedPost, ...prev];
      localStorage.setItem(LOCAL_FORUM_KEY, JSON.stringify(next));
      return next;
    });

    if (user && user.emailVerified) {
      const parentPost = allForumPosts.find((p) => p.id === postId);
      if (parentPost && !parentPost.isSeeded) {
        try {
          await setDoc(doc(db, 'forum_posts', postId, 'replies', replyId), {
            id: replyId,
            postId,
            authorId: user.uid,
            authorName,
            authorRole: 'student',
            body,
            createdAt: serverTimestamp(),
          });
          await updateDoc(doc(db, 'forum_posts', postId), {
            repliesCount: parentPost.repliesCount + 1,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.CREATE,
            `forum_posts/${postId}/replies/${replyId}`,
          );
        }
      }
    }
  };

  // Mentor Messaging handlers
  const handleStartMentorThread = async (
    mentor: VerifiedMentor,
    startupTitle: string,
  ): Promise<string> => {
    const existing = allThreads.find((t) => t.mentorId === mentor.id);
    if (existing) return existing.id;

    const id = makeCleanId('thread');
    const now = new Date().toISOString();
    const studentName = (user?.displayName || 'Young Founder').slice(0, 60);
    const introMsg: MentorMessage = {
      id: makeCleanId('msg'),
      threadId: id,
      senderId: mentor.id,
      senderName: mentor.name,
      senderRole: 'mentor',
      body: `Hi! I am ${mentor.name} (${mentor.specialty}). Tell me about "${startupTitle}" and what step you are working on next.`,
      createdAt: now,
    };

    const newThread: MentorThread = {
      id,
      studentId: user?.uid ?? 'guest_founder',
      studentName,
      mentorId: mentor.id,
      mentorName: mentor.name,
      startupTitle: startupTitle.slice(0, 80),
      lastMessage: introMsg.body.slice(0, 200),
      status: 'active',
      createdAt: now,
      updatedAt: now,
      messages: [introMsg],
    };

    const next = [newThread, ...localThreads];
    setLocalThreads(next);
    localStorage.setItem(LOCAL_THREADS_KEY, JSON.stringify(next));

    if (user && user.emailVerified) {
      try {
        await setDoc(doc(db, 'mentor_threads', id), {
          id,
          studentId: user.uid,
          studentName,
          mentorId: mentor.id,
          mentorName: mentor.name,
          startupTitle: startupTitle.slice(0, 80),
          lastMessage: introMsg.body.slice(0, 200),
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `mentor_threads/${id}`);
      }
    }

    return id;
  };

  const handleSendMessage = async (threadId: string, body: string) => {
    const msgId = makeCleanId('msg');
    const senderName = (user?.displayName || 'Young Founder').slice(0, 60);
    const msg: MentorMessage = {
      id: msgId,
      threadId,
      senderId: user?.uid ?? 'guest_founder',
      senderName,
      senderRole: 'student',
      body,
      createdAt: new Date().toISOString(),
    };

    setLocalThreads((prev) => {
      const next = prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              lastMessage: body.slice(0, 200),
              updatedAt: new Date().toISOString(),
              messages: [...(t.messages ?? []), msg],
            }
          : t,
      );
      localStorage.setItem(LOCAL_THREADS_KEY, JSON.stringify(next));
      return next;
    });

    const target = allThreads.find((t) => t.id === threadId);
    if (user && user.emailVerified && target && !target.isSeeded) {
      try {
        await setDoc(doc(db, 'mentor_threads', threadId, 'messages', msgId), {
          id: msgId,
          threadId,
          senderId: user.uid,
          senderName,
          senderRole: 'student',
          body,
          createdAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'mentor_threads', threadId), {
          lastMessage: body.slice(0, 200),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.CREATE,
          `mentor_threads/${threadId}/messages/${msgId}`,
        );
      }
    }
  };

  // Account-to-Account Live Chat handlers
  const handleStartAccountChat = async (
    partner: CommunityAccount,
    topic = 'Founder Live Chat',
  ): Promise<string | null> => {
    if (!user || !user.emailVerified || partner.uid === user.uid) return null;

    try {
      const chatId = buildAccountChatId(user.uid, partner.uid);
      const chatRef = doc(db, 'account_chats', chatId);
      const snap = await getDoc(chatRef);

      if (!snap.exists()) {
        const selfAccount = communityAccounts.find((a) => a.uid === user.uid);
        const rawSelfName = (
          selfAccount?.displayName ||
          user.displayName ||
          'Young Founder'
        ).trim();
        const selfName =
          rawSelfName.length >= 2 ? rawSelfName.slice(0, 60) : 'Young Founder';
        const selfRole: 'student' | 'mentor' = selfAccount?.role ?? 'student';

        const rawPartnerName = (partner.displayName || 'Founder').trim();
        const partnerName =
          rawPartnerName.length >= 2 ? rawPartnerName.slice(0, 60) : 'Founder';
        const partnerRole: 'student' | 'mentor' = partner.role ?? 'student';

        const cleanTopic =
          topic.trim().length >= 2
            ? topic.trim().slice(0, 80)
            : 'Founder Live Chat';

        const isSelfFirst = user.uid < partner.uid;
        await setDoc(chatRef, {
          id: chatId,
          participantAId: isSelfFirst ? user.uid : partner.uid,
          participantAName: isSelfFirst ? selfName : partnerName,
          participantARole: isSelfFirst ? selfRole : partnerRole,
          participantBId: isSelfFirst ? partner.uid : user.uid,
          participantBName: isSelfFirst ? partnerName : selfName,
          participantBRole: isSelfFirst ? partnerRole : selfRole,
          topic: cleanTopic,
          lastMessage: '',
          lastSenderId: user.uid,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setPreselectedAccountChatId(chatId);
      return chatId;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'account_chats');
      return null;
    }
  };

  const handleSendAccountMessage = async (chatId: string, body: string) => {
    if (!user || !user.emailVerified) return;
    const cleanBody = body.trim().slice(0, 1000);
    if (!cleanBody) return;

    const msgId = makeCleanId('amsg');
    const selfAccount = communityAccounts.find((a) => a.uid === user.uid);
    const rawName = (
      selfAccount?.displayName ||
      user.displayName ||
      'Young Founder'
    ).trim();
    const senderName =
      rawName.length >= 2 ? rawName.slice(0, 60) : 'Young Founder';
    const senderRole: 'student' | 'mentor' = selfAccount?.role ?? 'student';

    try {
      await setDoc(doc(db, 'account_chats', chatId, 'messages', msgId), {
        id: msgId,
        chatId,
        senderId: user.uid,
        senderName,
        senderRole,
        body: cleanBody,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'account_chats', chatId), {
        lastMessage: cleanBody.slice(0, 200),
        lastSenderId: user.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `account_chats/${chatId}/messages/${msgId}`,
      );
    }
  };

  const handleSignIn = async () => {
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch {
      // Popup closed or blocked
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await signOutAccount();
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-50/60 via-slate-50 to-emerald-50/40 dark:from-indigo-950/25 dark:via-slate-950 dark:to-slate-950 text-slate-900 dark:text-slate-100 pb-20 md:pb-0">
          <HeaderNav
            activeTab={activeTab}
            onSelectTab={navigateToTab}
            onOpenLaunchModal={() => setShowLaunchModal(true)}
          />

          <WorkspaceBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            totalSearchHits={totalSearchHits}
            searchBreakdown={searchBreakdown}
            activeTab={activeTab}
            onSelectTab={navigateToTab}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
            isOnline={isOnline}
            offlineSavedCount={offlineIds.size}
            onJumpOfflineLibrary={() => {
              const prevIdx = TAB_ORDER.indexOf(activeTab);
              const nextIdx = TAB_ORDER.indexOf('resources');
              setTabDirection(nextIdx >= prevIdx ? 1 : -1);
              setResourcesInitialFilter('offline');
              setActiveTab('resources');
            }}
            user={user}
            authLoading={authLoading}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
          />

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 overflow-x-clip">
            <AnimatePresence mode="wait" custom={tabDirection}>
              <motion.div
                key={activeTab}
                custom={tabDirection}
                initial={{ opacity: 0, x: tabDirection * 24, scale: 0.99 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: tabDirection * -20, scale: 0.99 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeTab === 'showcase' && (
                  <ShowcaseView
                    startups={allStartups}
                    searchQuery={searchQuery}
                    cheeredIds={cheeredIds}
                    currentOwnerId={user?.uid ?? 'guest_founder'}
                    onCheerStartup={handleCheerStartup}
                    onUpdateStartupStage={handleUpdateStartupStage}
                    onOpenLaunchModal={() => setShowLaunchModal(true)}
                    onNavigateTab={navigateToTab}
                    onOpenStartupMentorHelp={(title) => {
                      const prevIdx = TAB_ORDER.indexOf(activeTab);
                      const nextIdx = TAB_ORDER.indexOf('mentorship');
                      setTabDirection(nextIdx >= prevIdx ? 1 : -1);
                      setPreselectedStartupTitle(title);
                      setMentorshipInitialSubTab('messages');
                      setActiveTab('mentorship');
                    }}
                    onMessageFounderAccount={async (
                      founderUid,
                      founderName,
                      startupTitle,
                    ) => {
                      const matched = communityAccounts.find(
                        (a) => a.uid === founderUid,
                      );
                      const partner: CommunityAccount = matched ?? {
                        uid: founderUid,
                        displayName: founderName,
                        role: 'student',
                        xp: 0,
                        visibility: 'public',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                      };
                      const chatId = await handleStartAccountChat(
                        partner,
                        startupTitle,
                      );
                      const prevIdx = TAB_ORDER.indexOf(activeTab);
                      const nextIdx = TAB_ORDER.indexOf('mentorship');
                      setTabDirection(nextIdx >= prevIdx ? 1 : -1);
                      setMentorshipInitialSubTab('account-chat');
                      if (chatId) setPreselectedAccountChatId(chatId);
                      setActiveTab('mentorship');
                    }}
                    founderLevel={progressSummary.level}
                    founderLevelTitle={progressSummary.levelTitle}
                    resourcesCount={RESOURCE_LIBRARY.length}
                    mentorsCount={VERIFIED_MENTORS.length}
                  />
                )}

                {activeTab === 'study' && (
                  <StudyView
                    chapters={STUDY_CHAPTERS}
                    completedLessonIds={completedLessonIds}
                    searchQuery={searchQuery}
                    onToggleLessonComplete={handleToggleLessonComplete}
                  />
                )}

                {activeTab === 'resources' && (
                  <ResourcesView
                    resources={RESOURCE_LIBRARY}
                    searchQuery={searchQuery}
                    offlineIds={offlineIds}
                    templateDrafts={templateDrafts}
                    onToggleOffline={handleToggleOffline}
                    onSaveAllOffline={handleSaveAllOffline}
                    onSaveDraft={handleSaveDraft}
                    initialFilter={resourcesInitialFilter}
                  />
                )}

                {activeTab === 'tracker' && (
                  <TrackerView
                    milestones={FOUNDER_MILESTONES}
                    badges={GAMIFIED_BADGES}
                    completedMilestoneIds={completedMilestoneIds}
                    earnedBadgeIds={earnedBadgeIds}
                    activeGoalNote={activeGoalNote}
                    onToggleMilestone={handleToggleMilestone}
                    onGoalNoteChange={handleGoalNoteChange}
                  />
                )}

                {activeTab === 'mentorship' && (
                  <MentorshipView
                    posts={allForumPosts}
                    mentors={VERIFIED_MENTORS}
                    threads={allThreads}
                    communityAccounts={communityAccounts}
                    accountChats={allAccountChats}
                    currentUserId={user?.uid ?? null}
                    searchQuery={searchQuery}
                    initialSubTab={mentorshipInitialSubTab}
                    preselectedStartupTitle={preselectedStartupTitle}
                    preselectedAccountChatId={preselectedAccountChatId}
                    onCreatePost={handleCreatePost}
                    onAddReply={handleAddReply}
                    onStartMentorThread={handleStartMentorThread}
                    onSendMessage={handleSendMessage}
                    onStartAccountChat={handleStartAccountChat}
                    onSendAccountMessage={handleSendAccountMessage}
                    onActivePostChange={setActivePostId}
                    onActiveThreadChange={setActiveThreadId}
                    onActiveAccountChatChange={setActiveAccountChatId}
                    onSignIn={handleSignIn}
                    isSignedIn={!!user}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="hidden md:block border-t border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8 text-xs text-slate-500 dark:text-slate-400">
              <span>SproutFounders · Kids&apos; Entrepreneurship Studio</span>
              <span>Offline-ready resources · Multi-device sync via Google Sign-In</span>
            </div>
          </footer>

          <AnimatePresence>
            {showLaunchModal && (
              <LaunchStartupModal
                defaultFounderName={user?.displayName || ''}
                onClose={() => setShowLaunchModal(false)}
                onSubmit={handleLaunchStartup}
              />
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
