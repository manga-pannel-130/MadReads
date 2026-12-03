export type ReadingStatus = 'want_to_read' | 'reading' | 'completed' | 'dnf';

export interface Book {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  pageCount: number;
  currentPage: number;
  status: ReadingStatus;
  rating?: number; // 1-5
  review?: string;
  tags?: string[];
  genre: string;
  notes?: string;
  dateStarted?: string;
  dateCompleted?: string;
  isVerified?: boolean;
  verificationProofUrl?: string;
  verificationScore?: number;
  verificationQuestions?: { question: string; answer: string }[];
}

export type ThemeId = 'cozy' | 'cute' | 'flower' | 'space' | 'horror' | 'scifi';
export type ThemeMode = 'light' | 'dark';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  accentColor: string;
  mascotVariant: 'hearth' | 'cyber' | 'astro' | 'phantom' | 'sprout' | 'botanist';
  mascotName: string;
  mascotSubtitle: string;
  isUnlocked: boolean;
  unlockCostPoints?: number;
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  email: string;
  phone?: string;
  avatar: string;
  photoUrl?: string;
  isOfficialAdmin?: boolean;
  readingInterests: string[];
  currentStreak: number;
  longestStreak: number;
  points: number;
  totalBooksRead: number;
  totalPagesRead: number;
  badgesObtained: string[];
  followedUserIds: string[];
  joinedAt: string;
  activeTheme: ThemeId;
  themeMode: ThemeMode;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  authorPhotoUrl?: string;
  authorEmail?: string;
  isOfficialAdmin?: boolean;
  type: 'progress' | 'recommendation' | 'review' | 'readathon_finish';
  content: string;
  bookAttached?: {
    id: string;
    title: string;
    author: string;
    coverUrl: string;
    genre: string;
    pageCount: number;
    rating?: number;
  };
  pagesLogged?: number;
  likesCount: number;
  likedBy?: string[];
  isLiked: boolean;
  comments: {
    id: string;
    authorId?: string;
    authorName: string;
    authorEmail?: string;
    isOfficialAdmin?: boolean;
    text: string;
    timestamp: string;
  }[];
  commentsCount?: number;
  timestamp: string;
  createdAt?: string;
}

export interface ReadingTask {
  id: string;
  title: string;
  description: string;
  points: number;
  current: number;
  target: number;
  unit: string;
  isCompleted: boolean;
  category: 'daily' | 'streak' | 'milestone' | 'community';
}

export interface DigitalBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'task' | 'volume' | 'streak' | 'readathon' | 'verification';
  unlocked: boolean;
  unlockedAt?: string;
  pointsReward: number;
  requirement: string;
}

export interface ReadathonLeaderboardEntry {
  id: string;
  name: string;
  avatar: string;
  photoUrl?: string;
  isOfficialAdmin?: boolean;
  booksFinished: number;
  pagesRead: number;
  isVerified: boolean;
  streak: number;
  lastActive: string;
}

export interface Readathon {
  id: string;
  title: string;
  theme: string;
  badgeName: string;
  badgeIcon: string;
  startDate: string;
  endDate: string;
  daysRemaining: number;
  goalBooks: number;
  participantsCount: number;
  isJoined: boolean;
  userProgressBooks: number;
  userProgressPages: number;
  description: string;
  leaderboard: ReadathonLeaderboardEntry[];
  type: 'monthly' | 'yearly' | 'custom_friends';
  creatorName?: string;
  antiCheatTier: 'strict' | 'standard';
}

export interface ReadingSession {
  id: string;
  bookId: string;
  bookTitle: string;
  durationMinutes: number;
  pagesRead: number;
  date: string;
  ambientSound: string;
}
