import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  MessageSquare,
  Send,
  ShieldCheck,
  Plus,
  ChevronDown,
  ChevronUp,
  Lock,
  Users,
  Radio,
  LogIn,
  Search,
} from 'lucide-react';
import type {
  AccountChat,
  CommunityAccount,
  ForumPost,
  ForumTopic,
  MentorThread,
  MentorshipSubTab,
  VerifiedMentor,
} from '../types';
import {
  BLUEPRINT_CONSTRAINTS,
  FORUM_TOPICS,
  filterCommunityAccounts,
  getChatPartner,
  searchAndFilterForum,
  validateForumPostPayload,
  validateMessagePayload,
} from '../utils/founderLogic';
import { SafeImage } from './SafeImage';

interface MentorshipViewProps {
  posts: ForumPost[];
  mentors: VerifiedMentor[];
  threads: MentorThread[];
  communityAccounts: CommunityAccount[];
  accountChats: AccountChat[];
  currentUserId: string | null;
  searchQuery: string;
  initialSubTab?: MentorshipSubTab;
  preselectedStartupTitle?: string | null;
  preselectedAccountChatId?: string | null;
  onCreatePost: (input: {
    title: string;
    body: string;
    topic: ForumTopic;
  }) => Promise<void>;
  onAddReply: (postId: string, body: string) => Promise<void>;
  onStartMentorThread: (
    mentor: VerifiedMentor,
    startupTitle: string,
  ) => Promise<string>;
  onSendMessage: (threadId: string, body: string) => Promise<void>;
  onStartAccountChat: (
    partner: CommunityAccount,
    topic?: string,
  ) => Promise<string | null>;
  onSendAccountMessage: (chatId: string, body: string) => Promise<void>;
  onActivePostChange?: (postId: string | null) => void;
  onActiveThreadChange?: (threadId: string | null) => void;
  onActiveAccountChatChange?: (chatId: string | null) => void;
  onSignIn: () => void;
  isSignedIn: boolean;
}

const TOPIC_COLOR_MAP: Record<ForumTopic, string> = {
  'Pricing & Money': 'text-emerald-700 dark:text-emerald-400',
  'Building Prototypes': 'text-blue-700 dark:text-sky-400',
  Pitching: 'text-violet-700 dark:text-violet-400',
  'Marketing & Customers': 'text-amber-700 dark:text-amber-400',
};

export const MentorshipView: React.FC<MentorshipViewProps> = ({
  posts,
  mentors,
  threads,
  communityAccounts,
  accountChats,
  currentUserId,
  searchQuery,
  initialSubTab = 'forum',
  preselectedStartupTitle,
  preselectedAccountChatId,
  onCreatePost,
  onAddReply,
  onStartMentorThread,
  onSendMessage,
  onStartAccountChat,
  onSendAccountMessage,
  onActivePostChange,
  onActiveThreadChange,
  onActiveAccountChatChange,
  onSignIn,
  isSignedIn,
}) => {
  const [subTab, setSubTab] = useState<MentorshipSubTab>(initialSubTab);
  const [selectedTopic, setSelectedTopic] = useState<ForumTopic | 'All'>('All');
  const [expandedPostId, setExpandedPostId] = useState<string | null>(
    posts[0]?.id ?? null,
  );
  const [showAskForm, setShowAskForm] = useState(false);

  // Ask form state
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postTopic, setPostTopic] = useState<ForumTopic>('Pricing & Money');
  const [postError, setPostError] = useState<string | null>(null);
  const [submittingPost, setSubmittingPost] = useState(false);

  // Reply state
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Mentor Messages state
  const [activeThreadId, setActiveThreadId] = useState<string>(
    threads[0]?.id ?? '',
  );
  const [messageInput, setMessageInput] = useState(
    preselectedStartupTitle
      ? `Hi! Could you share feedback on "${preselectedStartupTitle}"?`
      : '',
  );
  const [messageError, setMessageError] = useState<string | null>(null);

  // Account-to-Account Live Chat state
  const [peerSearch, setPeerSearch] = useState('');
  const [activeAccountChatId, setActiveAccountChatId] = useState<string>(
    preselectedAccountChatId ?? accountChats[0]?.id ?? '',
  );
  const [accountMessageInput, setAccountMessageInput] = useState('');
  const [accountMessageError, setAccountMessageError] = useState<string | null>(
    null,
  );
  const [startingChatUid, setStartingChatUid] = useState<string | null>(null);
  const accountChatEndRef = useRef<HTMLDivElement | null>(null);

  const filteredPosts = searchAndFilterForum(posts, searchQuery, selectedTopic);
  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0] ?? null;
  const activeAccountChat =
    accountChats.find((c) => c.id === activeAccountChatId) ??
    accountChats[0] ??
    null;
  const filteredAccounts = filterCommunityAccounts(
    communityAccounts,
    currentUserId,
    peerSearch || searchQuery,
  );

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (preselectedAccountChatId) {
      setActiveAccountChatId(preselectedAccountChatId);
      setSubTab('account-chat');
    }
  }, [preselectedAccountChatId]);

  useEffect(() => {
    onActivePostChange?.(expandedPostId);
  }, [expandedPostId, onActivePostChange]);

  useEffect(() => {
    onActiveThreadChange?.(activeThread?.id ?? null);
  }, [activeThread?.id, onActiveThreadChange]);

  useEffect(() => {
    onActiveAccountChatChange?.(activeAccountChat?.id ?? null);
  }, [activeAccountChat?.id, onActiveAccountChatChange]);

  useEffect(() => {
    accountChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeAccountChat?.messages?.length]);

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateForumPostPayload({
      title: postTitle,
      body: postBody,
      topic: postTopic,
    });
    if (err) {
      setPostError(err);
      return;
    }
    setPostError(null);
    setSubmittingPost(true);
    try {
      await onCreatePost({
        title: postTitle.trim(),
        body: postBody.trim(),
        topic: postTopic,
      });
      setPostTitle('');
      setPostBody('');
      setShowAskForm(false);
    } finally {
      setSubmittingPost(false);
    }
  };

  const handleSendReply = async (postId: string) => {
    const body = (replyDrafts[postId] ?? '').trim();
    const err = validateMessagePayload(body);
    if (err) return;
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
    await onAddReply(postId, body);
  };

  const handleMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread) return;
    const err = validateMessagePayload(messageInput);
    if (err) {
      setMessageError(err);
      return;
    }
    setMessageError(null);
    const body = messageInput.trim();
    setMessageInput('');
    await onSendMessage(activeThread.id, body);
  };

  const handleAccountMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAccountChat) return;
    const err = validateMessagePayload(accountMessageInput);
    if (err) {
      setAccountMessageError(err);
      return;
    }
    setAccountMessageError(null);
    const body = accountMessageInput.trim();
    setAccountMessageInput('');
    await onSendAccountMessage(activeAccountChat.id, body);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Mentorship Forum &amp; Live Account Chat
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Ask practical questions in the community forum, chat live from your account to another founder or mentor account, or message verified studio mentors.
          </p>
        </div>

        {/* Sub-view switcher */}
        <div
          role="tablist"
          aria-label="Mentorship workspace mode"
          className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 self-start gap-1"
        >
          <motion.button
            type="button"
            role="tab"
            aria-selected={subTab === 'forum'}
            whileTap={{ scale: 0.96 }}
            onClick={() => setSubTab('forum')}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              subTab === 'forum'
                ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Community Forum ({posts.length})
          </motion.button>
          <motion.button
            type="button"
            role="tab"
            aria-selected={subTab === 'account-chat'}
            whileTap={{ scale: 0.96 }}
            onClick={() => setSubTab('account-chat')}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              subTab === 'account-chat'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Account Chat ({accountChats.length})
          </motion.button>
          <motion.button
            type="button"
            role="tab"
            aria-selected={subTab === 'messages'}
            whileTap={{ scale: 0.96 }}
            onClick={() => setSubTab('messages')}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              subTab === 'messages'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Mentor Messages ({threads.length})
          </motion.button>
        </div>
      </div>

      {subTab === 'forum' ? (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 p-1.5 border border-slate-200/70 dark:border-slate-800">
              {(['All', ...FORUM_TOPICS] as const).map((topic) => {
                const active = selectedTopic === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSelectedTopic(topic)}
                    className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setShowAskForm((v) => !v)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:from-rose-500 hover:to-pink-500 transition-colors whitespace-nowrap self-start"
            >
              <Plus className="w-4 h-4" />
              {showAskForm ? 'Close Form' : 'Ask a Question'}
            </motion.button>
          </div>

          <AnimatePresence>
            {showAskForm && (
              <motion.form
                initial={{ opacity: 0, y: -10, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.99 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                onSubmit={handleSubmitPost}
                className="rounded-2xl border border-rose-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
              >
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Post a Question for Mentors &amp; Peers
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="forum-question-title"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Question Title
                  </label>
                  <input
                    id="forum-question-title"
                    type="text"
                    required
                    maxLength={BLUEPRINT_CONSTRAINTS.forumTitleMax}
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder="e.g. How much should I charge for handmade sticker packs?"
                    className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="forum-question-topic"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Topic
                  </label>
                  <select
                    id="forum-question-topic"
                    value={postTopic}
                    onChange={(e) => setPostTopic(e.target.value as ForumTopic)}
                    className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                  >
                    {FORUM_TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="forum-question-body"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Details &amp; Context
                </label>
                <textarea
                  id="forum-question-body"
                  rows={3}
                  required
                  maxLength={BLUEPRINT_CONSTRAINTS.forumBodyMax}
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  placeholder="Share what you have tried so far, your supply cost, or what surprised you..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                />
              </div>

              {postError && (
                <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {postError}
                </p>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAskForm(false)}
                  className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPost}
                  className="min-h-[40px] rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submittingPost ? 'Posting...' : 'Publish Question'}
                </button>
              </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Forum Threads */}
          {filteredPosts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                No forum questions match your filter
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Ask a new question above to get tailored advice from verified mentors.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPosts.map((post, idx) => {
                const isExpanded = expandedPostId === post.id;
                const replies = post.replies ?? [];
                return (
                  <motion.article
                    key={post.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: Math.min(idx * 0.04, 0.2) }}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`font-semibold ${TOPIC_COLOR_MAP[post.topic]}`}>
                          {post.topic}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Asked by {post.authorName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {replies.length || post.repliesCount} replies
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {!post.isSeeded &&
                          currentUserId &&
                          post.authorId !== currentUserId &&
                          post.authorId !== 'guest_founder' && (
                            <button
                              type="button"
                              onClick={async () => {
                                const matchingAcc = communityAccounts.find(
                                  (a) => a.uid === post.authorId,
                                );
                                const target: CommunityAccount = matchingAcc ?? {
                                  uid: post.authorId,
                                  displayName: post.authorName,
                                  role: post.authorRole,
                                  xp: 0,
                                  visibility: 'public',
                                  createdAt: post.createdAt,
                                  updatedAt: post.updatedAt,
                                };
                                const chatId = await onStartAccountChat(
                                  target,
                                  post.title.slice(0, 80),
                                );
                                if (chatId) {
                                  setActiveAccountChatId(chatId);
                                  setSubTab('account-chat');
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
                            >
                              <MessageSquare className="w-3 h-3" />
                              Chat with {post.authorName}
                            </button>
                          )}

                        <span
                          className={`text-xs font-semibold ${
                            post.status === 'answered'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {post.status === 'answered' ? 'Mentor Answered' : 'Open'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedPostId(isExpanded ? null : post.id)
                      }
                      aria-expanded={isExpanded}
                      className="mt-2 flex w-full items-start justify-between gap-4 text-left"
                    >
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {post.title}
                      </h3>
                      <span className="mt-1 shrink-0 text-slate-400">
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5" />
                        ) : (
                          <ChevronDown className="w-5 h-5" />
                        )}
                      </span>
                    </button>

                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {post.body}
                    </p>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                          className="mt-5 space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4"
                        >
                          {replies.map((reply) => (
                            <div
                              key={reply.id}
                              className="rounded-xl bg-slate-50 dark:bg-slate-950/70 p-4 border border-slate-100 dark:border-slate-800"
                            >
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  {reply.authorName}
                                </span>
                                {reply.authorRole === 'mentor' && (
                                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    Verified Mentor
                                  </span>
                                )}
                              </div>
                              <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                                {reply.body}
                              </p>
                            </div>
                          ))}

                          <div className="flex gap-2">
                            <label htmlFor={`reply-${post.id}`} className="sr-only">
                              Write a reply to {post.title}
                            </label>
                            <input
                              id={`reply-${post.id}`}
                              type="text"
                              maxLength={BLUEPRINT_CONSTRAINTS.messageBodyMax}
                              value={replyDrafts[post.id] ?? ''}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [post.id]: e.target.value,
                                }))
                              }
                              placeholder="Share a helpful tip or follow-up..."
                              className="flex-1 min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                            />
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleSendReply(post.id)}
                              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 px-4 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-blue-600 dark:hover:bg-sky-300 transition-colors"
                            >
                              <Send className="w-3.5 h-3.5" />
                              Reply
                            </motion.button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      ) : subTab === 'account-chat' ? (
        /* Live Account-to-Account Chat Forum */
        !isSignedIn ? (
          <section
            aria-label="Account Live Chat Sign In"
            className="relative overflow-hidden rounded-2xl border border-emerald-200 dark:border-slate-800 bg-gradient-to-br from-emerald-50/80 via-white to-sky-50/70 dark:from-emerald-950/25 dark:via-slate-900 dark:to-slate-900 p-8 sm:p-10 text-center"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500"
            />
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
              <Users className="w-6 h-6" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
              Sign In to Chat Live with Other Accounts
            </h2>
            <p className="mt-2 mx-auto max-w-lg text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Connect your Google account to appear in the founder directory and exchange real-time live messages directly from one account to another across devices.
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={onSignIn}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-emerald-500 hover:to-teal-500 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              Sign In with Google to Chat
            </motion.button>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Connected Accounts & Active Account Chats */}
            <div className="lg:col-span-5 space-y-5">
              <section
                aria-labelledby="connected-accounts-heading"
                className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500"
                />
                <div className="flex items-center justify-between gap-2 pt-1 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h2
                    id="connected-accounts-heading"
                    className="font-display text-base font-bold text-slate-900 dark:text-white"
                  >
                    Connected Accounts
                  </h2>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <Radio className="w-3.5 h-3.5" />
                    {filteredAccounts.length} Available
                  </span>
                </div>

                <div className="relative mt-3">
                  <label htmlFor="account-directory-search" className="sr-only">
                    Find another founder or mentor account
                  </label>
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                  />
                  <input
                    id="account-directory-search"
                    type="search"
                    value={peerSearch}
                    onChange={(e) => setPeerSearch(e.target.value)}
                    placeholder="Find an account by name or role..."
                    className="w-full min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                {filteredAccounts.length === 0 ? (
                  <p className="mt-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 p-3.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    No other signed-in accounts match right now. Sign in with another Google account on another browser or device and it will appear here automatically.
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800 max-h-[250px] overflow-y-auto">
                    {filteredAccounts.map((acc) => {
                      const initials = acc.displayName
                        .split(/\s+/)
                        .map((part) => part[0] ?? '')
                        .join('')
                        .slice(0, 2)
                        .toUpperCase();
                      return (
                        <div
                          key={acc.uid}
                          className="flex items-center justify-between gap-3 py-3 first:pt-2 last:pb-0"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold text-white ${
                                acc.role === 'mentor'
                                  ? 'bg-gradient-to-br from-blue-600 to-indigo-600'
                                  : 'bg-gradient-to-br from-emerald-500 to-teal-600'
                              }`}
                            >
                              {initials || 'SF'}
                            </div>
                            <div className="min-w-0">
                              <p className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                                {acc.displayName}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {acc.role === 'mentor'
                                  ? 'Verified Mentor'
                                  : 'Student Founder'}{' '}
                                ·{' '}
                                <span className="font-mono tabular-nums">
                                  {acc.xp} XP
                                </span>
                              </p>
                            </div>
                          </div>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.95 }}
                            disabled={startingChatUid === acc.uid}
                            onClick={async () => {
                              setStartingChatUid(acc.uid);
                              try {
                                const chatId = await onStartAccountChat(
                                  acc,
                                  'Founder Live Chat',
                                );
                                if (chatId) setActiveAccountChatId(chatId);
                              } finally {
                                setStartingChatUid(null);
                              }
                            }}
                            className="min-h-[34px] shrink-0 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 whitespace-nowrap"
                          >
                            {startingChatUid === acc.uid
                              ? 'Opening...'
                              : 'Live Chat'}
                          </motion.button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section
                aria-labelledby="account-chats-heading"
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
              >
                <h2
                  id="account-chats-heading"
                  className="font-display text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800"
                >
                  Your Live Account Chats
                </h2>

                {accountChats.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    Click Live Chat next to any connected account above to start a conversation.
                  </p>
                ) : (
                  <div className="mt-1 divide-y divide-slate-100 dark:divide-slate-800">
                    {accountChats.map((chat) => {
                      const partner = currentUserId
                        ? getChatPartner(chat, currentUserId)
                        : {
                            uid: chat.participantBId,
                            name: chat.participantBName,
                            role: chat.participantBRole,
                          };
                      const selected = activeAccountChat?.id === chat.id;
                      return (
                        <button
                          key={chat.id}
                          type="button"
                          onClick={() => setActiveAccountChatId(chat.id)}
                          className={`w-full text-left py-3 px-2.5 -mx-2.5 rounded-xl transition-colors ${
                            selected
                              ? 'bg-emerald-50/90 dark:bg-emerald-950/40'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                              {partner.name}
                            </span>
                            <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                              {partner.role === 'mentor' ? 'Mentor' : 'Founder'}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 truncate">
                            {chat.lastMessage
                              ? `${
                                  chat.lastSenderId === currentUserId
                                    ? 'You: '
                                    : ''
                                }${chat.lastMessage}`
                              : `Topic: ${chat.topic}`}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            {/* Right Column: Real-Time Account-to-Account Chat Window */}
            <section
              aria-label="Live Account Conversation"
              className="lg:col-span-7 relative overflow-hidden flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 h-[540px]"
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500"
              />
              {activeAccountChat && currentUserId ? (
                (() => {
                  const partner = getChatPartner(
                    activeAccountChat,
                    currentUserId,
                  );
                  const messages = activeAccountChat.messages ?? [];
                  return (
                    <>
                      <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-5 py-4 pt-5">
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                              {partner.name}
                            </h2>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                              <Radio className="w-3.5 h-3.5" />
                              Real-time Account Sync
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {partner.role === 'mentor'
                              ? 'Verified Mentor'
                              : 'Student Founder'}{' '}
                            · Topic: {activeAccountChat.topic}
                          </p>
                        </div>
                      </div>

                      <div className="flex-1 space-y-3 p-5 overflow-y-auto max-h-[390px]">
                        {messages.length === 0 ? (
                          <div className="flex h-full flex-col items-center justify-center text-center py-8">
                            <MessageSquare className="w-7 h-7 text-emerald-500" />
                            <p className="mt-2 font-display text-sm font-semibold text-slate-900 dark:text-white">
                              Start a live conversation with {partner.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                              Messages sent here appear immediately on {partner.name}&apos;s account across devices.
                            </p>
                          </div>
                        ) : (
                          messages.map((msg) => {
                            const isSelf = msg.senderId === currentUserId;
                            return (
                              <motion.div
                                key={msg.id}
                                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{
                                  duration: 0.18,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                className={`flex flex-col ${
                                  isSelf ? 'items-end' : 'items-start'
                                }`}
                              >
                                <div
                                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                                    isSelf
                                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                                  }`}
                                >
                                  <p className="text-[11px] font-semibold opacity-80 mb-1">
                                    {isSelf ? 'You' : msg.senderName}
                                  </p>
                                  <p>{msg.body}</p>
                                </div>
                              </motion.div>
                            );
                          })
                        )}
                        <div ref={accountChatEndRef} />
                      </div>

                      <form
                        onSubmit={handleAccountMessageSubmit}
                        className="border-t border-slate-200 dark:border-slate-800 p-4"
                      >
                        {accountMessageError && (
                          <p className="mb-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                            {accountMessageError}
                          </p>
                        )}
                        <div className="flex items-center gap-2.5">
                          <label
                            htmlFor="account-live-chat-input"
                            className="sr-only"
                          >
                            Message {partner.name}
                          </label>
                          <input
                            id="account-live-chat-input"
                            type="text"
                            maxLength={BLUEPRINT_CONSTRAINTS.messageBodyMax}
                            value={accountMessageInput}
                            onChange={(e) =>
                              setAccountMessageInput(e.target.value)
                            }
                            placeholder={`Send a live message to ${partner.name}...`}
                            className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-600 focus:outline-none"
                          />
                          <motion.button
                            type="submit"
                            whileTap={{ scale: 0.96 }}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2 text-sm font-semibold text-white hover:from-emerald-500 hover:to-teal-500 transition-colors"
                          >
                            <Send className="w-4 h-4" />
                            Send
                          </motion.button>
                        </div>
                      </form>
                    </>
                  );
                })()
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                  <Users className="w-8 h-8 text-emerald-500" />
                  <p className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                    Choose an account to start live chatting
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                    Select any connected founder or mentor account on the left to open a real-time synchronized chat thread.
                  </p>
                </div>
              )}
            </section>
          </div>
        )
      ) : (
        /* Verified Mentor Messaging Studio */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Verified Mentors & Active Threads */}
          <div className="lg:col-span-5 space-y-5">
            <section
              aria-labelledby="verified-mentors-heading"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <h2
                  id="verified-mentors-heading"
                  className="font-display text-base font-bold text-slate-900 dark:text-white"
                >
                  Verified Mentors
                </h2>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Background Checked
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {mentors.map((mentor) => (
                  <div
                    key={mentor.id}
                    className="flex items-start gap-3.5 py-3.5 first:pt-3 last:pb-0"
                  >
                    {mentor.avatarUrl ? (
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl">
                        <SafeImage
                          src={mentor.avatarUrl}
                          alt={mentor.name}
                          title={mentor.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold text-white"
                        style={{ backgroundColor: mentor.accentColor }}
                      >
                        {mentor.initials}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                          {mentor.name}
                        </h3>
                        <button
                          type="button"
                          onClick={async () => {
                            const id = await onStartMentorThread(
                              mentor,
                              preselectedStartupTitle || 'My Venture Plan',
                            );
                            setActiveThreadId(id);
                          }}
                          className="min-h-[34px] rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
                        >
                          Message
                        </button>
                      </div>
                      <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                        {mentor.specialty}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                        {mentor.bio}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section
              aria-labelledby="threads-heading"
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
            >
              <h2
                id="threads-heading"
                className="font-display text-base font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800"
              >
                Your Private Threads
              </h2>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {threads.map((thread) => {
                  const selected = activeThread?.id === thread.id;
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => setActiveThreadId(thread.id)}
                      className={`w-full text-left py-3 px-2 -mx-2 rounded-xl transition-colors ${
                        selected
                          ? 'bg-blue-50/80 dark:bg-blue-950/40'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                          {thread.mentorName}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {thread.startupTitle}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 truncate">
                        {thread.lastMessage}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column: Active 1-on-1 Secure Conversation */}
          <section
            aria-label="Mentor Conversation"
            className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 h-[520px]"
          >
            {activeThread ? (
              <>
                <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {activeThread.mentorName}
                      </h2>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        <Lock className="w-3 h-3" />
                        Private 1-on-1
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Topic: {activeThread.startupTitle}
                      {!isSignedIn && ' · Sign in via Sync Devices for multi-device cloud history'}
                    </p>
                  </div>
                </div>

                <div className="flex-1 space-y-3 p-5 overflow-y-auto max-h-[380px]">
                  {(activeThread.messages ?? []).map((msg) => {
                    const isStudent = msg.senderRole === 'student';
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className={`flex flex-col ${
                          isStudent ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                            isStudent
                              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          <p className="text-[11px] font-semibold opacity-80 mb-1">
                            {msg.senderName}
                          </p>
                          <p>{msg.body}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleMessageSubmit}
                  className="border-t border-slate-200 dark:border-slate-800 p-4"
                >
                  {messageError && (
                    <p className="mb-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
                      {messageError}
                    </p>
                  )}
                  <div className="flex items-center gap-2.5">
                    <label htmlFor="mentor-chat-input" className="sr-only">
                      Message {activeThread.mentorName}
                    </label>
                    <input
                      id="mentor-chat-input"
                      type="text"
                      maxLength={BLUEPRINT_CONSTRAINTS.messageBodyMax}
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder={`Message ${activeThread.mentorName}...`}
                      className="flex-1 min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      Send
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <MessageSquare className="w-8 h-8 text-slate-400" />
                <p className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-white">
                  Choose a verified mentor to start messaging
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
