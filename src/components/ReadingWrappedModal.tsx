import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Gift,
  Share2,
  ChevronLeft,
  ChevronRight,
  X,
  ShieldCheck,
  Check,
  Disc3,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Book, DigitalBadge, UserProfile } from '../types';
import { getThemeStyles } from '../theme/themes';

interface ReadingWrappedModalProps {
  isOpen: boolean;
  onClose: () => void;
  books: Book[];
  badges: DigitalBadge[];
  user: UserProfile;
}

type WrappedPalette = 'crimson' | 'cyber' | 'obsidian' | 'gold';

export const ReadingWrappedModal: React.FC<ReadingWrappedModalProps> = ({
  isOpen,
  onClose,
  books,
  badges,
  user,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [palette, setPalette] = useState<WrappedPalette>('cyber');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const themeStyles = getThemeStyles(user.activeTheme, user.themeMode);
  const completedBooks = books.filter((b) => b.status === 'completed');
  const totalPages = books.reduce((acc, b) => acc + (b.currentPage || 0), 0);
  const verifiedCount = completedBooks.filter((b) => b.isVerified).length;
  const unlockedBadges = badges.filter((b) => user.badgesObtained.includes(b.id) || b.unlocked);
  const crownBook =
    completedBooks.sort((a, b) => (b.rating || 0) - (a.rating || 0))[0] ||
    books[0];

  const paletteThemes: Record<
    WrappedPalette,
    { bg: string; text: string; card: string; accent: string; bar: string }
  > = {
    cyber: {
      bg: 'bg-gradient-to-b from-[#091522] via-[#0d1f33] to-[#060c14]',
      text: 'text-cyan-50',
      card: 'bg-cyan-950/40 border-cyan-500/30 text-cyan-100',
      accent: 'text-cyan-400',
      bar: 'bg-cyan-400',
    },
    crimson: {
      bg: 'bg-gradient-to-b from-[#1f090d] via-[#2d0f15] to-[#120406]',
      text: 'text-rose-50',
      card: 'bg-rose-950/40 border-rose-500/30 text-rose-100',
      accent: 'text-rose-400',
      bar: 'bg-rose-500',
    },
    obsidian: {
      bg: 'bg-gradient-to-b from-[#121212] via-[#1c1c1c] to-[#0a0a0a]',
      text: 'text-zinc-50',
      card: 'bg-zinc-900/80 border-zinc-700/50 text-zinc-200',
      accent: 'text-emerald-400',
      bar: 'bg-emerald-400',
    },
    gold: {
      bg: 'bg-gradient-to-b from-[#1c1409] via-[#2d210f] to-[#100a04]',
      text: 'text-amber-50',
      card: 'bg-amber-950/40 border-amber-500/30 text-amber-100',
      accent: 'text-amber-400',
      bar: 'bg-amber-400',
    },
  };

  const curr = paletteThemes[palette];

  const handleShare = () => {
    confetti({ particleCount: 50, spread: 60 });
    const shareText = `📚 My MadReads Wrapped:\n✨ ${completedBooks.length} books completed\n📄 ${totalPages.toLocaleString()} pages tracked\n🔥 ${user.currentStreak} day reading streak\nTracked on MadReads! #MadReads #ReadingWrapped`;

    if (navigator.share) {
      navigator.share({ title: 'My MadReads Wrapped', text: shareText }).catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const slides = [
    // Slide 1: Real Stats
    <div key="slide-1" className="space-y-4 text-center">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold tracking-wider uppercase">
        <Disc3 className="w-3.5 h-3.5 animate-spin" />
        <span>MadReads Wrapped</span>
      </div>

      <h3 className="font-serif font-extrabold text-2xl sm:text-3xl tracking-tight leading-tight">
        {completedBooks.length > 0 || totalPages > 0
          ? 'Your real reading journey, summarized.'
          : 'Your reading story starts on page one.'}
      </h3>

      <div className="grid grid-cols-2 gap-3 mt-4 text-left">
        <div className={`p-4 rounded-2xl border ${curr.card}`}>
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-70">
            Completed Books
          </span>
          <div className="font-mono text-3xl font-extrabold mt-0.5">{completedBooks.length}</div>
          <span className="text-[10px] text-emerald-400 font-medium">
            {verifiedCount} verified with quiz proof
          </span>
        </div>

        <div className={`p-4 rounded-2xl border ${curr.card}`}>
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-70">
            Pages Logged
          </span>
          <div className="font-mono text-3xl font-extrabold mt-0.5">
            {totalPages.toLocaleString()}
          </div>
          <span className="text-[10px] opacity-75">
            Across {books.length} book{books.length === 1 ? '' : 's'} on shelf
          </span>
        </div>
      </div>

      <div className={`p-3.5 rounded-2xl border ${curr.card} flex items-center gap-3 text-left`}>
        <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-white/20">
          <img src={themeStyles.mascotImage} alt={themeStyles.mascotTitle} className="w-full h-full object-cover" />
        </div>
        <div>
          <h4 className="font-serif font-bold text-xs">{themeStyles.mascotTitle}'s Note</h4>
          <p className="text-[11px] opacity-80 mt-0.5">
            {totalPages > 0
              ? `You've logged ${totalPages.toLocaleString()} real pages so far. Keep turning pages one session at a time!`
              : 'Add a book and log your first reading session to unlock live Wrapped insights!'}
          </p>
        </div>
      </div>
    </div>,

    // Slide 2: Profile & Streaks
    <div key="slide-2" className="space-y-4 text-center">
      <span className="text-[11px] font-bold uppercase tracking-widest opacity-70">
        Your Reader Profile
      </span>

      <div className="w-20 h-20 rounded-2xl overflow-hidden mx-auto border-2 border-cyan-400 shadow-xl">
        <img
          src={user.photoUrl || themeStyles.mascotImage}
          alt={user.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div>
        <h3 className="font-serif font-bold text-2xl text-cyan-300">
          {user.name}
        </h3>
        <p className="text-xs opacity-80 mt-1 max-w-xs mx-auto leading-relaxed">
          {user.readingInterests.length > 0
            ? `Exploring ${user.readingInterests.slice(0, 3).join(', ')}.`
            : 'Building your personal reading sanctuary on MadReads.'}
        </p>
      </div>

      <div className={`p-4 rounded-2xl border ${curr.card} text-left space-y-2 text-xs`}>
        <div className="flex justify-between">
          <span className="opacity-70">Primary Interest:</span>
          <span className="font-semibold">{user.readingInterests[0] || 'Not set'}</span>
        </div>
        <div className="flex justify-between">
          <span className="opacity-70">Longest Streak:</span>
          <span className="font-mono font-bold text-amber-400">{user.longestStreak} Days</span>
        </div>
        <div className="flex justify-between">
          <span className="opacity-70">Verified Books:</span>
          <span className="font-semibold text-emerald-400">{verifiedCount} Verified</span>
        </div>
      </div>
    </div>,

    // Slide 3: Top Rated Book
    <div key="slide-3" className="space-y-4 text-center">
      <span className="text-[11px] font-bold uppercase tracking-widest opacity-70">
        Your Top Shelf Highlight
      </span>

      {crownBook ? (
        <div className="flex items-center justify-center gap-4 py-1">
          <div className="w-20 h-30 rounded-xl overflow-hidden shadow-xl border-2 border-white/20 bg-stone-800 shrink-0">
            <img src={crownBook.coverUrl} alt={crownBook.title} className="w-full h-full object-cover" />
          </div>
          <div className="text-left max-w-xs">
            <h4 className="font-serif font-bold text-base leading-tight line-clamp-2 text-white">
              {crownBook.title}
            </h4>
            <p className="text-xs opacity-80 mt-1">by {crownBook.author}</p>
            {crownBook.rating && (
              <div className="flex items-center gap-1 mt-2 text-amber-400 text-sm">
                {'★'.repeat(crownBook.rating)}
              </div>
            )}
            {crownBook.isVerified && (
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 mt-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Read</span>
              </span>
            )}
          </div>
        </div>
      ) : (
        <p className="text-xs opacity-70 py-6">
          No books tracked yet. Add a book to your library to feature your top read here!
        </p>
      )}

      {crownBook?.review && (
        <div className={`p-3 rounded-2xl border ${curr.card} text-xs italic opacity-90 text-left`}>
          "{crownBook.review}"
        </div>
      )}
    </div>,

    // Slide 4: Social Share Story Ready Card
    <div key="slide-4" className="space-y-4 text-center">
      <span className="text-[11px] font-bold uppercase tracking-widest opacity-70">
        Social Media Story Card
      </span>

      <div className={`p-4 rounded-3xl border ${curr.card} space-y-3`}>
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <span className="font-serif font-bold text-xs text-white">MadReads Wrapped</span>
          <span className="text-[10px] text-cyan-300">{user.handle}</span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center py-2">
          <div>
            <span className="text-xl font-mono font-bold">{completedBooks.length}</span>
            <span className="text-[9px] block opacity-70">Completed</span>
          </div>
          <div>
            <span className="text-xl font-mono font-bold">{totalPages}</span>
            <span className="text-[9px] block opacity-70">Pages</span>
          </div>
          <div>
            <span className="text-xl font-mono font-bold text-amber-400">{user.currentStreak}d</span>
            <span className="text-[9px] block opacity-70">Streak</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-1.5 flex-wrap">
          {unlockedBadges.length > 0 ? (
            unlockedBadges.slice(0, 3).map((b) => (
              <span
                key={b.id}
                className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full flex items-center gap-1"
              >
                <span>{b.icon}</span>
                <span>{b.name}</span>
              </span>
            ))
          ) : (
            <span className="text-[10px] opacity-60">Complete tasks or readathons to earn badges</span>
          )}
        </div>
      </div>

      <p className="text-[10px] opacity-60">Share your genuine reading card to LinkedIn, Instagram, or Snapchat!</p>
    </div>,
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full sm:max-w-md h-[92vh] sm:h-[650px] rounded-t-3xl sm:rounded-3xl flex flex-col shadow-2xl overflow-hidden border border-white/10"
      >
        <div className={`flex-1 ${curr.bg} ${curr.text} p-5 flex flex-col justify-between relative`}>
          {/* Header & Segments */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-serif font-bold tracking-wide flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-cyan-400" />
                <span>MadReads Wrapped</span>
              </span>
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5 mb-5">
              {slides.map((_, idx) => (
                <div
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className="h-1 rounded-full bg-white/20 overflow-hidden cursor-pointer"
                >
                  <div
                    className={`h-full bg-white transition-all duration-300 ${
                      idx <= currentSlide ? 'w-full' : 'w-0'
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Slide Body */}
          <div className="my-auto py-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {slides[currentSlide]}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer controls & Palette switch */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => setCurrentSlide((s) => Math.max(0, s - 1))}
                disabled={currentSlide === 0}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center disabled:opacity-20"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2">
                {[
                  { id: 'cyber', color: 'bg-cyan-500' },
                  { id: 'crimson', color: 'bg-rose-600' },
                  { id: 'obsidian', color: 'bg-zinc-800' },
                  { id: 'gold', color: 'bg-amber-500' },
                ].map((th) => (
                  <button
                    key={th.id}
                    onClick={() => setPalette(th.id as WrappedPalette)}
                    className={`w-5 h-5 rounded-full ${th.color} border ${
                      palette === th.id ? 'border-white scale-110' : 'border-transparent opacity-60'
                    } transition-all`}
                  />
                ))}
              </div>

              <button
                onClick={() => setCurrentSlide((s) => Math.min(slides.length - 1, s + 1))}
                disabled={currentSlide === slides.length - 1}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center disabled:opacity-20"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={handleShare}
              className="w-full py-3 rounded-xl bg-white text-stone-900 font-bold text-xs flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-transform"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
              <span>{copied ? 'Summary Copied to Clipboard!' : 'Share to LinkedIn / Instagram'}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
