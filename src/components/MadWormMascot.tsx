import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, MessageCircle, Heart, Flame } from 'lucide-react';
import {
  mascotHearth,
  mascotCyber,
  mascotAstro,
  mascotPhantom,
  mascotSprout,
  mascotBotanist,
} from '../assets/images';
import { ThemeId } from '../types';

interface MadWormMascotProps {
  themeId?: ThemeId;
  mood?: 'reading' | 'celebrating' | 'cool';
  streakDays?: number;
  currentBookTitle?: string;
  onOpenAdviceChat?: () => void;
  compact?: boolean;
}

const MADWORM_QUOTES = [
  "Pages turn ideas into reality. Keep the reading momentum burning! ⚡📖",
  "A quiet mind and a bold book is the ultimate superpower. Let's conquer the next chapter!",
  "Consistency beats intensity every single time. 15 focused minutes today builds real genius.",
  "Your reading streak is growing! Real readers build real momentum every single day.",
  "Never read for vanity—read to broaden your horizons and forge your own path.",
];

export const MadWormMascot: React.FC<MadWormMascotProps> = ({
  themeId = 'scifi',
  mood = 'cool',
  streakDays = 0,
  currentBookTitle,
  onOpenAdviceChat,
  compact = false,
}) => {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [isWaving, setIsWaving] = useState(false);

  let avatarImg = mascotCyber;
  let mascotName = 'Cyber MadWorm';
  let mascotSubtitle = 'HUD Visor & Data Cloak';

  switch (themeId) {
    case 'cozy':
      avatarImg = mascotHearth;
      mascotName = 'Hearth MadWorm';
      mascotSubtitle = 'Cozy Beanie & Steaming Mug';
      break;
    case 'space':
      avatarImg = mascotAstro;
      mascotName = 'Astro MadWorm';
      mascotSubtitle = 'Zero-G Celestial Helmet';
      break;
    case 'horror':
      avatarImg = mascotPhantom;
      mascotName = 'Phantom MadWorm';
      mascotSubtitle = 'Gothic Trenchcoat & Crimson Lantern';
      break;
    case 'cute':
      avatarImg = mascotSprout;
      mascotName = 'Sprout MadWorm';
      mascotSubtitle = 'Leaf Bud & Beats Headset';
      break;
    case 'flower':
      avatarImg = mascotBotanist;
      mascotName = 'Botanist MadWorm';
      mascotSubtitle = 'Flower Crown & Loupe Lens';
      break;
    case 'scifi':
    default:
      avatarImg = mascotCyber;
      mascotName = 'Cyber MadWorm';
      mascotSubtitle = 'HUD Visor & Data Cloak';
      break;
  }

  const cycleQuote = (e: React.MouseEvent) => {
    e.stopPropagation();
    setQuoteIndex((prev) => (prev + 1) % MADWORM_QUOTES.length);
    setIsWaving(true);
    setTimeout(() => setIsWaving(false), 600);
  };

  const handleMascotClick = () => {
    setIsWaving(true);
    setTimeout(() => setIsWaving(false), 600);
    if (onOpenAdviceChat) {
      onOpenAdviceChat();
    }
  };

  if (compact) {
    return (
      <div className="relative flex items-center gap-2 cursor-pointer group" onClick={handleMascotClick}>
        <motion.div
          animate={isWaving ? { rotate: [0, -10, 10, -5, 5, 0], scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 0.5 }}
          className="relative w-10 h-10 rounded-2xl overflow-hidden border border-cyan-500/40 shadow-xs bg-stone-900"
        >
          <img
            src={avatarImg}
            alt={mascotName}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>
        <div className="text-left">
          <div className="flex items-center gap-1 text-[11px] font-bold text-white">
            <span>{mascotName}</span>
            <span className="text-[10px] text-amber-400 font-mono">· {streakDays}d streak</span>
          </div>
          <p className="text-[10px] text-stone-400 truncate max-w-[120px]">
            {mascotSubtitle}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-stone-900 border border-stone-800 rounded-3xl p-4 shadow-sm text-stone-100">
      <div className="flex items-start gap-3.5">
        {/* Mascot Avatar */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          animate={isWaving ? { rotate: [0, -10, 10, -5, 5, 0], scale: [1, 1.08, 1] } : { y: [0, -3, 0] }}
          transition={isWaving ? { duration: 0.5 } : { duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          onClick={handleMascotClick}
          className="relative shrink-0 w-16 h-16 rounded-2xl overflow-hidden shadow-md border border-cyan-500/40 bg-stone-850 cursor-pointer"
        >
          <img
            src={avatarImg}
            alt={mascotName}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
        </motion.div>

        {/* Mascot Talk Bubble */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1 mb-1">
            <div className="flex items-center gap-1.5">
              <span className="font-serif font-bold text-xs text-white">
                {mascotName}
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-stone-800 text-stone-400 font-mono">
                {mascotSubtitle}
              </span>
            </div>

            <button
              onClick={cycleQuote}
              className="p-1 rounded-lg text-stone-500 hover:text-stone-300 hover:bg-stone-800 transition-colors"
              title="Next motivation"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>

          <p className="text-xs text-stone-300 leading-snug line-clamp-2">
            "{MADWORM_QUOTES[quoteIndex]}"
          </p>

          <div className="mt-2.5 flex items-center gap-2">
            <button
              onClick={handleMascotClick}
              className="px-2.5 py-1 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-800/80 text-cyan-300 font-semibold text-[11px] flex items-center gap-1.5 shadow-2xs transition-colors"
            >
              <MessageCircle className="w-3 h-3" />
              <span>Talk with {mascotName.split(' ')[0]}</span>
            </button>

            {currentBookTitle && (
              <span className="text-[10px] text-stone-500 truncate max-w-[150px]">
                Reading: {currentBookTitle}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
