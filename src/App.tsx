/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Smartphone,
  Maximize2,
  Flame,
  Volume2,
  Gift,
} from 'lucide-react';
import confetti from 'canvas-confetti';

import {
  Book,
  Readathon,
  DigitalBadge,
  ReadingStatus,
  UserProfile,
  CommunityPost,
  ReadingTask,
  ThemeId,
  ThemeMode,
} from './types';
import {
  DEFAULT_USER,
  INITIAL_USER_BOOKS,
  INITIAL_READATHONS,
  INITIAL_POSTS,
  INITIAL_TASKS,
  INITIAL_BADGES,
} from './data/initialData';
import { Navigation, ActiveTab } from './components/Navigation';
import { MadReadsLogo } from './components/MadReadsLogo';
import { DashboardView } from './components/DashboardView';
import { LibraryView } from './components/LibraryView';
import { CommunityFeed } from './components/CommunityFeed';
import { ReadathonsView } from './components/ReadathonsView';
import { TasksAndAccountView } from './components/TasksAndAccountView';
import { BookDetailModal } from './components/BookDetailModal';
import { BookSearchModal } from './components/BookSearchModal';
import { ReadingTimerModal } from './components/ReadingTimerModal';
import { AntiCheatModal } from './components/AntiCheatModal';
import { ReadingWrappedModal } from './components/ReadingWrappedModal';
import { AuthOnboardingModal } from './components/AuthOnboardingModal';
import { MascotChatModal } from './components/MascotChatModal';
import { getThemeStyles } from './theme/themes';
import { SearchBookResult } from './services/bookApi';
import {
  auth,
  onAuthStateChanged,
  fbSignOut,
  testConnection,
  subscribeCommunityPosts,
  subscribePublicReaders,
  upsertPublicReaderProfile,
  PublicReaderProfile,
  createCommunityPost,
  toggleLikePost,
  addCommentToPost,
  deleteCommunityPost,
  isOfficialAdminEmail,
} from './services/firebase';

const DATA_VERSION = 'v3_clean';

function ensureCleanStorageMigration() {
  try {
    if (localStorage.getItem('madreads_data_version') !== DATA_VERSION) {
      localStorage.removeItem('madreads_tasks');
      localStorage.removeItem('madreads_badges');
      localStorage.removeItem('madreads_readathons');
      localStorage.removeItem('madreads_posts');
      localStorage.removeItem('madreads_searches');

      const savedUser = localStorage.getItem('madreads_user');
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          const isLegacyFake =
            parsed.name === 'Alex Reader' ||
            parsed.email === 'alex.reads@gmail.com' ||
            parsed.id === 'u-current';
          if (isLegacyFake) {
            localStorage.removeItem('madreads_user');
          } else {
            // Strip unearned fake streaks/badges from older builds
            const cleaned: UserProfile = {
              ...DEFAULT_USER,
              ...parsed,
              currentStreak: 0,
              longestStreak: 0,
              badgesObtained: [],
              points: parsed.email ? 50 : 0,
            };
            localStorage.setItem('madreads_user', JSON.stringify(cleaned));
          }
        } catch {
          localStorage.removeItem('madreads_user');
        }
      }
      localStorage.setItem('madreads_data_version', DATA_VERSION);
    }
  } catch {
    // Ignore storage access errors
  }
}

ensureCleanStorageMigration();

export default function App() {
  // User Profile state with localStorage persistence
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('madreads_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.name === 'Alex Reader' || parsed.email === 'alex.reads@gmail.com') {
          return DEFAULT_USER;
        }
        return { ...DEFAULT_USER, ...parsed };
      }
      return DEFAULT_USER;
    } catch {
      return DEFAULT_USER;
    }
  });

  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() => {
    try {
      return localStorage.getItem('madreads_onboarded') === 'true';
    } catch {
      return false;
    }
  });

  // User's personal books (clean initial state, zero fake reads)
  const [books, setBooks] = useState<Book[]>(() => {
    try {
      const saved = localStorage.getItem('madreads_books');
      return saved ? JSON.parse(saved) : INITIAL_USER_BOOKS;
    } catch {
      return INITIAL_USER_BOOKS;
    }
  });

  // Community posts (real Firestore posts)
  const [posts, setPosts] = useState<CommunityPost[]>(() => {
    try {
      const saved = localStorage.getItem('madreads_posts');
      return saved ? JSON.parse(saved) : INITIAL_POSTS;
    } catch {
      return INITIAL_POSTS;
    }
  });

  // Real discoverable readers from Firestore
  const [publicReaders, setPublicReaders] = useState<PublicReaderProfile[]>([]);

  // Tasks with points rewards
  const [tasks, setTasks] = useState<ReadingTask[]>(() => {
    try {
      const saved = localStorage.getItem('madreads_tasks');
      return saved ? JSON.parse(saved) : INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  });

  // Readathons (Monthly, Yearly, Friend readathons)
  const [readathons, setReadathons] = useState<Readathon[]>(() => {
    try {
      const saved = localStorage.getItem('madreads_readathons');
      return saved ? JSON.parse(saved) : INITIAL_READATHONS;
    } catch {
      return INITIAL_READATHONS;
    }
  });

  // Badges gallery
  const [badges, setBadges] = useState<DigitalBadge[]>(() => {
    try {
      const saved = localStorage.getItem('madreads_badges');
      return saved ? JSON.parse(saved) : INITIAL_BADGES;
    } catch {
      return INITIAL_BADGES;
    }
  });

  // Search History for recommendation engine
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('madreads_searches');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isPhoneFrame, setIsPhoneFrame] = useState(false);

  // Modals state
  const [selectedBookForModal, setSelectedBookForModal] = useState<Book | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState('');
  const [isTimerOpen, setIsTimerOpen] = useState(false);
  const [isAntiCheatOpen, setIsAntiCheatOpen] = useState(false);
  const [isWrappedOpen, setIsWrappedOpen] = useState(false);
  const [isMascotChatOpen, setIsMascotChatOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(!hasCompletedOnboarding);
  const [targetReadathonId, setTargetReadathonId] = useState<string>(readathons[0]?.id || '');

  // Theme resolution
  const themeStyles = getThemeStyles(user.activeTheme, user.themeMode);

  // Helper to unlock a badge cleanly (updates both badges gallery & user.badgesObtained)
  const unlockBadge = useCallback((badgeId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setBadges((prev) =>
      prev.map((b) =>
        b.id === badgeId && !b.unlocked ? { ...b, unlocked: true, unlockedAt: today } : b
      )
    );
    setUser((prev) => {
      if (prev.badgesObtained.includes(badgeId)) return prev;
      return {
        ...prev,
        badgesObtained: [...prev.badgesObtained, badgeId],
      };
    });
  }, []);

  // Helper to advance a specific task and cascade milestone updates
  const advanceTaskProgress = useCallback(
    (taskId: string, incrementAmount: number, setExact?: number) => {
      let earnedPoints = 0;
      let shouldUnlock10 = false;
      let shouldUnlock20 = false;

      setTasks((prev) => {
        const updated = prev.map((t) => {
          if (t.id !== taskId) return t;
          const nextCurrent =
            typeof setExact === 'number'
              ? Math.min(t.target, setExact)
              : Math.min(t.target, t.current + incrementAmount);
          const nowCompleted = t.isCompleted || nextCurrent >= t.target;
          if (nowCompleted && !t.isCompleted) {
            earnedPoints += t.points;
          }
          return {
            ...t,
            current: nextCurrent,
            isCompleted: nowCompleted,
          };
        });

        const completedCount = updated.filter(
          (t) => t.isCompleted && t.category !== 'milestone'
        ).length;

        return updated.map((t) => {
          if (t.id === 'task-5') {
            const c = Math.min(t.target, completedCount);
            const done = t.isCompleted || c >= t.target;
            if (done && !t.isCompleted) {
              earnedPoints += t.points;
              shouldUnlock10 = true;
            }
            return { ...t, current: c, isCompleted: done };
          }
          if (t.id === 'task-6') {
            const c = Math.min(t.target, completedCount);
            const done = t.isCompleted || c >= t.target;
            if (done && !t.isCompleted) {
              earnedPoints += t.points;
              shouldUnlock20 = true;
            }
            return { ...t, current: c, isCompleted: done };
          }
          return t;
        });
      });

      if (earnedPoints > 0) {
        setUser((prev) => ({ ...prev, points: prev.points + earnedPoints }));
      }
      if (shouldUnlock10) unlockBadge('badge-task-milestone-10');
      if (shouldUnlock20) unlockBadge('badge-task-milestone-20');
    },
    [unlockBadge]
  );

  // Local storage synchronization
  useEffect(() => {
    try {
      localStorage.setItem('madreads_user', JSON.stringify(user));
    } catch (e) {
      console.warn('User storage sync error', e);
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('madreads_books', JSON.stringify(books));
    } catch (e) {
      console.warn('Books storage sync error', e);
    }
  }, [books]);

  useEffect(() => {
    try {
      localStorage.setItem('madreads_posts', JSON.stringify(posts));
    } catch (e) {
      console.warn('Posts storage sync error', e);
    }
  }, [posts]);

  useEffect(() => {
    try {
      localStorage.setItem('madreads_tasks', JSON.stringify(tasks));
    } catch (e) {
      console.warn('Tasks storage sync error', e);
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem('madreads_badges', JSON.stringify(badges));
    } catch (e) {
      console.warn('Badges storage sync error', e);
    }
  }, [badges]);

  useEffect(() => {
    try {
      localStorage.setItem('madreads_readathons', JSON.stringify(readathons));
    } catch (e) {
      console.warn('Readathons storage sync error', e);
    }
  }, [readathons]);

  useEffect(() => {
    try {
      localStorage.setItem('madreads_searches', JSON.stringify(recentSearches));
    } catch (e) {
      console.warn('Search storage sync error', e);
    }
  }, [recentSearches]);

  // Real-time Firestore subscriptions (posts & discoverable readers) + Auth sync
  useEffect(() => {
    testConnection();

    const unsubscribePosts = subscribeCommunityPosts((livePosts) => {
      setPosts(livePosts);
    });

    const unsubscribeReaders = subscribePublicReaders((liveReaders) => {
      setPublicReaders(liveReaders);
    });

    const unsubscribeAuth = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const isAdmin = isOfficialAdminEmail(fbUser.email);
        setUser((prev) => {
          const resolvedName = fbUser.displayName || (prev.name !== 'Reader' ? prev.name : 'Reader');
          const resolvedHandle =
            prev.handle && prev.handle !== '@reader'
              ? prev.handle
              : `@${resolvedName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'reader'}`;
          return {
            ...prev,
            id: fbUser.uid,
            name: resolvedName,
            handle: resolvedHandle,
            email: fbUser.email || prev.email,
            photoUrl: prev.photoUrl || fbUser.photoURL || undefined,
            avatar: isAdmin ? '👑' : prev.avatar,
            isOfficialAdmin: isAdmin,
          };
        });
      }
    });

    return () => {
      unsubscribePosts();
      unsubscribeReaders();
      unsubscribeAuth();
    };
  }, []);

  // Sync signed-in user's non-PII public profile to Firestore for Community Search
  useEffect(() => {
    const fbUid = auth.currentUser?.uid;
    if (!fbUid || user.id !== fbUid) return;

    upsertPublicReaderProfile({
      id: user.id,
      name: user.name || 'Reader',
      handle: user.handle || '@reader',
      avatar: user.avatar || '🐛',
      photoUrl: user.photoUrl,
      isOfficialAdmin: Boolean(user.isOfficialAdmin),
      readingInterests: user.readingInterests,
      currentStreak: user.currentStreak,
    }).catch((err) => console.warn('Public profile sync skipped:', err));
  }, [
    user.id,
    user.name,
    user.handle,
    user.avatar,
    user.photoUrl,
    user.isOfficialAdmin,
    user.readingInterests,
    user.currentStreak,
  ]);

  // Auth / Onboarding completion
  const handleOnboardingComplete = (profile: Partial<UserProfile>) => {
    setUser((prev) => ({
      ...prev,
      ...profile,
    }));
    setHasCompletedOnboarding(true);
    localStorage.setItem('madreads_onboarded', 'true');
    unlockBadge('badge-welcome');
    setIsAuthOpen(false);
    confetti({ particleCount: 50, spread: 60 });
  };

  // Profile updates (e.g. photo upload/remove)
  const handleUpdateProfile = (updated: Partial<UserProfile>) => {
    setUser((prev) => ({
      ...prev,
      ...updated,
    }));
  };

  // Sign out cleanly
  const handleSignOut = async () => {
    try {
      if (auth.currentUser) {
        await fbSignOut(auth);
      }
    } catch (e) {
      console.warn('Sign out error:', e);
    }
    setUser(DEFAULT_USER);
    setHasCompletedOnboarding(false);
    localStorage.removeItem('madreads_onboarded');
    setIsAuthOpen(true);
  };

  // Theme Switcher handler
  const handleUpdateTheme = (themeId: ThemeId, mode: ThemeMode) => {
    setUser((prev) => ({
      ...prev,
      activeTheme: themeId,
      themeMode: mode,
    }));
  };

  // Book actions
  const handleAddBookToShelf = (newBookData: Omit<Book, 'id'>, initialStatus: ReadingStatus) => {
    const newBook: Book = {
      ...newBookData,
      id: `book-${Date.now()}`,
      status: initialStatus,
    };
    setBooks((prev) => [newBook, ...prev]);
    confetti({ particleCount: 30, spread: 45 });
  };

  const handleSelectBook = (book: Book) => {
    setSelectedBookForModal(book);
    setIsDetailModalOpen(true);
  };

  const handleSelectRecommendedBook = (rec: SearchBookResult) => {
    const foundExisting = books.find((b) => b.title.toLowerCase() === rec.title.toLowerCase());
    if (foundExisting) {
      setSelectedBookForModal(foundExisting);
    } else {
      const tempBook: Book = {
        id: `temp-${Date.now()}`,
        title: rec.title,
        author: rec.author,
        coverUrl: rec.coverUrl,
        pageCount: rec.pageCount || 320,
        currentPage: 0,
        status: 'want_to_read',
        genre: rec.genre,
        notes: rec.description,
      };
      setSelectedBookForModal(tempBook);
    }
    setIsDetailModalOpen(true);
  };

  const handleUpdatePageProgress = (bookId: string, newPage: number) => {
    const existingBook = books.find((b) => b.id === bookId);
    if (!existingBook) return;

    const clamped = Math.min(existingBook.pageCount, Math.max(0, newPage));
    const deltaPages = Math.max(0, clamped - existingBook.currentPage);
    const updatedBooks = books.map((b) => {
      if (b.id !== bookId) return b;
      const isCompleted = clamped >= b.pageCount;
      return {
        ...b,
        currentPage: clamped,
        status: isCompleted ? ('completed' as ReadingStatus) : b.status,
        dateCompleted: isCompleted ? new Date().toISOString().split('T')[0] : b.dateCompleted,
      };
    });

    setBooks(updatedBooks);

    setSelectedBookForModal((curr) => {
      if (curr && curr.id === bookId) {
        const isCompleted = clamped >= curr.pageCount;
        return {
          ...curr,
          currentPage: clamped,
          status: isCompleted ? 'completed' : curr.status,
        };
      }
      return curr;
    });

    const completedCount = updatedBooks.filter((b) => b.status === 'completed').length;

    if (deltaPages > 0) {
      setUser((prev) => {
        const nextStreak = prev.currentStreak === 0 ? 1 : prev.currentStreak;
        const nextLongest = Math.max(prev.longestStreak, nextStreak);
        return {
          ...prev,
          totalPagesRead: prev.totalPagesRead + deltaPages,
          totalBooksRead: completedCount,
          currentStreak: nextStreak,
          longestStreak: nextLongest,
        };
      });

      setReadathons((prev) =>
        prev.map((r) =>
          r.isJoined ? { ...r, userProgressPages: r.userProgressPages + deltaPages } : r
        )
      );

      advanceTaskProgress('task-1', deltaPages);
    } else {
      setUser((prev) => ({ ...prev, totalBooksRead: completedCount }));
    }

    if (completedCount >= 10) unlockBadge('badge-volume-10');
    if (completedCount >= 20) unlockBadge('badge-volume-20');
    if (completedCount >= 30) unlockBadge('badge-volume-30');
  };

  const handleUpdateStatus = (bookId: string, newStatus: ReadingStatus) => {
    const updatedBooks = books.map((b) => {
      if (b.id !== bookId) return b;
      return {
        ...b,
        status: newStatus,
        currentPage: newStatus === 'completed' ? b.pageCount : b.currentPage,
        dateCompleted: newStatus === 'completed' ? new Date().toISOString().split('T')[0] : b.dateCompleted,
      };
    });
    setBooks(updatedBooks);
    setSelectedBookForModal((curr) =>
      curr && curr.id === bookId
        ? {
            ...curr,
            status: newStatus,
            currentPage: newStatus === 'completed' ? curr.pageCount : curr.currentPage,
          }
        : curr
    );

    const completedCount = updatedBooks.filter((b) => b.status === 'completed').length;
    setUser((prev) => ({ ...prev, totalBooksRead: completedCount }));
    if (completedCount >= 10) unlockBadge('badge-volume-10');
    if (completedCount >= 20) unlockBadge('badge-volume-20');
    if (completedCount >= 30) unlockBadge('badge-volume-30');
  };

  const handleUpdateReview = (bookId: string, rating: number, review: string) => {
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, rating, review } : b))
    );
    setSelectedBookForModal((curr) => (curr && curr.id === bookId ? { ...curr, rating, review } : curr));
  };

  const handleDeleteBook = (bookId: string) => {
    setBooks((prev) => prev.filter((b) => b.id !== bookId));
  };

  // Real Firestore Community Post Creation
  const handleCreatePost = async (
    postData: Omit<CommunityPost, 'id' | 'likesCount' | 'isLiked' | 'comments' | 'timestamp'>
  ) => {
    const isAdmin = Boolean(user.isOfficialAdmin || isOfficialAdminEmail(user.email));
    try {
      await createCommunityPost({
        authorId: user.id,
        authorName: user.name || 'Reader',
        authorHandle: user.handle || '@reader',
        authorAvatar: isAdmin ? '👑' : (user.avatar || '🐛'),
        authorPhotoUrl: user.photoUrl,
        isOfficialAdmin: isAdmin,
        type: postData.type,
        content: postData.content,
        bookAttached: postData.bookAttached,
        pagesLogged: postData.pagesLogged,
      });

      setUser((prev) => ({
        ...prev,
        points: prev.points + 40,
      }));
      advanceTaskProgress('task-3', 1);
      confetti({ particleCount: 35, spread: 50 });
    } catch (e) {
      console.warn('Fallback to local post creation if network error:', e);
      const newPost: CommunityPost = {
        ...postData,
        id: `p-${Date.now()}`,
        authorPhotoUrl: user.photoUrl,
        isOfficialAdmin: isAdmin,
        likesCount: 0,
        isLiked: false,
        comments: [],
        timestamp: 'Just now',
      };
      setPosts((prev) => [newPost, ...prev]);
      advanceTaskProgress('task-3', 1);
    }
  };

  const handleToggleFollow = (authorId: string) => {
    setUser((prev) => {
      const isFollowing = prev.followedUserIds.includes(authorId);
      return {
        ...prev,
        followedUserIds: isFollowing
          ? prev.followedUserIds.filter((id) => id !== authorId)
          : [...prev.followedUserIds, authorId],
      };
    });
  };

  const handleLikePost = async (postId: string) => {
    const targetPost = posts.find((p) => p.id === postId);
    if (!targetPost) return;
    const currentlyLiked = Boolean(targetPost.isLiked);

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          isLiked: !currentlyLiked,
          likesCount: currentlyLiked ? Math.max(0, p.likesCount - 1) : p.likesCount + 1,
        };
      })
    );

    try {
      await toggleLikePost(postId, user.id, currentlyLiked);
    } catch (e) {
      console.warn('Could not persist like to Firestore:', e);
    }
  };

  const handleAddComment = async (postId: string, text: string) => {
    const isAdmin = Boolean(user.isOfficialAdmin || isOfficialAdminEmail(user.email));
    const commentObj = {
      id: `c-${Date.now()}`,
      authorId: user.id,
      authorName: user.name,
      isOfficialAdmin: isAdmin,
      text,
      timestamp: 'Just now',
    };

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: [...(p.comments || []), commentObj],
        };
      })
    );

    try {
      await addCommentToPost(postId, commentObj);
    } catch (e) {
      console.warn('Could not persist comment to Firestore:', e);
    }
  };

  const handleDeletePost = async (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    try {
      await deleteCommunityPost(postId);
    } catch (e) {
      console.warn('Could not delete post from Firestore:', e);
    }
  };

  // Task Completion & Points awarding
  const handleCompleteTask = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.isCompleted) return;
    advanceTaskProgress(taskId, 0, task.target);
  };

  // Anti-Cheat Verification Completion
  const handleVerificationSuccess = (
    bookId: string,
    readathonId: string,
    score: number,
    questions: { question: string; answer: string }[]
  ) => {
    const verifiedBook = books.find((b) => b.id === bookId);
    const updatedBooks = books.map((b) =>
      b.id === bookId
        ? {
            ...b,
            isVerified: true,
            verificationScore: score,
            verificationQuestions: questions,
            status: 'completed' as ReadingStatus,
            currentPage: b.pageCount,
            dateCompleted: new Date().toISOString().split('T')[0],
          }
        : b
    );
    setBooks(updatedBooks);

    const addedPages = verifiedBook
      ? Math.max(0, verifiedBook.pageCount - verifiedBook.currentPage)
      : 0;

    let reachedMonthlyChampion = false;

    setReadathons((prev) =>
      prev.map((r) => {
        if (r.id !== readathonId) return r;
        const newFinished = r.userProgressBooks + 1;
        const newPages = r.userProgressPages + (verifiedBook?.pageCount || 0);
        if (r.id === 'readathon-monthly-october' && newFinished >= 4) {
          reachedMonthlyChampion = true;
        }

        const hasEntry = r.leaderboard.some((u) => u.id === user.id);
        const updatedLeaderboard = hasEntry
          ? r.leaderboard.map((u) =>
              u.id === user.id
                ? {
                    ...u,
                    booksFinished: newFinished,
                    pagesRead: newPages,
                    isVerified: true,
                    lastActive: 'Just now',
                  }
                : u
            )
          : [
              ...r.leaderboard,
              {
                id: user.id,
                name: user.name || 'Reader',
                avatar: user.avatar || '🐛',
                photoUrl: user.photoUrl,
                isOfficialAdmin: user.isOfficialAdmin,
                booksFinished: newFinished,
                pagesRead: newPages,
                isVerified: true,
                streak: user.currentStreak,
                lastActive: 'Just now',
              },
            ];

        return {
          ...r,
          userProgressBooks: newFinished,
          userProgressPages: newPages,
          leaderboard: updatedLeaderboard.sort((a, b) => b.booksFinished - a.booksFinished),
        };
      })
    );

    const completedCount = updatedBooks.filter((b) => b.status === 'completed').length;

    setUser((prev) => ({
      ...prev,
      points: prev.points + 150,
      totalBooksRead: completedCount,
      totalPagesRead: prev.totalPagesRead + addedPages,
    }));

    unlockBadge('badge-verified-reader');
    if (reachedMonthlyChampion) unlockBadge('badge-october-champion');
    if (completedCount >= 10) unlockBadge('badge-volume-10');
    if (completedCount >= 20) unlockBadge('badge-volume-20');
    if (completedCount >= 30) unlockBadge('badge-volume-30');
  };

  const handleJoinReadathon = (readathonId: string) => {
    setReadathons((prev) =>
      prev.map((r) => (r.id === readathonId ? { ...r, isJoined: true } : r))
    );
    confetti({ particleCount: 40, spread: 50 });
  };

  const handleCreateFriendReadathon = (newReadathon: Partial<Readathon>) => {
    const fresh: Readathon = {
      ...(newReadathon as Readathon),
      id: `fr-${Date.now()}`,
    };
    setReadathons((prev) => [fresh, ...prev]);
    confetti({ particleCount: 50, spread: 60 });
  };

  const currentReadingBooks = books.filter((b) => b.status === 'reading');

  return (
    <div className={`min-h-screen ${themeStyles.bgApp} ${themeStyles.textPrimary} flex flex-col items-center justify-start selection:bg-cyan-500/30 transition-colors duration-200`}>
      {/* Top App Bar with Logo & Actions */}
      <header className="w-full bg-stone-900/95 backdrop-blur-md border-b border-stone-800 px-4 py-2.5 flex items-center justify-between text-xs z-30 shrink-0 sticky top-0">
        <div className="flex items-center gap-2.5">
          <MadReadsLogo size={34} showText={false} />
          <div>
            <h1 className="font-serif font-bold text-sm tracking-tight text-white leading-none">
              MadReads
            </h1>
            <span className="text-[10px] text-stone-400">Community Book Tracker</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Flame Streak badge */}
          <div
            onClick={() => setActiveTab('account')}
            className="flex items-center gap-1 bg-amber-500/20 border border-amber-500/40 text-amber-400 px-2.5 py-1 rounded-full cursor-pointer hover:bg-amber-500/30 transition-colors"
            title="Current reading streak"
          >
            <Flame className="w-3.5 h-3.5 fill-amber-400" />
            <span className="font-mono font-bold text-[11px]">{user.currentStreak}d</span>
          </div>

          {/* Reading Nook & Ambient Sounds */}
          <button
            onClick={() => setIsTimerOpen(true)}
            className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 border border-stone-700 flex items-center justify-center text-cyan-400 transition-colors"
            title="Launch Reading Nook & Offline Ambience"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          {/* Reading Wrapped */}
          <button
            onClick={() => setIsWrappedOpen(true)}
            className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 border border-stone-700 flex items-center justify-center text-amber-400 transition-colors"
            title="Open Reading Wrapped Stories"
          >
            <Gift className="w-4 h-4" />
          </button>

          {/* Mobile phone frame toggle */}
          <button
            onClick={() => setIsPhoneFrame(!isPhoneFrame)}
            className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 border border-stone-700 flex items-center justify-center text-stone-300 transition-colors"
            title="Toggle between Phone Mockup and Full Screen"
          >
            {isPhoneFrame ? <Maximize2 className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Container: responsive layout or phone frame */}
      <div
        className={`w-full transition-all duration-300 flex-1 flex flex-col ${
          isPhoneFrame
            ? 'max-w-[420px] my-6 rounded-[44px] shadow-2xl border-[10px] border-stone-900 overflow-hidden min-h-[820px] relative'
            : 'max-w-2xl min-h-screen relative shadow-xs'
        }`}
      >
        {/* Phone Frame Status Bar */}
        {isPhoneFrame && (
          <div className="bg-stone-950 text-stone-300 text-[10px] px-6 py-1 flex justify-between items-center shrink-0 border-b border-stone-900">
            <span>9:41</span>
            <div className="w-16 h-3 bg-stone-850 rounded-full mx-auto" />
            <div className="flex items-center gap-1">
              <span>5G</span>
              <span>100%</span>
            </div>
          </div>
        )}

        {/* Scrollable Content Body */}
        <main className="flex-1 p-4 overflow-y-auto">
          {/* Tab 1: Dashboard */}
          {activeTab === 'dashboard' && (
            <DashboardView
              user={user}
              currentReadingBooks={currentReadingBooks}
              recentSearches={recentSearches}
              readathons={readathons}
              themeStyles={themeStyles}
              onOpenSearch={(query) => {
                if (query) {
                  setRecentSearches((prev) => [query, ...prev.filter((q) => q !== query)].slice(0, 5));
                  setSearchInitialQuery(query);
                } else {
                  setSearchInitialQuery('');
                }
                setIsSearchOpen(true);
              }}
              onSelectBook={handleSelectBook}
              onSelectRecommendedBook={handleSelectRecommendedBook}
              onNavigateToReadathons={() => setActiveTab('readathons')}
              onNavigateToTimer={() => setIsTimerOpen(true)}
            />
          )}

          {/* Tab 2: Your Library */}
          {activeTab === 'library' && (
            <LibraryView
              books={books}
              onSelectBook={handleSelectBook}
              onUpdateProgress={handleUpdatePageProgress}
              onUpdateStatus={handleUpdateStatus}
              onOpenTimerForBook={() => setIsTimerOpen(true)}
              onOpenSearchModal={() => {
                setSearchInitialQuery('');
                setIsSearchOpen(true);
              }}
            />
          )}

          {/* Tab 3: Community Feed */}
          {activeTab === 'community' && (
            <CommunityFeed
              posts={posts}
              publicReaders={publicReaders}
              currentUser={user}
              followedUserIds={user.followedUserIds}
              userBooks={books}
              onToggleFollow={handleToggleFollow}
              onLikePost={handleLikePost}
              onAddComment={handleAddComment}
              onCreatePost={handleCreatePost}
              onDeletePost={handleDeletePost}
              onAddBookToShelf={handleAddBookToShelf}
              onSelectBook={handleSelectBook}
            />
          )}

          {/* Tab 4: Readathons */}
          {activeTab === 'readathons' && (
            <ReadathonsView
              readathons={readathons}
              badges={badges}
              books={books}
              currentUser={user}
              onOpenAntiCheatModal={(rId) => {
                setTargetReadathonId(rId);
                setIsAntiCheatOpen(true);
              }}
              onJoinReadathon={handleJoinReadathon}
              onCreateFriendReadathon={handleCreateFriendReadathon}
            />
          )}

          {/* Tab 5: Account & Tasks */}
          {activeTab === 'account' && (
            <TasksAndAccountView
              user={user}
              tasks={tasks}
              badges={badges}
              onCompleteTask={handleCompleteTask}
              onUpdateTheme={handleUpdateTheme}
              onOpenAuth={() => setIsAuthOpen(true)}
              onSignOut={handleSignOut}
              onUpdateProfile={handleUpdateProfile}
            />
          )}
        </main>

        {/* Bottom 5-Tab Navigation */}
        <Navigation
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          unreadReadathonsCount={readathons.filter((r) => !r.isJoined).length}
        />
      </div>

      {/* Modals & Dialogs */}
      <BookDetailModal
        book={selectedBookForModal}
        isOpen={isDetailModalOpen}
        isOnShelf={
          selectedBookForModal ? books.some((b) => b.id === selectedBookForModal.id) : true
        }
        onClose={() => setIsDetailModalOpen(false)}
        onAddBookToShelf={(bookData, status) => {
          handleAddBookToShelf(bookData, status);
          setIsDetailModalOpen(false);
        }}
        onUpdatePage={handleUpdatePageProgress}
        onUpdateStatus={handleUpdateStatus}
        onUpdateReview={handleUpdateReview}
        onDeleteBook={handleDeleteBook}
        onShareToCommunity={(book) => {
          handleCreatePost({
            authorId: user.id,
            authorName: user.name,
            authorHandle: user.handle,
            authorAvatar: user.avatar,
            authorPhotoUrl: user.photoUrl,
            isOfficialAdmin: Boolean(user.isOfficialAdmin),
            type: 'recommendation',
            content: `I'm tracking "${book.title}" on MadReads! Rating: ${book.rating || 5}/5 stars. Truly worth adding to your shelf!`,
            bookAttached: {
              id: book.id,
              title: book.title,
              author: book.author,
              coverUrl: book.coverUrl,
              genre: book.genre,
              pageCount: book.pageCount,
              rating: book.rating || 5,
            },
          });
        }}
        onOpenTimer={() => setIsTimerOpen(true)}
      />

      <BookSearchModal
        isOpen={isSearchOpen}
        initialQuery={searchInitialQuery}
        onClose={() => setIsSearchOpen(false)}
        onAddBook={handleAddBookToShelf}
        existingBookTitles={books.map((b) => b.title)}
      />

      <ReadingTimerModal
        isOpen={isTimerOpen}
        onClose={() => setIsTimerOpen(false)}
        books={books}
        themeId={user.activeTheme}
        themeMode={user.themeMode}
        onSaveSession={(bId, mins, pages) => {
          if (bId) {
            const target = books.find((b) => b.id === bId);
            if (target) {
              handleUpdatePageProgress(bId, target.currentPage + pages);
            }
          }
          setUser((prev) => {
            const nextStreak = prev.currentStreak === 0 ? 1 : prev.currentStreak;
            return {
              ...prev,
              points: prev.points + 25,
              currentStreak: nextStreak,
              longestStreak: Math.max(prev.longestStreak, nextStreak),
            };
          });
          advanceTaskProgress('task-2', Math.max(1, mins));
        }}
      />

      <AntiCheatModal
        isOpen={isAntiCheatOpen}
        onClose={() => setIsAntiCheatOpen(false)}
        books={books}
        activeReadathon={readathons.find((r) => r.id === targetReadathonId) || readathons[0]}
        themeId={user.activeTheme}
        themeMode={user.themeMode}
        onVerificationSuccess={handleVerificationSuccess}
      />

      <ReadingWrappedModal
        isOpen={isWrappedOpen}
        onClose={() => setIsWrappedOpen(false)}
        books={books}
        badges={badges}
        user={user}
      />

      <AuthOnboardingModal
        isOpen={isAuthOpen}
        canClose={hasCompletedOnboarding}
        onClose={() => setIsAuthOpen(false)}
        onComplete={handleOnboardingComplete}
      />

      <MascotChatModal
        isOpen={isMascotChatOpen}
        onClose={() => setIsMascotChatOpen(false)}
        streakDays={user.currentStreak}
        currentBookTitle={currentReadingBooks[0]?.title}
        themeId={user.activeTheme}
      />
    </div>
  );
}

