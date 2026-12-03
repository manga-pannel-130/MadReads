import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trophy,
  ShieldCheck,
  Flame,
  Users,
  Calendar,
  Award,
  CheckCircle2,
  Share2,
  Plus,
  Sparkles,
  Lock,
  Globe,
  UserCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Readathon, DigitalBadge, Book, UserProfile, ReadathonLeaderboardEntry } from '../types';

interface ReadathonsViewProps {
  readathons: Readathon[];
  badges: DigitalBadge[];
  books: Book[];
  currentUser: UserProfile;
  onOpenAntiCheatModal: (readathonId: string) => void;
  onJoinReadathon: (readathonId: string) => void;
  onCreateFriendReadathon: (newReadathon: Partial<Readathon>) => void;
}

export const ReadathonsView: React.FC<ReadathonsViewProps> = ({
  readathons,
  badges,
  books,
  currentUser,
  onOpenAntiCheatModal,
  onJoinReadathon,
  onCreateFriendReadathon,
}) => {
  const [selectedReadathonId, setSelectedReadathonId] = useState<string>(
    readathons[0]?.id || ''
  );
  const [activeSubTab, setActiveSubTab] = useState<'leaderboard' | 'badges'>('leaderboard');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newGoal, setNewGoal] = useState(3);
  const [newDays, setNewDays] = useState(7);
  const [copiedShare, setCopiedShare] = useState(false);

  const activeReadathon = readathons.find((r) => r.id === selectedReadathonId) || readathons[0];

  const handleShareSocial = (platform: 'linkedin' | 'instagram' | 'snapchat' | 'all') => {
    confetti({ particleCount: 45, spread: 60 });
    const text = `🏆 I'm currently ranking on the MadReads ${activeReadathon.title}! Finished ${activeReadathon.userProgressBooks} verified books & ${activeReadathon.userProgressPages} pages! Join the anti-cheat readathon with me on MadReads! #MadReads #BookCommunity`;

    if (navigator.share) {
      navigator.share({ title: `MadReads - ${activeReadathon.title}`, text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const handleCreateSubmit = () => {
    if (!newTitle.trim()) return;

    onCreateFriendReadathon({
      title: newTitle.trim(),
      theme: 'Local Friendly Sprint',
      badgeName: 'Squad Finisher',
      badgeIcon: '🤝',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + newDays * 86400000).toISOString().split('T')[0],
      daysRemaining: newDays,
      goalBooks: newGoal,
      participantsCount: 1,
      isJoined: true,
      userProgressBooks: 0,
      userProgressPages: 0,
      description: `Friend-exclusive readathon hosted by ${currentUser.name}. Read ${newGoal} books in ${newDays} days!`,
      type: 'custom_friends',
      creatorName: currentUser.name,
      antiCheatTier: 'strict',
      leaderboard: [
        {
          id: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar,
          photoUrl: currentUser.photoUrl,
          isOfficialAdmin: currentUser.isOfficialAdmin,
          booksFinished: 0,
          pagesRead: 0,
          isVerified: true,
          streak: currentUser.currentStreak,
          lastActive: 'Just now',
        },
      ],
    });

    setNewTitle('');
    setIsCreateModalOpen(false);
  };

  // Build clean, genuine leaderboard entries
  // 1. Filter out any fake names from legacy tests (e.g., Alex, Elena, Marcus, etc.)
  // 2. Ensure current user is included if joined
  const genuineLeaderboard: ReadathonLeaderboardEntry[] = React.useMemo(() => {
    if (!activeReadathon) return [];

    const list: ReadathonLeaderboardEntry[] = [];

    // Filter existing non-fake entries from other testers
    activeReadathon.leaderboard?.forEach((entry) => {
      const lower = entry.name.toLowerCase();
      if (
        lower.includes('alex') ||
        lower.includes('marcus') ||
        lower.includes('elena') ||
        entry.id === 'u-current' ||
        entry.id === currentUser.id
      ) {
        // Skip stale placeholders
        return;
      }
      list.push(entry);
    });

    // If active user is joined, inject the live user record
    if (activeReadathon.isJoined) {
      list.push({
        id: currentUser.id,
        name: currentUser.name || 'Reader',
        avatar: currentUser.avatar || '🐛',
        photoUrl: currentUser.photoUrl,
        isOfficialAdmin: currentUser.isOfficialAdmin,
        booksFinished: activeReadathon.userProgressBooks || 0,
        pagesRead: activeReadathon.userProgressPages || 0,
        isVerified: currentUser.badgesObtained.includes('badge-verified-reader') || activeReadathon.userProgressBooks > 0,
        streak: currentUser.currentStreak,
        lastActive: 'Active now',
      });
    }

    // Sort by books finished descending, then pages read descending
    return list.sort((a, b) => b.booksFinished - a.booksFinished || b.pagesRead - a.pagesRead);
  }, [activeReadathon, currentUser]);

  return (
    <div className="space-y-4 pb-20">
      {/* Top Banner / Hero */}
      <div className="relative rounded-3xl bg-gradient-to-r from-stone-900 via-amber-950/70 to-stone-900 border border-stone-800 text-white p-5 shadow-sm overflow-hidden">
        <div className="relative z-10 max-w-sm space-y-1">
          <div className="flex items-center gap-1.5 text-amber-400 text-xs font-semibold uppercase tracking-wider">
            <Trophy className="w-4 h-4" />
            <span>Community Readathons</span>
          </div>
          <h2 className="font-serif font-bold text-lg leading-tight">
            Compete, Verify & Climb the Leaderboards
          </h2>
          <p className="text-xs text-stone-300 leading-relaxed">
            Official monthly & yearly tournaments, plus private friend readathons with verified reading proof!
          </p>

          <div className="pt-2 flex items-center gap-2">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-transform active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Friend Readathon</span>
            </button>
          </div>
        </div>
      </div>

      {/* Readathon Selector Carousel (Monthly, Yearly, Friends) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {readathons.map((r) => {
          const isSelected = r.id === selectedReadathonId;
          return (
            <button
              key={r.id}
              onClick={() => setSelectedReadathonId(r.id)}
              className={`p-3 rounded-2xl border text-left shrink-0 w-60 transition-all ${
                isSelected
                  ? 'bg-stone-900 border-amber-500 shadow-md ring-1 ring-amber-500/40 text-white'
                  : 'bg-stone-900/60 border-stone-800 hover:border-stone-700 text-stone-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xl">{r.badgeIcon}</span>
                <span className="text-[10px] font-bold text-amber-400 bg-amber-950/80 border border-amber-800/80 px-2 py-0.5 rounded-full">
                  {r.daysRemaining}d left
                </span>
              </div>
              <h4 className="font-serif font-bold text-xs truncate text-white">
                {r.title}
              </h4>
              <p className="text-[10px] text-stone-400 mt-0.5 truncate">
                {r.type === 'monthly'
                  ? '📅 Official Monthly'
                  : r.type === 'yearly'
                  ? '🌟 Grand Yearly Championship'
                  : '🤝 Friend Readathon'}
              </p>

              <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-800 text-[10px] text-stone-400">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3 text-stone-500" />
                  <span>{Math.max(1, genuineLeaderboard.length)}</span>
                </span>
                <span className="font-medium text-amber-300 font-mono">
                  Goal: {r.goalBooks} books
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Readathon Details Card */}
      {activeReadathon && (
        <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 shadow-sm space-y-4 text-stone-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-base text-white">
                  {activeReadathon.title}
                </h3>
                <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full font-semibold">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>Anti-Cheat Protected</span>
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-1">{activeReadathon.description}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {activeReadathon.isJoined ? (
                <button
                  onClick={() => onOpenAntiCheatModal(activeReadathon.id)}
                  className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Submit Verified Book</span>
                </button>
              ) : (
                <button
                  onClick={() => onJoinReadathon(activeReadathon.id)}
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-colors"
                >
                  Join Readathon
                </button>
              )}
            </div>
          </div>

          {/* User Progress Bar in this Readathon */}
          <div className="p-3 bg-stone-800/70 rounded-2xl border border-stone-700/80">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-300 mb-1.5">
              <span>Your Verified Progress</span>
              <span className="text-amber-400 font-bold font-mono">
                {activeReadathon.userProgressBooks} / {activeReadathon.goalBooks} Books ({activeReadathon.userProgressPages} pgs)
              </span>
            </div>
            <div className="w-full h-2 bg-stone-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(
                    100,
                    (activeReadathon.userProgressBooks / activeReadathon.goalBooks) * 100
                  )}%`,
                }}
              />
            </div>
          </div>

          {/* Social Export / Post Status Bar */}
          <div className="p-3 bg-stone-800/40 rounded-2xl border border-stone-800 flex items-center justify-between text-xs flex-wrap gap-2">
            <div className="flex items-center gap-2 text-stone-400">
              <Share2 className="w-4 h-4 text-cyan-400" />
              <span>Share progress to social media:</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleShareSocial('linkedin')}
                className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-[11px] font-semibold border border-stone-700"
              >
                LinkedIn
              </button>
              <button
                onClick={() => handleShareSocial('instagram')}
                className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-[11px] font-semibold border border-stone-700"
              >
                Instagram
              </button>
              <button
                onClick={() => handleShareSocial('snapchat')}
                className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-[11px] font-semibold border border-stone-700"
              >
                Snapchat
              </button>
              <button
                onClick={() => handleShareSocial('all')}
                className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold"
              >
                {copiedShare ? 'Copied!' : 'Copy Post'}
              </button>
            </div>
          </div>

          {/* Sub-tabs: Live Leaderboard vs Digital Badges */}
          <div className="flex items-center justify-between border-b border-stone-800 pt-1">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setActiveSubTab('leaderboard')}
                className={`text-xs font-semibold pb-2 border-b-2 transition-colors ${
                  activeSubTab === 'leaderboard'
                    ? 'border-amber-400 text-amber-300'
                    : 'border-transparent text-stone-500 hover:text-stone-300'
                }`}
              >
                Live Leaderboard ({genuineLeaderboard.length})
              </button>
              <button
                onClick={() => setActiveSubTab('badges')}
                className={`text-xs font-semibold pb-2 border-b-2 transition-colors ${
                  activeSubTab === 'badges'
                    ? 'border-amber-400 text-amber-300'
                    : 'border-transparent text-stone-500 hover:text-stone-300'
                }`}
              >
                Readathon Milestones & Badges
              </button>
            </div>
          </div>

          {/* Live Leaderboard Table */}
          {activeSubTab === 'leaderboard' && (
            <div className="space-y-2">
              <div className="text-[11px] text-stone-500 flex items-center justify-between px-2">
                <span>Rank & Reader</span>
                <span className="flex items-center gap-5">
                  <span>Verified Books</span>
                  <span>Streak</span>
                </span>
              </div>

              {genuineLeaderboard.length === 0 ? (
                <div className="text-center py-8 bg-stone-850/40 rounded-2xl border border-stone-800 p-4 space-y-2">
                  <Trophy className="w-7 h-7 text-amber-400 mx-auto" />
                  <h5 className="font-serif font-bold text-xs text-white">Join to Rank on Leaderboard</h5>
                  <p className="text-[11px] text-stone-400 max-w-xs mx-auto">
                    Join this readathon above to be placed on the live leaderboard and track your verified books!
                  </p>
                </div>
              ) : (
                genuineLeaderboard.map((entry, index) => {
                  const isCurrentUser = entry.id === currentUser.id;
                  const readerPhoto = isCurrentUser ? (currentUser.photoUrl || entry.photoUrl) : entry.photoUrl;

                  return (
                    <div
                      key={entry.id}
                      className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                        isCurrentUser
                          ? 'bg-amber-500/10 border-amber-500/50 shadow-xs'
                          : 'bg-stone-850/70 border-stone-800'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-5 text-center font-bold text-xs font-mono text-stone-400">
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                        </span>

                        <div className="w-8 h-8 rounded-full overflow-hidden bg-stone-800 flex items-center justify-center text-sm shrink-0 border border-stone-700">
                          {readerPhoto ? (
                            <img
                              src={readerPhoto}
                              alt={entry.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            entry.avatar
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-semibold text-white truncate">
                              {entry.name} {isCurrentUser && '(You)'}
                            </span>
                            {entry.isOfficialAdmin && (
                              <span className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded bg-amber-400/20 text-amber-300 text-[8px] font-bold">
                                <CheckCircle2 className="w-2 h-2 fill-amber-400 text-stone-900" />
                                Official
                              </span>
                            )}
                            {entry.isVerified && (
                              <span title="Verified Reader">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-stone-500 block">
                            {entry.lastActive}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-5 text-xs shrink-0">
                        <div className="text-right">
                          <span className="font-bold text-white font-mono">
                            {entry.booksFinished}
                          </span>
                          <span className="text-[10px] text-stone-500 block font-mono">
                            ({entry.pagesRead} pgs)
                          </span>
                        </div>

                        <div className="flex items-center gap-1 font-semibold text-amber-400 text-xs">
                          <Flame className="w-3.5 h-3.5 fill-amber-400" />
                          <span>{entry.streak}d</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {genuineLeaderboard.length === 1 && (
                <div className="p-3 bg-stone-850/40 rounded-2xl border border-stone-800/80 text-[11px] text-stone-400 text-center">
                  You are leading this readathon! As testers and followed friends join, their rankings will update here automatically.
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'badges' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {badges.map((b) => {
                const isUnlocked = currentUser.badgesObtained.includes(b.id) || b.unlocked;
                return (
                  <div
                    key={b.id}
                    className={`p-3.5 rounded-2xl border flex items-start gap-3 ${
                      isUnlocked
                        ? 'bg-stone-800/80 border-amber-500/40 text-stone-200'
                        : 'bg-stone-900/40 border-stone-800 opacity-60 text-stone-400'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-2xl bg-stone-800 border border-stone-700 flex items-center justify-center text-xl shrink-0">
                      {b.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h5 className="font-serif font-bold text-xs text-white">{b.name}</h5>
                        {isUnlocked && (
                          <span className="text-[8px] bg-emerald-950 border border-emerald-700 text-emerald-400 px-1 py-0.2 rounded font-bold">
                            Unlocked
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-400 mt-0.5">{b.description}</p>
                      <p className="text-[10px] text-amber-400 mt-1">{b.requirement}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Create Friend Readathon Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-xs">
          <div className="w-full sm:max-w-md bg-stone-900 border border-stone-800 rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl text-stone-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-stone-800">
              <h3 className="font-serif font-bold text-sm text-white">Create Friend Readathon</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-stone-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-stone-400">
              Host a local tournament exclusively for you and readers you follow.
            </p>

            <div>
              <label className="text-xs font-semibold text-stone-300 block mb-1">
                Readathon Name
              </label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Weekend Sci-Fi Squad Blitz"
                className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-stone-500 focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-stone-300 block mb-1">
                  Books Target
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={newGoal}
                  onChange={(e) => setNewGoal(Number(e.target.value))}
                  className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-300 block mb-1">
                  Duration (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={newDays}
                  onChange={(e) => setNewDays(Number(e.target.value))}
                  className="w-full bg-stone-800 border border-stone-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateSubmit}
                disabled={!newTitle.trim()}
                className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition-transform active:scale-95"
              >
                Create Readathon
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
