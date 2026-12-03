import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  User,
  Flame,
  Award,
  CheckCircle2,
  Palette,
  Sun,
  Moon,
  Coins,
  ShieldCheck,
  Mail,
  HelpCircle,
  Sparkles,
  ChevronRight,
  Lock,
  LogIn,
  LogOut,
  Crown,
  Camera,
  Trash2,
  Upload,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { UserProfile, ReadingTask, DigitalBadge, ThemeId, ThemeMode } from '../types';
import { THEMES_LIST, getThemeStyles } from '../theme/themes';
import { isOfficialAdminEmail } from '../services/firebase';

interface TasksAndAccountViewProps {
  user: UserProfile;
  tasks: ReadingTask[];
  badges: DigitalBadge[];
  onCompleteTask: (taskId: string) => void;
  onUpdateTheme: (themeId: ThemeId, mode: ThemeMode) => void;
  onUnlockThemeWithPoints?: (themeId: ThemeId, cost: number) => void;
  onOpenAuth?: () => void;
  onSignOut?: () => void;
  onUpdateProfile?: (updated: Partial<UserProfile>) => void;
}

export const TasksAndAccountView: React.FC<TasksAndAccountViewProps> = ({
  user,
  tasks,
  badges,
  onCompleteTask,
  onUpdateTheme,
  onOpenAuth,
  onSignOut,
  onUpdateProfile,
}) => {
  const [activeTab, setActiveTab] = useState<'account' | 'tasks' | 'badges' | 'themes'>('account');
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'obtained'>('all');
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const themeStyles = getThemeStyles(user.activeTheme, user.themeMode);
  const isDark = user.themeMode === 'dark';
  const isAdmin = Boolean(user.isOfficialAdmin || isOfficialAdminEmail(user.email));

  const obtainedBadges = badges.filter((b) => user.badgesObtained.includes(b.id) || b.unlocked);
  const completedTasksCount = tasks.filter((t) => t.isCompleted).length;

  const handleTaskCheck = (task: ReadingTask) => {
    if (task.isCompleted) return;
    if ((task.category === 'streak' || task.category === 'milestone') && task.current < task.target) {
      return;
    }
    onCompleteTask(task.id);
    confetti({ particleCount: 35, spread: 45 });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Please choose an image smaller than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setPhotoError('Could not read the selected image.');
    reader.onload = () => {
      const rawDataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => setPhotoError('Unsupported image format.');
      img.onload = () => {
        const maxSide = 256;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          if (onUpdateProfile) {
            onUpdateProfile({ photoUrl: compressed });
            confetti({ particleCount: 35, spread: 50 });
          }
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemovePhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotoError(null);
    if (onUpdateProfile) {
      onUpdateProfile({ photoUrl: undefined });
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Hidden file input for photo upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoUpload}
      />

      {/* Sub-navigation tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-stone-800/60 rounded-2xl overflow-x-auto no-scrollbar">
        {[
          { id: 'account', label: 'Manage Account' },
          { id: 'tasks', label: `Daily Tasks (${completedTasksCount}/${tasks.length})` },
          { id: 'badges', label: `Badges (${obtainedBadges.length}/${badges.length})` },
          { id: 'themes', label: 'Themes & Modes' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-stone-700 text-white shadow-xs'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Manage Account & Duolingo-style Streak Widget */}
      {activeTab === 'account' && (
        <div className="space-y-4">
          {/* User Profile Card */}
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 text-stone-100 shadow-sm space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                {/* Profile Photo / Avatar with Upload Overlay */}
                <div className="relative group shrink-0">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-cyan-950 border-2 border-cyan-700 flex items-center justify-center text-3xl shadow-inner">
                    {user.photoUrl ? (
                      <img
                        src={user.photoUrl}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : isAdmin ? (
                      '👑'
                    ) : (
                      user.avatar || '🐛'
                    )}
                  </div>
                  {/* Camera icon button */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload profile photo"
                    className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white flex items-center justify-center shadow-md transition-transform active:scale-90 border border-stone-900"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-serif font-bold text-base text-white truncate">{user.name}</h3>
                    {isAdmin && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3 fill-amber-400 text-stone-900" />
                        Official MadReads
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-400">{user.handle} · Member since {user.joinedAt}</p>
                  <p className="text-[11px] text-cyan-400 font-mono mt-0.5 truncate">
                    {user.email || 'No email attached (Guest)'}
                  </p>

                  {/* Photo actions buttons */}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white text-[10px] font-semibold flex items-center gap-1 border border-stone-700 transition-colors"
                    >
                      <Upload className="w-3 h-3 text-cyan-400" />
                      <span>{user.photoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                    </button>
                    {user.photoUrl && (
                      <button
                        onClick={handleRemovePhoto}
                        className="px-2 py-1 rounded-lg bg-stone-800/80 hover:bg-rose-950/60 text-stone-400 hover:text-rose-300 text-[10px] font-medium flex items-center gap-1 border border-stone-700 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  {photoError && (
                    <p className="text-[10px] text-rose-400 mt-1">{photoError}</p>
                  )}
                </div>
              </div>

              {/* Action Buttons: Sign in / Sign out & Points */}
              <div className="flex flex-col items-end gap-2 shrink-0">
                <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-amber-400" />
                  <span>{user.points} pts</span>
                </div>
                {onOpenAuth && (
                  <button
                    onClick={onOpenAuth}
                    className="px-2.5 py-1 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white text-[11px] font-semibold flex items-center gap-1 border border-stone-700 transition-colors"
                  >
                    <LogIn className="w-3 h-3" />
                    <span>{user.email || user.phone ? 'Switch Account' : 'Sign In'}</span>
                  </button>
                )}
                {onSignOut && (user.email || user.phone) && (
                  <button
                    onClick={onSignOut}
                    className="px-2.5 py-1 rounded-xl bg-stone-800/70 hover:bg-rose-950/60 text-stone-400 hover:text-rose-300 text-[10px] font-medium flex items-center gap-1 border border-stone-700/80 transition-colors"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>
            </div>

            {/* Reading Interests Tags */}
            <div className="pt-2 border-t border-stone-800">
              <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider block mb-1.5">
                Your Reading Preferences & Domains
              </span>
              <div className="flex flex-wrap gap-1.5">
                {user.readingInterests.map((interest) => (
                  <span
                    key={interest}
                    className="text-[10px] bg-stone-800 border border-stone-700 px-2 py-0.5 rounded-md text-stone-300"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            {/* Support & Customer Mail Contact */}
            <div className="p-3 bg-stone-800/70 rounded-2xl border border-stone-700 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <div>
                  <span className="font-semibold text-white block">Official Support & Feedback</span>
                  <a
                    href="mailto:vmadlabs@gmail.com"
                    className="text-[11px] text-cyan-400 hover:underline"
                  >
                    vmadlabs@gmail.com
                  </a>
                </div>
              </div>
              <span className="text-[10px] bg-stone-700 text-stone-300 px-2 py-0.5 rounded-full shrink-0">
                Help Desk
              </span>
            </div>
          </div>

          {/* Duolingo-Style Streak Widget with MadWorm */}
          <div className="bg-gradient-to-r from-stone-900 via-stone-850 to-stone-900 border border-stone-800 rounded-3xl p-5 shadow-sm text-stone-100 flex items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2 text-amber-400">
                <Flame className="w-5 h-5 fill-amber-400 animate-pulse" />
                <span className="font-serif font-bold text-sm tracking-wide">
                  Reading Streak Center
                </span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-mono text-3xl font-extrabold text-white">
                  {user.currentStreak}
                </span>
                <span className="text-xs text-stone-400 font-medium">Days In A Row</span>
              </div>

              <div className="flex items-center gap-3 text-xs text-stone-400 pt-1 border-t border-stone-800">
                <div>
                  <span className="text-stone-500 text-[10px] block uppercase">Longest Streak</span>
                  <span className="font-bold text-white font-mono">{user.longestStreak} days 🔥</span>
                </div>
                <div className="border-l border-stone-800 pl-3">
                  <span className="text-stone-500 text-[10px] block uppercase">Tasks Finished</span>
                  <span className="font-bold text-cyan-400 font-mono">{completedTasksCount}</span>
                </div>
              </div>
            </div>

            {/* Duolingo-style Mascot Widget Avatar */}
            <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-amber-500/50 shadow-lg bg-stone-800 shrink-0 relative group">
              <img
                src={themeStyles.mascotImage}
                alt={themeStyles.mascotTitle}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-1 right-1 bg-amber-500 text-black text-[9px] font-bold px-1.5 py-0.2 rounded-md shadow-xs">
                {themeStyles.mascotTitle}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Reading Tasks & Point Rewards */}
      {activeTab === 'tasks' && (
        <div className="space-y-3">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 text-xs text-stone-300">
            <div className="flex justify-between items-center mb-1 font-semibold text-white">
              <span>Task Milestones</span>
              <span className="text-amber-400">{completedTasksCount} / {tasks.length} Completed</span>
            </div>
            <p className="text-[11px] text-stone-400">
              Complete daily reading habits to earn Points. Every 10 milestone tasks unlocks an exclusive badge!
            </p>
          </div>

          <div className="space-y-2">
            {tasks.map((task) => {
              const progressPct = Math.min(100, Math.round(((task.current || 0) / Math.max(1, task.target)) * 100));
              const isAutoOnly = task.category === 'streak' || task.category === 'milestone';
              const isButtonDisabled = task.isCompleted || (isAutoOnly && task.current < task.target);

              return (
                <div
                  key={task.id}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    task.isCompleted
                      ? 'bg-stone-900/60 border-stone-800 opacity-75'
                      : 'bg-stone-900 border-stone-800 hover:border-stone-700 shadow-2xs'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className={`font-serif font-bold text-xs ${task.isCompleted ? 'text-stone-400 line-through' : 'text-white'}`}>
                        {task.title}
                      </h4>
                      <span className="text-[10px] font-bold text-amber-300 bg-amber-950/60 border border-amber-800 px-1.5 py-0.2 rounded">
                        +{task.points} pts
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-400">{task.description}</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-stone-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${task.isCompleted ? 'bg-emerald-500' : 'bg-cyan-500'}`}
                          style={{ width: `${task.isCompleted ? 100 : progressPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-stone-400 shrink-0">
                        {task.isCompleted ? task.target : task.current}/{task.target} {task.unit}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleTaskCheck(task)}
                    disabled={isButtonDisabled}
                    title={
                      task.isCompleted
                        ? 'Completed'
                        : isAutoOnly
                        ? 'Unlocks automatically when progress reaches target'
                        : 'Mark reading habit complete'
                    }
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform active:scale-90 ${
                      task.isCompleted
                        ? 'bg-emerald-950 border border-emerald-700 text-emerald-400'
                        : isAutoOnly
                        ? 'bg-stone-800/50 border border-stone-800 text-stone-600 cursor-not-allowed'
                        : 'bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-400'
                    }`}
                  >
                    {isAutoOnly && !task.isCompleted ? (
                      <Lock className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Badges Showcase */}
      {activeTab === 'badges' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-stone-900 border border-stone-800 p-3 rounded-2xl">
            <span className="text-xs font-semibold text-stone-300">
              Badge Collection ({obtainedBadges.length}/{badges.length})
            </span>
            <div className="flex gap-1.5">
              <button
                onClick={() => setBadgeFilter('all')}
                className={`text-[11px] px-2.5 py-1 rounded-lg font-medium transition-colors ${
                  badgeFilter === 'all' ? 'bg-stone-700 text-white' : 'text-stone-400'
                }`}
              >
                All Available
              </button>
              <button
                onClick={() => setBadgeFilter('obtained')}
                className={`text-[11px] px-2.5 py-1 rounded-lg font-medium transition-colors ${
                  badgeFilter === 'obtained' ? 'bg-stone-700 text-white' : 'text-stone-400'
                }`}
              >
                Obtained by You
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(badgeFilter === 'obtained' ? obtainedBadges : badges).map((b) => {
              const isUnlocked = user.badgesObtained.includes(b.id) || b.unlocked;
              return (
                <div
                  key={b.id}
                  className={`p-3.5 rounded-2xl border flex items-start gap-3 transition-all ${
                    isUnlocked
                      ? 'bg-stone-900 border-amber-500/40 shadow-xs'
                      : 'bg-stone-900/40 border-stone-800 opacity-60'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0 border ${
                      isUnlocked
                        ? 'bg-stone-800 border-amber-400/60 shadow-sm'
                        : 'bg-stone-850 border-stone-800 text-stone-600'
                    }`}
                  >
                    {b.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-serif font-bold text-xs text-white truncate">{b.name}</h4>
                      {isUnlocked ? (
                        <span className="text-[9px] bg-emerald-950 border border-emerald-700 text-emerald-400 font-bold px-1.5 py-0.2 rounded">
                          Unlocked
                        </span>
                      ) : (
                        <span className="text-[9px] bg-stone-800 text-stone-500 font-bold px-1.5 py-0.2 rounded flex items-center gap-0.5">
                          <Lock className="w-2.5 h-2.5" /> Locked
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-400 mt-0.5 leading-snug">{b.description}</p>
                    <p className="text-[10px] text-cyan-400 font-medium mt-1">
                      Requirement: {b.requirement}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Themes & Light/Dark Modes with 6 Unique Mascots */}
      {activeTab === 'themes' && (
        <div className="space-y-4">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 text-xs text-stone-300">
            <h4 className="font-serif font-bold text-white text-sm mb-1">Theme Sanctuary</h4>
            <p className="text-[11px] text-stone-400 leading-relaxed">
              Every single theme features its own custom MadWorm mascot design, color palette, and reading atmosphere!
            </p>

            {/* Mode Toggle */}
            <div className="mt-3 flex items-center justify-between p-2.5 bg-stone-800 rounded-xl">
              <span className="font-semibold text-white">Appearance Mode:</span>
              <div className="flex gap-1">
                <button
                  onClick={() => onUpdateTheme(user.activeTheme, 'light')}
                  className={`px-3 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition-colors ${
                    !isDark ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light</span>
                </button>
                <button
                  onClick={() => onUpdateTheme(user.activeTheme, 'dark')}
                  className={`px-3 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition-colors ${
                    isDark ? 'bg-stone-900 text-white shadow-xs' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark</span>
                </button>
              </div>
            </div>
          </div>

          {/* Theme Grid showcasing each theme's unique mascot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {THEMES_LIST.map((theme) => {
              const isSelected = user.activeTheme === theme.id;
              const themeStyle = getThemeStyles(theme.id, user.themeMode);

              return (
                <div
                  key={theme.id}
                  onClick={() => onUpdateTheme(theme.id, user.themeMode)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'bg-stone-900 border-cyan-500 shadow-md ring-1 ring-cyan-500/40'
                      : 'bg-stone-900/60 border-stone-800 hover:border-stone-700'
                  }`}
                >
                  {/* Theme Mascot Thumbnail */}
                  <div className="w-14 h-14 rounded-2xl overflow-hidden border border-stone-700 bg-stone-800 shrink-0 shadow-xs relative">
                    <img
                      src={themeStyle.mascotImage}
                      alt={theme.mascotName}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full inline-block"
                          style={{ backgroundColor: theme.accentColor }}
                        />
                        <h4 className="font-serif font-bold text-xs text-white truncate">
                          {theme.name}
                        </h4>
                      </div>
                      {isSelected && (
                        <span className="text-[9px] bg-cyan-950 border border-cyan-700 text-cyan-300 font-bold px-1.5 py-0.2 rounded">
                          Active
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-[10px] text-cyan-400 font-semibold">
                      <span>{theme.mascotName}</span>
                    </div>

                    <p className="text-[10px] text-stone-400 line-clamp-1 mt-0.5">
                      {theme.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 bg-stone-900 border border-stone-800 rounded-2xl text-[11px] text-stone-400 flex items-center justify-between">
            <span>Points Store: Unlock future seasonal themes with reading points!</span>
            <span className="text-amber-400 font-bold">{user.points} pts available</span>
          </div>
        </div>
      )}
    </div>
  );
};
