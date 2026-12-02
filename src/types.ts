export type StartupCategory =
  | 'Eco & Sustainability'
  | 'Hardware & Tech'
  | 'Food & Crafts'
  | 'Community & EdTech';

export type StartupStage =
  | 'Idea Spark'
  | 'Prototype'
  | 'First Customers'
  | 'Pitch Ready';

export type FounderAgeGroup = 'Ages 8-10' | 'Ages 11-13' | 'Ages 14-17';

export type ForumTopic =
  | 'Pricing & Money'
  | 'Building Prototypes'
  | 'Pitching'
  | 'Marketing & Customers';

export type AppTab = 'showcase' | 'study' | 'resources' | 'tracker' | 'mentorship';

export interface StartupProject {
  id: string;
  ownerId: string;
  founderName: string;
  founderAgeGroup: FounderAgeGroup;
  title: string;
  tagline: string;
  description: string;
  category: StartupCategory;
  stage: StartupStage;
  imageUrl?: string;
  cheersCount: number;
  visibility: 'public';
  createdAt: string;
  updatedAt: string;
  isSeeded?: boolean;
}

export interface ResourceItem {
  id: string;
  title: string;
  summary: string;
  kind: 'guide' | 'template';
  category: string;
  ageLevel: string;
  readMinutes: number;
  sections: {
    heading: string;
    body: string;
    checklist?: string[];
  }[];
  templateFields?: {
    label: string;
    placeholder: string;
  }[];
}

export interface MilestoneItem {
  id: string;
  stage: StartupStage;
  title: string;
  description: string;
  xpReward: number;
  skillArea: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  criteriaLabel: string;
  accent: 'cobalt' | 'emerald' | 'amber' | 'rose';
  iconName: 'sprout' | 'compass' | 'wrench' | 'users' | 'megaphone' | 'trophy';
}

export interface ForumReply {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorRole: 'student' | 'mentor';
  body: string;
  createdAt: string;
}

export interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: 'student' | 'mentor';
  title: string;
  body: string;
  topic: ForumTopic;
  status: 'open' | 'answered';
  repliesCount: number;
  visibility: 'public';
  createdAt: string;
  updatedAt: string;
  replies?: ForumReply[];
  isSeeded?: boolean;
}

export interface VerifiedMentor {
  id: string;
  name: string;
  specialty: string;
  organization: string;
  bio: string;
  availability: string;
  avatarUrl?: string;
  initials: string;
  accentColor: string;
}

export interface MentorMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderRole: 'student' | 'mentor';
  body: string;
  createdAt: string;
}

export interface MentorThread {
  id: string;
  studentId: string;
  studentName: string;
  mentorId: string;
  mentorName: string;
  startupTitle: string;
  lastMessage: string;
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
  messages?: MentorMessage[];
  isSeeded?: boolean;
}

export interface FounderProgressState {
  completedMilestoneIds: string[];
  earnedBadgeIds: string[];
  completedLessonIds?: string[];
  xp: number;
  activeGoalNote: string;
  updatedAt: string;
}

export type MentorshipSubTab = 'forum' | 'account-chat' | 'messages';

export interface CommunityAccount {
  uid: string;
  displayName: string;
  role: 'student' | 'mentor';
  bio?: string;
  xp: number;
  visibility: 'public';
  createdAt: string;
  updatedAt: string;
}

export interface AccountChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderRole: 'student' | 'mentor';
  body: string;
  createdAt: string;
}

export interface AccountChat {
  id: string;
  participantAId: string;
  participantAName: string;
  participantARole: 'student' | 'mentor';
  participantBId: string;
  participantBName: string;
  participantBRole: 'student' | 'mentor';
  topic: string;
  lastMessage: string;
  lastSenderId: string;
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
  messages?: AccountChatMessage[];
}

export type StudyChapterAccent = 'amber' | 'cobalt' | 'emerald' | 'violet' | 'rose';

export interface StudyDefinition {
  term: string;
  meaning: string;
  kidExample: string;
}

export interface StudyKeyTerm {
  term: string;
  explanation: string;
}

export interface StudyDetailSection {
  heading: string;
  explanation: string;
  actionStep: string;
}

export interface StudyQuickCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyLesson {
  id: string;
  lessonNumber: string;
  title: string;
  summary: string;
  ageLevel: string;
  readMinutes: number;
  coreDefinition: StudyDefinition;
  keyTerms: StudyKeyTerm[];
  details: StudyDetailSection[];
  kidScenario: {
    ventureName: string;
    story: string;
  };
  quickCheck: StudyQuickCheck;
}

export interface StudyChapter {
  id: string;
  chapterNumber: number;
  title: string;
  subtitle: string;
  accent: StudyChapterAccent;
  lessons: StudyLesson[];
}

