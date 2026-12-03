import { ThemeId, ThemeMode, ThemeConfig } from '../types';
import {
  mascotHearth,
  mascotCyber,
  mascotAstro,
  mascotPhantom,
  mascotSprout,
  mascotBotanist,
} from '../assets/images';

export const THEMES_LIST: ThemeConfig[] = [
  {
    id: 'cozy',
    name: 'Cozy Tracker',
    description: 'Warm coffee tones, paper textures, and gentle fireside reading.',
    accentColor: '#c27803',
    mascotVariant: 'hearth',
    mascotName: 'Hearth MadWorm',
    mascotSubtitle: 'Cozy Beanie & Steaming Mug',
    isUnlocked: true,
  },
  {
    id: 'scifi',
    name: 'Sci-Fi Tracker',
    description: 'High-tech cyber slate, neon cyan accents, and digital holograms.',
    accentColor: '#06b6d4',
    mascotVariant: 'cyber',
    mascotName: 'Cyber MadWorm',
    mascotSubtitle: 'HUD Visor & Data Cloak',
    isUnlocked: true,
  },
  {
    id: 'space',
    name: 'Space Theme Tracker',
    description: 'Deep cosmic starlight, nebula purple, and floating zero-gravity wonder.',
    accentColor: '#8b5cf6',
    mascotVariant: 'astro',
    mascotName: 'Astro MadWorm',
    mascotSubtitle: 'Zero-G Celestial Helmet',
    isUnlocked: true,
  },
  {
    id: 'horror',
    name: 'Horror Theme Tracker',
    description: 'Obsidian shadows, eerie crimson glow, and thrilling gothic nights.',
    accentColor: '#e11d48',
    mascotVariant: 'phantom',
    mascotName: 'Phantom MadWorm',
    mascotSubtitle: 'Gothic Trenchcoat & Crimson Lantern',
    isUnlocked: true,
  },
  {
    id: 'cute',
    name: 'Cute Tracker',
    description: 'Playful peach, soft mint, and cheerful vibrant reading energy.',
    accentColor: '#f97316',
    mascotVariant: 'sprout',
    mascotName: 'Sprout MadWorm',
    mascotSubtitle: 'Leaf Bud & Beats Headset',
    isUnlocked: true,
  },
  {
    id: 'flower',
    name: 'Flower Theme Tracker',
    description: 'Botanical sage green, wild petals, and peaceful garden pages.',
    accentColor: '#10b981',
    mascotVariant: 'botanist',
    mascotName: 'Botanist MadWorm',
    mascotSubtitle: 'Flower Crown & Loupe Lens',
    isUnlocked: true,
  },
];

export interface ResolvedTheme {
  bgApp: string;
  bgCard: string;
  bgCardHover: string;
  bgSecondary: string;
  borderPrimary: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentBg: string;
  accentText: string;
  accentHover: string;
  accentBorder: string;
  mascotImage: string;
  mascotTitle: string;
  mascotSubtitle: string;
}

export function getThemeStyles(themeId: ThemeId, mode: ThemeMode): ResolvedTheme {
  const isDark = mode === 'dark';

  let mascotImage = mascotHearth;
  let mascotTitle = 'Hearth MadWorm';
  let mascotSubtitle = 'Cozy Beanie & Steaming Mug';

  switch (themeId) {
    case 'scifi':
      mascotImage = mascotCyber;
      mascotTitle = 'Cyber MadWorm';
      mascotSubtitle = 'HUD Visor & Data Cloak';
      return {
        bgApp: isDark ? 'bg-[#090d16]' : 'bg-[#f0f6fc]',
        bgCard: isDark ? 'bg-[#111927]' : 'bg-[#ffffff]',
        bgCardHover: isDark ? 'hover:bg-[#162234]' : 'hover:bg-[#f8fafc]',
        bgSecondary: isDark ? 'bg-[#182335]' : 'bg-[#e2e8f0]',
        borderPrimary: isDark ? 'border-[#1e2e46]' : 'border-[#cbd5e1]',
        textPrimary: isDark ? 'text-[#e2f1ff]' : 'text-[#0f172a]',
        textSecondary: isDark ? 'text-[#94a3b8]' : 'text-[#475569]',
        textMuted: isDark ? 'text-[#64748b]' : 'text-[#94a3b8]',
        accentBg: 'bg-cyan-600',
        accentText: 'text-cyan-400',
        accentHover: 'hover:bg-cyan-500',
        accentBorder: 'border-cyan-500/50',
        mascotImage,
        mascotTitle,
        mascotSubtitle,
      };

    case 'space':
      mascotImage = mascotAstro;
      mascotTitle = 'Astro MadWorm';
      mascotSubtitle = 'Zero-G Celestial Helmet';
      return {
        bgApp: isDark ? 'bg-[#0b0c1b]' : 'bg-[#f4f4fe]',
        bgCard: isDark ? 'bg-[#14152e]' : 'bg-[#ffffff]',
        bgCardHover: isDark ? 'hover:bg-[#1c1d3f]' : 'hover:bg-[#faf5ff]',
        bgSecondary: isDark ? 'bg-[#1f2042]' : 'bg-[#ede9fe]',
        borderPrimary: isDark ? 'border-[#292a54]' : 'border-[#ddd6fe]',
        textPrimary: isDark ? 'text-[#f5f3ff]' : 'text-[#1e1b4b]',
        textSecondary: isDark ? 'text-[#c4b5fd]' : 'text-[#5b21b6]',
        textMuted: isDark ? 'text-[#8b5cf6]' : 'text-[#8b5cf6]',
        accentBg: 'bg-violet-600',
        accentText: 'text-violet-400',
        accentHover: 'hover:bg-violet-500',
        accentBorder: 'border-violet-500/50',
        mascotImage,
        mascotTitle,
        mascotSubtitle,
      };

    case 'horror':
      mascotImage = mascotPhantom;
      mascotTitle = 'Phantom MadWorm';
      mascotSubtitle = 'Gothic Trenchcoat & Crimson Lantern';
      return {
        bgApp: isDark ? 'bg-[#0e0709]' : 'bg-[#fff1f2]',
        bgCard: isDark ? 'bg-[#1a0c10]' : 'bg-[#ffffff]',
        bgCardHover: isDark ? 'hover:bg-[#251117]' : 'hover:bg-[#ffe4e6]',
        bgSecondary: isDark ? 'bg-[#291319]' : 'bg-[#fecdd3]',
        borderPrimary: isDark ? 'border-[#3f1621]' : 'border-[#fda4af]',
        textPrimary: isDark ? 'text-[#fff1f2]' : 'text-[#881337]',
        textSecondary: isDark ? 'text-[#fda4af]' : 'text-[#9f1239]',
        textMuted: isDark ? 'text-[#be123c]' : 'text-[#e11d48]',
        accentBg: 'bg-rose-700',
        accentText: 'text-rose-400',
        accentHover: 'hover:bg-rose-600',
        accentBorder: 'border-rose-500/60',
        mascotImage,
        mascotTitle,
        mascotSubtitle,
      };

    case 'flower':
      mascotImage = mascotBotanist;
      mascotTitle = 'Botanist MadWorm';
      mascotSubtitle = 'Flower Crown & Loupe Lens';
      return {
        bgApp: isDark ? 'bg-[#0c1410]' : 'bg-[#f2f8f4]',
        bgCard: isDark ? 'bg-[#142019]' : 'bg-[#ffffff]',
        bgCardHover: isDark ? 'hover:bg-[#1a2b22]' : 'hover:bg-[#e8f5ec]',
        bgSecondary: isDark ? 'bg-[#1d3026]' : 'bg-[#d1fae5]',
        borderPrimary: isDark ? 'border-[#264234]' : 'border-[#a7f3d0]',
        textPrimary: isDark ? 'text-[#ecfdf5]' : 'text-[#064e3b]',
        textSecondary: isDark ? 'text-[#a7f3d0]' : 'text-[#047857]',
        textMuted: isDark ? 'text-[#6ee7b7]' : 'text-[#10b981]',
        accentBg: 'bg-emerald-700',
        accentText: 'text-emerald-400',
        accentHover: 'hover:bg-emerald-600',
        accentBorder: 'border-emerald-500/50',
        mascotImage,
        mascotTitle,
        mascotSubtitle,
      };

    case 'cute':
      mascotImage = mascotSprout;
      mascotTitle = 'Sprout MadWorm';
      mascotSubtitle = 'Leaf Bud & Beats Headset';
      return {
        bgApp: isDark ? 'bg-[#170e10]' : 'bg-[#fffaf5]',
        bgCard: isDark ? 'bg-[#24171a]' : 'bg-[#ffffff]',
        bgCardHover: isDark ? 'hover:bg-[#301f23]' : 'hover:bg-[#fff7ed]',
        bgSecondary: isDark ? 'bg-[#362127]' : 'bg-[#ffedd5]',
        borderPrimary: isDark ? 'border-[#4a2e36]' : 'border-[#fed7aa]',
        textPrimary: isDark ? 'text-[#fff7ed]' : 'text-[#7c2d12]',
        textSecondary: isDark ? 'text-[#fed7aa]' : 'text-[#c2410c]',
        textMuted: isDark ? 'text-[#fb923c]' : 'text-[#ea580c]',
        accentBg: 'bg-orange-600',
        accentText: 'text-orange-400',
        accentHover: 'hover:bg-orange-500',
        accentBorder: 'border-orange-500/50',
        mascotImage,
        mascotTitle,
        mascotSubtitle,
      };

    case 'cozy':
    default:
      mascotImage = mascotHearth;
      mascotTitle = 'Hearth MadWorm';
      mascotSubtitle = 'Cozy Beanie & Steaming Mug';
      return {
        bgApp: isDark ? 'bg-[#141210]' : 'bg-[#f7f4ee]',
        bgCard: isDark ? 'bg-[#1f1b17]' : 'bg-[#ffffff]',
        bgCardHover: isDark ? 'hover:bg-[#28231e]' : 'hover:bg-[#faf7f2]',
        bgSecondary: isDark ? 'bg-[#2b2520]' : 'bg-[#ede7dd]',
        borderPrimary: isDark ? 'border-[#38312a]' : 'border-[#e4ded5]',
        textPrimary: isDark ? 'text-[#f5efe6]' : 'text-[#2b2520]',
        textSecondary: isDark ? 'text-[#d6cbbb]' : 'text-[#6b5e51]',
        textMuted: isDark ? 'text-[#9c8e7e]' : 'text-[#9c8e7e]',
        accentBg: 'bg-amber-800',
        accentText: 'text-amber-500',
        accentHover: 'hover:bg-amber-700',
        accentBorder: 'border-amber-700/50',
        mascotImage,
        mascotTitle,
        mascotSubtitle,
      };
  }
}
